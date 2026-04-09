'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/hooks/useSocket';
import MessageBubble from './MessageBubble';

interface MessageListProps {
  roomId: string;
  username: string;
}

export default function MessageList({ roomId, username }: MessageListProps) {
  const { messages, joinRoom, editMessage, deleteMessage, reactToMessage } = useSocket();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    joinRoom(roomId);
  }, [roomId, joinRoom]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <motion.div
      key={roomId}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.15 }}
      style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 0, flex: 1, overflowY: 'auto' }}
    >
      {messages.length === 0 && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          gap: 12,
          color: 'var(--text-faint)',
        }}>
          <div style={{
            width: 52,
            height: 52,
            background: 'var(--bg-elevated)',
            borderRadius: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--text-ghost)">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z" />
              <path d="M7 9h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z" />
            </svg>
          </div>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}>No messages yet</p>
          <p style={{ fontSize: 12, color: 'var(--text-faint)' }}>
            Be the first to say something in #{roomId.startsWith('dm:') || roomId.startsWith('group:') ? 'this chat' : roomId}
          </p>
        </div>
      )}

      <AnimatePresence>
        {messages.map((msg, i) => {
          const prev = i > 0 ? messages[i - 1] : null;
          const showAvatar = !prev || prev.sender !== msg.sender;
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
