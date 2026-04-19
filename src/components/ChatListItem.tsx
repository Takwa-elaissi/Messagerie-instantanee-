'use client';

import Link from 'next/link';
import { useState, type MouseEvent } from 'react';
import { Hash, Users, BellOff, Pin, PinOff, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { getAvatarColor } from '@/lib/avatar';
import ContextMenu from './ContextMenu';

interface ChatListItemProps {
  roomId: string;
  name: string;
  type: 'channel' | 'dm' | 'group';
  isActive: boolean;
  unreadCount: number;
  isMuted: boolean;
  isPinned: boolean;
  lastMessage?: { text: string; sender: string; timestamp: number };
  isOnline?: boolean;
  userStatus?: string;
  onPin: () => void;
  onUnpin: () => void;
  onMute: () => void;
  onUnmute: () => void;
}

function formatTime(ts: number) {
  const now = Date.now();
  const diff = now - ts;
  if (diff < 60000) return 'now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function ChatListItem({
  roomId, name, type, isActive, unreadCount, isMuted, isPinned,
  lastMessage, isOnline, userStatus, onPin, onUnpin, onMute, onUnmute,
}: ChatListItemProps) {
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null);
  const color = getAvatarColor(name);

  const statusColor = userStatus === 'away' ? '#f59e0b' : userStatus === 'busy' ? '#ef4444' : 'var(--online)';

  function handleContextMenu(e: MouseEvent) {
    e.preventDefault();
    setCtx({ x: e.clientX, y: e.clientY });
  }

  return (
    <>
      <Link
        href={`/chat/${roomId}`}
        onContextMenu={handleContextMenu}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '8px 12px', margin: '1px 8px',
          borderRadius: 'var(--radius)',
          borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
          background: isActive ? 'var(--accent-glow)' : 'transparent',
          textDecoration: 'none', transition: 'all 0.12s',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'var(--bg-hover)'; }}
        onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = isActive ? 'var(--accent-glow)' : 'transparent'; }}
      >
        {/* Icon/Avatar */}
        {type === 'channel' && (
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Hash size={16} color={isActive ? 'var(--accent)' : 'var(--text-faint)'} />
          </div>
        )}
        {type === 'dm' && (
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: color.bg, color: color.text,
              fontSize: 11, fontWeight: 600,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {name.slice(0, 2).toUpperCase()}
            </div>
            {isOnline !== undefined && (
              <div style={{
                position: 'absolute', bottom: -1, right: -1,
                width: 10, height: 10, borderRadius: '50%',
                background: isOnline ? statusColor : 'var(--offline)',
                border: '2px solid var(--bg-surface)',
              }} />
            )}
          </div>
        )}
        {type === 'group' && (
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Users size={16} color={isActive ? 'var(--accent)' : 'var(--text-faint)'} />
          </div>
        )}

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{
              fontSize: 13, fontWeight: unreadCount > 0 ? 600 : isActive ? 600 : 400,
              color: unreadCount > 0 ? 'var(--text-primary)' : isActive ? 'var(--accent)' : 'var(--text-secondary)',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1,
            }}>
              {name}
            </span>
            {isMuted && <BellOff size={12} color="var(--text-faint)" />}
            {lastMessage && (
              <span style={{ fontSize: 10, color: 'var(--text-faint)', flexShrink: 0 }}>
                {formatTime(lastMessage.timestamp)}
              </span>
            )}
          </div>
          {lastMessage && (
            <div style={{
              fontSize: 12, color: 'var(--text-muted)',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              marginTop: 1,
            }}>
              {type !== 'dm' && <span style={{ fontWeight: 500 }}>{lastMessage.sender}: </span>}
              {lastMessage.text || 'Attachment'}
            </div>
          )}
        </div>

        {/* Unread badge */}
        {unreadCount > 0 && !isMuted && (
          <span className="badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
        {unreadCount > 0 && isMuted && (
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--text-faint)', flexShrink: 0 }} />
        )}
      </Link>

      {/* Context menu */}
      <AnimatePresence>
        {ctx && (
          <ContextMenu
            x={ctx.x}
            y={ctx.y}
            onClose={() => setCtx(null)}
            items={[
              {
                label: isPinned ? 'Unpin' : 'Pin',
                icon: isPinned ? <PinOff size={14} /> : <Pin size={14} />,
                onClick: isPinned ? onUnpin : onPin,
              },
              {
                label: isMuted ? 'Unmute' : 'Mute',
                icon: isMuted ? <Volume2 size={14} /> : <VolumeX size={14} />,
                onClick: isMuted ? onUnmute : onMute,
              },
            ]}
          />
        )}
      </AnimatePresence>
    </>
  );
}
