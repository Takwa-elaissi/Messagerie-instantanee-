'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { createElement } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { ChatMessage } from '@/types/chat';

interface SocketContextValue {
  socket: Socket | null;
  connected: boolean;
  messages: ChatMessage[];
  typingUsers: string[];
  onlineUsers: string[];
  userStatuses: Record<string, string>;
  unreadCounts: Record<string, number>;
  friendNotification: number;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  sendMessage: (roomId: string, text: string, files?: { name: string; url: string; type: string; size: number }[], mentions?: string[]) => void;
  editMessage: (roomId: string, messageId: string, newText: string) => void;
  deleteMessage: (roomId: string, messageId: string) => void;
  reactToMessage: (roomId: string, messageId: string, emoji: string) => void;
  startTyping: (roomId: string) => void;
  stopTyping: (roomId: string) => void;
  sendFriendRequest: (to: string) => void;
  notifyFriendAccepted: (to: string) => void;
  clearFriendNotification: () => void;
  markRoomSeen: (roomId: string) => void;
  setUserStatus: (status: string) => void;
  clearUnread: (roomId: string) => void;
}

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ username, children }: { username: string; children: ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [userStatuses, setUserStatuses] = useState<Record<string, string>>({});
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [friendNotification, setFriendNotification] = useState(0);
  const currentRoomRef = useRef<string | null>(null);

  useEffect(() => {
    const port = window.location.port || '3001';
    const socket = io(`http://localhost:${port}`, {
      auth: { username },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      if (currentRoomRef.current) {
        socket.emit('room:join', { roomId: currentRoomRef.current });
      }
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('room:history', ({ roomId, messages: history }: { roomId: string; messages: ChatMessage[] }) => {
      if (roomId === currentRoomRef.current) {
        setMessages(history || []);
      }
    });

    socket.on('message:receive', (msg: ChatMessage) => {
      if (msg.roomId === currentRoomRef.current) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      } else if (msg.sender !== username) {
        // Not in current room — increment unread
        setUnreadCounts((prev) => ({
          ...prev,
          [msg.roomId]: (prev[msg.roomId] || 0) + 1,
        }));
      }
    });

    socket.on('message:edited', (msg: ChatMessage) => {
      setMessages((prev) => prev.map((m) => m.id === msg.id ? msg : m));
    });

    socket.on('message:deleted', (msg: ChatMessage) => {
      setMessages((prev) => prev.map((m) => m.id === msg.id ? msg : m));
    });

    socket.on('message:reacted', (msg: ChatMessage) => {
      setMessages((prev) => prev.map((m) => m.id === msg.id ? msg : m));
    });

    // Read receipt status updates
    socket.on('message:status', ({ roomId, messageId, status, upToTimestamp }: { roomId: string; messageId?: string; status: string; upToTimestamp?: number }) => {
      setMessages((prev) => prev.map((m) => {
        if (m.roomId !== roomId) return m;
        if (messageId && m.id === messageId) return { ...m, status: status as ChatMessage['status'] };
        if (upToTimestamp && m.timestamp <= upToTimestamp && m.sender === username) {
          return { ...m, status: status as ChatMessage['status'] };
        }
        return m;
      }));
    });

    socket.on('typing:update', ({ roomId, users }: { roomId: string; users: string[] }) => {
      if (roomId === currentRoomRef.current) {
        setTypingUsers(users.filter((u) => u !== username));
      }
    });

    // Presence list now sends { username, status }[]
    socket.on('presence:list', (users: { username: string; status: string }[] | string[]) => {
      if (users.length > 0 && typeof users[0] === 'object') {
        const typed = users as { username: string; status: string }[];
        setOnlineUsers(typed.map((u) => u.username));
        const statuses: Record<string, string> = {};
        for (const u of typed) statuses[u.username] = u.status;
        setUserStatuses((prev) => ({ ...prev, ...statuses }));
      } else {
        setOnlineUsers(users as string[]);
      }
    });

    socket.on('presence:update', ({ userId, status }: { userId: string; status: string }) => {
      if (status === 'offline') {
        setOnlineUsers((prev) => prev.filter((u) => u !== userId));
      } else {
        setOnlineUsers((prev) => Array.from(new Set([...prev, userId])));
      }
      setUserStatuses((prev) => ({ ...prev, [userId]: status }));
    });

    socket.on('user:status:changed', ({ username: user, status }: { username: string; status: string }) => {
      setUserStatuses((prev) => ({ ...prev, [user]: status }));
    });

    socket.on('friend:request:received', () => {
      setFriendNotification((prev) => prev + 1);
    });

    socket.on('friend:accepted', () => {
      setFriendNotification((prev) => prev + 1);
    });

    return () => {
      socket.disconnect();
    };
  }, [username]);

  const joinRoom = useCallback((roomId: string) => {
    const socket = socketRef.current;

    if (currentRoomRef.current && currentRoomRef.current !== roomId) {
      socket?.emit('room:leave', { roomId: currentRoomRef.current });
      setMessages([]);
      setTypingUsers([]);
    }

    if (currentRoomRef.current === roomId && messages.length > 0) {
      if (socket?.connected) socket.emit('room:join', { roomId });
      return;
    }

    currentRoomRef.current = roomId;
    // Clear unread for this room
    setUnreadCounts((prev) => {
      const next = { ...prev };
      delete next[roomId];
      return next;
    });

    if (socket?.connected) {
      socket.emit('room:join', { roomId });
    }
  }, [messages.length]);

  const leaveRoom = useCallback((roomId: string) => {
    socketRef.current?.emit('room:leave', { roomId });
    if (currentRoomRef.current === roomId) currentRoomRef.current = null;
  }, []);

  const sendMessage = useCallback((roomId: string, text: string, files?: { name: string; url: string; type: string; size: number }[], mentions?: string[]) => {
    socketRef.current?.emit('message:send', { roomId, text, files, mentions });
  }, []);

  const editMessage = useCallback((roomId: string, messageId: string, newText: string) => {
    socketRef.current?.emit('message:edit', { roomId, messageId, newText });
  }, []);

  const deleteMessage = useCallback((roomId: string, messageId: string) => {
    socketRef.current?.emit('message:delete', { roomId, messageId });
  }, []);

  const reactToMessage = useCallback((roomId: string, messageId: string, emoji: string) => {
    socketRef.current?.emit('message:react', { roomId, messageId, emoji });
  }, []);

  const startTyping = useCallback((roomId: string) => {
    socketRef.current?.emit('typing:start', { roomId });
  }, []);

  const stopTyping = useCallback((roomId: string) => {
    socketRef.current?.emit('typing:stop', { roomId });
  }, []);

  const sendFriendRequest = useCallback((to: string) => {
    socketRef.current?.emit('friend:request', { to });
  }, []);

  const notifyFriendAccepted = useCallback((to: string) => {
    socketRef.current?.emit('friend:accepted', { to });
  }, []);

  const clearFriendNotification = useCallback(() => {
    setFriendNotification(0);
  }, []);

  const markRoomSeen = useCallback((roomId: string) => {
    socketRef.current?.emit('message:seen', { roomId });
    setUnreadCounts((prev) => {
      const next = { ...prev };
      delete next[roomId];
      return next;
    });
  }, []);

  const setUserStatus = useCallback((status: string) => {
    socketRef.current?.emit('user:status:set', { status });
  }, []);

  const clearUnread = useCallback((roomId: string) => {
    setUnreadCounts((prev) => {
      const next = { ...prev };
      delete next[roomId];
      return next;
    });
  }, []);

  const value: SocketContextValue = {
    socket: socketRef.current,
    connected,
    messages,
    typingUsers,
    onlineUsers,
    userStatuses,
    unreadCounts,
    friendNotification,
    joinRoom,
    leaveRoom,
    sendMessage,
    editMessage,
    deleteMessage,
    reactToMessage,
    startTyping,
    stopTyping,
    sendFriendRequest,
    notifyFriendAccepted,
    clearFriendNotification,
    markRoomSeen,
    setUserStatus,
    clearUnread,
  };

  return createElement(SocketContext.Provider, { value }, children);
}

export function useSocket(): SocketContextValue {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}
