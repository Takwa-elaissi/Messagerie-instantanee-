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
}

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ username, children }: { username: string; children: ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [friendNotification, setFriendNotification] = useState(0);
  const currentRoomRef = useRef<string | null>(null);
  const pendingJoinRef = useRef<string | null>(null);

  useEffect(() => {
    const port = window.location.port || '3001';
    const socket = io(`http://localhost:${port}`, {
      auth: { username },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      if (pendingJoinRef.current) {
        socket.emit('room:join', { roomId: pendingJoinRef.current });
      }
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('room:history', ({ roomId, messages: history }: { roomId: string; messages: ChatMessage[] }) => {
      // Only update if this is for the current room
      if (roomId === currentRoomRef.current) {
        setMessages(history);
      }
    });

    socket.on('message:receive', (msg: ChatMessage) => {
      if (msg.roomId === currentRoomRef.current) {
        setMessages((prev) => {
          // Prevent duplicates (e.g. own message echoed back)
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    });

    socket.on('message:edited', (msg: ChatMessage) => {
      if (msg.roomId === currentRoomRef.current) {
        setMessages((prev) => prev.map((m) => m.id === msg.id ? msg : m));
      }
    });

    socket.on('message:deleted', (msg: ChatMessage) => {
      if (msg.roomId === currentRoomRef.current) {
        setMessages((prev) => prev.map((m) => m.id === msg.id ? msg : m));
      }
    });

    socket.on('message:reacted', (msg: ChatMessage) => {
      if (msg.roomId === currentRoomRef.current) {
        setMessages((prev) => prev.map((m) => m.id === msg.id ? msg : m));
      }
    });

    socket.on('typing:update', ({ roomId, users }: { roomId: string; users: string[] }) => {
      if (roomId === currentRoomRef.current) {
        setTypingUsers(users.filter((u) => u !== username));
      }
    });

    socket.on('presence:list', (users: string[]) => {
      setOnlineUsers(users);
    });

    socket.on('presence:update', ({ userId, status }: { userId: string; status: string }) => {
      setOnlineUsers((prev) =>
        status === 'online'
          ? Array.from(new Set([...prev, userId]))
          : prev.filter((u) => u !== userId)
      );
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
    }
    currentRoomRef.current = roomId;
    pendingJoinRef.current = roomId;
    setMessages([]);
    setTypingUsers([]);
    if (socket?.connected) {
      socket.emit('room:join', { roomId });
    }
  }, []);

  const leaveRoom = useCallback((roomId: string) => {
    socketRef.current?.emit('room:leave', { roomId });
    if (currentRoomRef.current === roomId) {
      currentRoomRef.current = null;
      pendingJoinRef.current = null;
    }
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

  const value: SocketContextValue = {
    socket: socketRef.current,
    connected,
    messages,
    typingUsers,
    onlineUsers,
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
  };

  return createElement(SocketContext.Provider, { value }, children);
}

export function useSocket(): SocketContextValue {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}
