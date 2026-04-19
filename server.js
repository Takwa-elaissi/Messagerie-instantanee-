const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('redis');
const crypto = require('crypto');
const { connectDB } = require('./lib/db');
const msgStore = require('./lib/messages');
const offlineQueue = require('./lib/offline-queue');
const { User, UserPreferences, Message } = require('./lib/models');
const readReceipts = require('./lib/read-receipts');

const port = parseInt(process.env.PORT || '3001', 10);
const instanceId = process.env.INSTANCE_ID || `app-${port}`;
const dev = process.env.NODE_ENV !== 'production';

// Each instance gets its own .next build directory to avoid conflicts
const app = next({ dev });
const handle = app.getRequestHandler();

/** @type {Map<string, Set<string>>} */
const typingUsers = new Map();

/** @type {Set<string>} */
const onlineUsers = new Set();

/** @type {Map<string, string>} username -> socketId */
const userSockets = new Map();

/** @type {Map<string, number>} username -> timestamp */
const lastSeenMap = new Map();

// Simple rate limiter: max 10 messages per 5 seconds per socket
const rateLimits = new Map();
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW = 5000;

function checkRateLimit(socketId) {
  const now = Date.now();
  const entry = rateLimits.get(socketId) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + RATE_LIMIT_WINDOW;
  }
  entry.count++;
  rateLimits.set(socketId, entry);
  return entry.count <= RATE_LIMIT_MAX;
}

function sanitizeText(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/<[^>]*>/g, '').slice(0, 2000);
}

async function updateLastSeen(username) {
  try {
    await User.updateOne({ username }, { $set: { lastSeen: Date.now() } });
  } catch { /* ignore */ }
}

