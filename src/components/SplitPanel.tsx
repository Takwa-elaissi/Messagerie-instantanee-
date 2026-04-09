'use client';

import { useState } from 'react';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';

const ROOMS = [
  { id: 'general', name: '# general' },
  { id: 'random', name: '# random' },
  { id: 'tech', name: '# tech' },
];

interface SplitPanelProps {
  username: string;
  currentRoom: string;
  onClose: () => void;
}

export default function SplitPanel({ username, currentRoom, onClose }: SplitPanelProps) {
  const [splitRoom, setSplitRoom] = useState<string>(() => {
    const other = ROOMS.find((r) => r.id !== currentRoom);
    return other?.id || 'general';
  });

  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column',
      borderLeft: '1px solid var(--border-faint)',
      background: 'var(--bg-base)',
    }}>
      {/* Header */}
      <div style={{
        padding: '10px 16px',
        borderBottom: '1px solid var(--border-faint)',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--accent)">
          <path d="M11 21H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h6v18zm2 0h6c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-6v18z" />
        </svg>

        <select
          value={splitRoom}
          onChange={(e) => setSplitRoom(e.target.value)}
          style={{
            background: 'var(--input-bg)', border: '1px solid var(--input-border)',
            borderRadius: 8, padding: '4px 8px', fontSize: 12, fontWeight: 500,
            color: 'var(--text-primary)', outline: 'none', cursor: 'pointer',
          }}
        >
          {ROOMS.filter((r) => r.id !== currentRoom).map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>

        <div style={{ flex: 1 }} />

        <button onClick={onClose} style={{
          width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'transparent', border: 'none', cursor: 'pointer',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-elevated)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        title="Close split view">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text-muted)">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
          </svg>
        </button>
      </div>

      <MessageList roomId={splitRoom} username={username} />
      <TypingIndicator roomId={splitRoom} username={username} />
      <MessageInput roomId={splitRoom} />
    </div>
  );
}
