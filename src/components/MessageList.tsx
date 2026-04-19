'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/hooks/useSocket';
import { MessageCircle } from 'lucide-react';
import MessageBubble from './MessageBubble';

interface MessageListProps {
  roomId: string;
  username: string;
}

export default function MessageList({ roomId, username }: MessageListProps) {
  const { messages, joinRoom, editMessage, deleteMessage, reactToMessage, markRoomSeen } = useSocket();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    joinRoom(roomId);
    markRoomSeen(roomId);
  }, [roomId, joinRoom, markRoomSeen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <motion.div
      key={roomId}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      style={{ padding: '16px 8px', display: 'flex', flexDirection: 'column', gap: 0, flex: 1, overflowY: 'auto' }}
    >
      {messages.length === 0 && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          flex: 1, gap: 16, color: 'var(--text-faint)',
        }}>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            style={{
              width: 72, height: 72,
              background: 'var(--accent-glow)',
              borderRadius: 20,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(59,130,246,0.15)',
            }}
          >
            <MessageCircle size={32} color="var(--accent)" />
          </motion.div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 16, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 6 }}>
              No messages yet
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 280, lineHeight: 1.5 }}>
              Start the conversation! Send a message, share a file, or just say hello.
            </p>
          </div>
        </div>
      )}

      <AnimatePresence>
        {messages.map((msg, i) => {
          const prev = i > 0 ? messages[i - 1] : null;
          const timeDiff = prev ? msg.timestamp - prev.timestamp : Infinity;
          const showAvatar = !prev || prev.sender !== msg.sender || timeDiff > 300000; // 5 min gap
          return (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.sender === username}
              showAvatar={showAvatar}
              username={username}
              onEdit={(messageId, newText) => editMessage(roomId, messageId, newText)}
              onDelete={(messageId) => deleteMessage(roomId, messageId)}
              onReact={(messageId, emoji) => reactToMessage(roomId, messageId, emoji)}
            />
          );
        })}
      </AnimatePresence>

      <div ref={bottomRef} />
    </motion.div>
  );
}