async function start() {
  // Connect to MongoDB first
  await connectDB();
  console.log(`[${instanceId}] MongoDB connected`);

  await app.prepare();

  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
    transports: ['websocket', 'polling'],
  });

  // Redis adapter for cross-instance communication
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  const pubClient = createClient({ url: redisUrl });
  const subClient = pubClient.duplicate();

  pubClient.on('error', (err) => console.error('[Redis pub]', err.message));
  subClient.on('error', (err) => console.error('[Redis sub]', err.message));

  await Promise.all([pubClient.connect(), subClient.connect()]);
  io.adapter(createAdapter(pubClient, subClient));

  console.log(`[${instanceId}] Redis adapter connected`);

  io.on('connection', async (socket) => {
    const username = socket.handshake.auth.username;
    if (!username) {
      socket.disconnect();
      return;
    }

    console.log(`[${instanceId}] ${username} connected (${socket.id})`);
    onlineUsers.add(username);
    userSockets.set(username, socket.id);

    // Join a personal room so we can send targeted events
    socket.join(`user:${username}`);

    // Load user preferences for status
    let userStatus = 'online';
    try {
      const prefs = await UserPreferences.findOneAndUpdate(
        { username },
        { $setOnInsert: { username, status: 'online', pinnedChats: [], mutedChats: [], notificationsEnabled: true } },
        { upsert: true, new: true }
      );
      userStatus = prefs.status || 'online';
      await User.updateOne({ username }, { $set: { status: userStatus } });
    } catch { /* ignore */ }

    // Emit presence with status
    io.emit('presence:update', { userId: username, status: userStatus });
    // Build presence list with statuses
    const presenceList = [];
    for (const u of onlineUsers) {
      try {
        const p = await UserPreferences.findOne({ username: u }).lean();
        presenceList.push({ username: u, status: p?.status || 'online' });
      } catch {
        presenceList.push({ username: u, status: 'online' });
      }
    }
    io.emit('presence:list', presenceList);

    // Flush offline message queue
    try {
      const offlineMessages = await offlineQueue.flush(username);
      for (const msg of offlineMessages) {
        socket.emit('message:receive', msg);
        // Mark as delivered
        if (msg.roomId?.startsWith('dm:')) {
          await Message.updateOne({ id: msg.id }, { $set: { status: 'delivered' } });
          io.to(`user:${msg.sender}`).emit('message:status', {
            roomId: msg.roomId, messageId: msg.id, status: 'delivered',
          });
        }
      }
    } catch { /* ignore */ }

    // --- Room events ---

    socket.on('room:join', async ({ roomId }) => {
      socket.join(roomId);
      try {
        const history = await msgStore.getMessages(roomId);
        socket.emit('room:history', { roomId, messages: history });

        // Mark messages as seen (read receipt)
        const now = Date.now();
        await readReceipts.updateReadReceipt(roomId, username, now);

        // For DMs, notify senders their messages are now seen
        if (roomId.startsWith('dm:')) {
          await Message.updateMany(
            { roomId, sender: { $ne: username }, status: { $ne: 'seen' } },
            { $set: { status: 'seen' } }
          );
          const parts = roomId.replace('dm:', '').split(':');
          const otherUser = parts.find((p) => p !== username);
          if (otherUser) {
            io.to(`user:${otherUser}`).emit('message:status', {
              roomId, status: 'seen', upToTimestamp: now,
            });
          }
        }
      } catch { /* ignore */ }
    });

    socket.on('room:leave', ({ roomId }) => {
      socket.leave(roomId);
      const roomTyping = typingUsers.get(roomId);
      if (roomTyping) {
        roomTyping.delete(username);
        io.to(roomId).emit('typing:update', {
          roomId,
          users: Array.from(roomTyping),
        });
      }
    });

    // --- Message events ---

    socket.on('message:send', async ({ roomId, text, files, mentions }) => {
      if (!checkRateLimit(socket.id)) return;
      const sanitized = sanitizeText(text);
      if (!sanitized && (!files || files.length === 0)) return;

      // Extract mentions from text
      const extractedMentions = [];
      const mentionRegex = /@(\w+)/g;
      let match;
      while ((match = mentionRegex.exec(sanitized)) !== null) {
        extractedMentions.push(match[1]);
      }

      // Simple link preview extraction
      let linkPreview = null;
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      const urlMatch = sanitized.match(urlRegex);
      if (urlMatch) {
        linkPreview = { url: urlMatch[0] };
      }

      // Determine initial status for DMs
      let msgStatus = 'sent';
      if (roomId.startsWith('dm:')) {
        const parts = roomId.replace('dm:', '').split(':');
        const otherUser = parts.find((p) => p !== username);
        if (otherUser && onlineUsers.has(otherUser)) {
          msgStatus = 'delivered';
        }
      }

      const msg = {
        id: crypto.randomUUID(),
        roomId,
        text: sanitized,
        sender: username,
        timestamp: Date.now(),
        status: msgStatus,
        ...(files && files.length > 0 ? { files } : {}),
        ...(extractedMentions.length > 0 ? { mentions: extractedMentions } : {}),
        ...(mentions && mentions.length > 0 ? { mentions: [...new Set([...extractedMentions, ...mentions])] } : {}),
        ...(linkPreview ? { linkPreview } : {}),
      };

      try {
        await msgStore.addMessage(msg);
      } catch { /* ignore */ }

      // Emit to the room
      io.to(roomId).emit('message:receive', msg);

      // For DMs, handle delivery and offline queue
      if (roomId.startsWith('dm:')) {
        const parts = roomId.replace('dm:', '').split(':');
        const otherUser = parts.find((p) => p !== username);
        if (otherUser) {
          if (onlineUsers.has(otherUser)) {
            io.to(`user:${otherUser}`).emit('message:receive', msg);
          } else {
            try { await offlineQueue.enqueue(otherUser, msg); } catch { /* ignore */ }
          }
        }
      }

      // Also ensure the sender gets the message back
      socket.emit('message:receive', msg);

      const roomTyping = typingUsers.get(roomId);
      if (roomTyping) {
        roomTyping.delete(username);
        io.to(roomId).emit('typing:update', {
          roomId,
          users: Array.from(roomTyping),
        });
      }
    });

    socket.on('message:edit', async ({ roomId, messageId, newText }) => {
      const sanitized = sanitizeText(newText);
      if (!sanitized) return;

      try {
        const messages = await msgStore.getMessages(roomId);
        const msg = messages.find((m) => m.id === messageId);
        if (!msg || msg.sender !== username || msg.deleted) return;

        const updated = await msgStore.updateMessage(roomId, messageId, {
          text: sanitized,
          editedAt: Date.now(),
        });
        if (updated) {
          io.to(roomId).emit('message:edited', updated);
          socket.emit('message:edited', updated);
        }
      } catch { /* ignore */ }
    });

    socket.on('message:delete', async ({ roomId, messageId }) => {
      try {
        const messages = await msgStore.getMessages(roomId);
        const msg = messages.find((m) => m.id === messageId);
        if (!msg || msg.sender !== username) return;

        const deleted = await msgStore.deleteMessage(roomId, messageId);
        if (deleted) {
          io.to(roomId).emit('message:deleted', deleted);
          socket.emit('message:deleted', deleted);
        }
      } catch { /* ignore */ }
    });

    socket.on('message:react', async ({ roomId, messageId, emoji }) => {
      if (typeof emoji !== 'string' || emoji.length > 4) return;

      try {
        const updated = await msgStore.toggleReaction(roomId, messageId, emoji, username);
        if (updated) {
          io.to(roomId).emit('message:reacted', updated);
        }
      } catch { /* ignore */ }
    });

    // --- Typing events ---

    socket.on('typing:start', ({ roomId }) => {
      if (!typingUsers.has(roomId)) typingUsers.set(roomId, new Set());
      typingUsers.get(roomId).add(username);
      io.to(roomId).emit('typing:update', {
        roomId,
        users: Array.from(typingUsers.get(roomId)),
      });
    });

    socket.on('typing:stop', ({ roomId }) => {
      const roomTyping = typingUsers.get(roomId);
      if (roomTyping) {
        roomTyping.delete(username);
        io.to(roomId).emit('typing:update', {
          roomId,
          users: Array.from(roomTyping),
        });
      }
    });

    // --- Read receipts ---

    socket.on('message:seen', async ({ roomId }) => {
      try {
        const now = Date.now();
        await readReceipts.updateReadReceipt(roomId, username, now);

        // For DMs, mark messages as seen and notify sender
        if (roomId.startsWith('dm:')) {
          await Message.updateMany(
            { roomId, sender: { $ne: username }, status: { $ne: 'seen' } },
            { $set: { status: 'seen' } }
          );
          const parts = roomId.replace('dm:', '').split(':');
          const otherUser = parts.find((p) => p !== username);
          if (otherUser) {
            io.to(`user:${otherUser}`).emit('message:status', {
              roomId, status: 'seen', upToTimestamp: now,
            });
          }
        }
      } catch { /* ignore */ }
    });

    // --- User status ---

    socket.on('user:status:set', async ({ status }) => {
      if (!['online', 'away', 'busy'].includes(status)) return;
      try {
        await UserPreferences.updateOne(
          { username },
          { $set: { status } },
          { upsert: true }
        );
        await User.updateOne({ username }, { $set: { status } });
        io.emit('user:status:changed', { username, status });
      } catch { /* ignore */ }
    });

    // --- Friend events ---

    socket.on('friend:request', ({ to }) => {
      io.to(`user:${to}`).emit('friend:request:received', { from: username });
    });

    socket.on('friend:accepted', ({ to }) => {
      io.to(`user:${to}`).emit('friend:accepted', { from: username });
    });

    // --- Group events ---

    socket.on('group:member:added', ({ groupId, member }) => {
      io.to(groupId).emit('group:member:added', { groupId, member });
    });

    socket.on('group:member:removed', ({ groupId, member }) => {
      io.to(groupId).emit('group:member:removed', { groupId, member });
    });

    // --- Disconnect ---

    socket.on('disconnect', async () => {
      console.log(`[${instanceId}] ${username} disconnected`);
      onlineUsers.delete(username);
      userSockets.delete(username);
      rateLimits.delete(socket.id);

      // Update last seen + set offline
      lastSeenMap.set(username, Date.now());
      updateLastSeen(username);
      try { await User.updateOne({ username }, { $set: { status: 'offline' } }); } catch {}

      io.emit('presence:update', { userId: username, status: 'offline', lastSeen: Date.now() });
      // Rebuild presence list with statuses
      const presenceList = [];
      for (const u of onlineUsers) {
        try {
          const p = await UserPreferences.findOne({ username: u }).lean();
          presenceList.push({ username: u, status: p?.status || 'online' });
        } catch {
          presenceList.push({ username: u, status: 'online' });
        }
      }
      io.emit('presence:list', presenceList);

      for (const [roomId, users] of typingUsers.entries()) {
        if (users.delete(username)) {
          io.to(roomId).emit('typing:update', {
            roomId,
            users: Array.from(users),
          });
        }
      }
    });
  });

  server.listen(port, () => {
    console.log(`[${instanceId}] Ready on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
