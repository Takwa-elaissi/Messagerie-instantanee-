'use client';

import { useSocket } from '@/hooks/useSocket';

interface TypingIndicatorProps {
  roomId: string;
  username: string;
}

export default function TypingIndicator({ roomId, username }: TypingIndicatorProps) {
  const { typingUsers } = useSocket();
  const others = typingUsers.filter((u) => u !== username);

  if (others.length === 0) return null;

  return (
    <div style={{
      padding: '0 20px 10px',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </span>
      <span style={{ fontSize: 11, color: 'var(--text-faint)', fontStyle: 'italic' }}>
        <span style={{ color: 'var(--text-muted)', fontStyle: 'normal', fontWeight: 500 }}>
          {others[0]}
        </span>
        {others.length === 1 && ' is typing'}
        {others.length === 2 && (
          <>
            {' and '}
            <span style={{ color: 'var(--text-muted)', fontStyle: 'normal', fontWeight: 500 }}>{others[1]}</span>
            {' are typing'}
          </>
        )}
        {others.length > 2 && ` and ${others.length - 1} others are typing`}
      </span>
    </div>
  );
}
