import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Message } from '@/models/Message';
import { UserPreferences } from '@/models/UserPreferences';
import { ReadReceipt } from '@/models/ReadReceipt';
import { Friendship } from '@/models/Friend';
import { Group } from '@/models/Group';

const DEFAULT_CHANNELS = ['general', 'random', 'tech'];

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const username = session.user.name;

  // Get all room IDs user participates in
  const roomIds: string[] = [...DEFAULT_CHANNELS];

  // DM rooms from friendships
  const friendships = await Friendship.find({ users: username }).lean();
  for (const f of friendships) {
    const other = f.users.find((u: string) => u !== username);
    if (other) {
      const sorted = [username, other].sort();
      roomIds.push(`dm:${sorted[0]}:${sorted[1]}`);
    }
  }

  // Group rooms
  const groups = await Group.find({ members: username }).lean();
  for (const g of groups) roomIds.push(g.id);

  // Get preferences
  const prefs = await UserPreferences.findOne({ username }).lean();
  const pinnedSet = new Set(prefs?.pinnedChats || []);
  const mutedSet = new Set(prefs?.mutedChats || []);

  // Get read receipts
  const receipts = await ReadReceipt.find({ username, roomId: { $in: roomIds } }).lean();
  const receiptMap: Record<string, number> = {};
  for (const r of receipts) receiptMap[r.roomId] = r.lastReadTimestamp || 0;

  // Build recent chats
  const chats = [];

  for (const roomId of roomIds) {
    const lastMsg = await Message.findOne({ roomId, deleted: { $ne: true } })
      .sort({ timestamp: -1 }).lean();

    const lastRead = receiptMap[roomId] || 0;
    const unreadCount = await Message.countDocuments({
      roomId,
      timestamp: { $gt: lastRead },
      sender: { $ne: username },
      deleted: { $ne: true },
    });

    let name = roomId;
    let type: 'channel' | 'dm' | 'group' = 'channel';

    if (roomId.startsWith('dm:')) {
      type = 'dm';
      const parts = roomId.replace('dm:', '').split(':');
      name = parts.find((p) => p !== username) || parts[0];
    } else if (roomId.startsWith('group:')) {
      type = 'group';
      const group = groups.find((g) => g.id === roomId);
      name = group?.name || 'Group';
    }

    chats.push({
      roomId,
      name,
      type,
      lastMessage: lastMsg ? { text: lastMsg.text, sender: lastMsg.sender, timestamp: lastMsg.timestamp } : undefined,
      unreadCount,
      isPinned: pinnedSet.has(roomId),
      isMuted: mutedSet.has(roomId),
    });
  }

  // Sort: pinned first, then by last message time
  chats.sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    const tA = a.lastMessage?.timestamp || 0;
    const tB = b.lastMessage?.timestamp || 0;
    return tB - tA;
  });

  return NextResponse.json({ chats });
}
