'use client';

import Link from 'next/link';
import { useState, type MouseEvent } from 'react';
import { Hash, Users, BellOff, Pin, PinOff, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { getAvatarColor } from '@/lib/avatar';
import ContextMenu from './ContextMenu';
import Tooltip from './Tooltip';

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
  if (diff < 60000) return 'a l\'instant';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function ChatListItem({
  roomId, name, type, isActive, unreadCount, isMuted, isPinned,
  lastMessage, isOnline, userStatus, onPin, onUnpin, onMute, onUnmute,
}: ChatListItemProps) {
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null);
  const [hovered, setHovered] = useState(false);
  const color = getAvatarColor(name);

  const statusColor = userStatus === 'away' ? '#f59e0b'
    : userStatus === 'busy' ? '#ef4444'
    : 'var(--online)';

  function handleContextMenu(e: MouseEvent) {
    e.preventDefault();
    setCtx({ x: e.clientX, y: e.clientY });
  }

  return (
    <>
      <Link
        href={`/chat/${roomId}`}
        onContextMenu={handleContextMenu}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '10px 14px',
          margin: '2px 10px',
          borderRadius: 10,
          borderLeft: isActive ? '4px solid var(--accent)' : '4px solid transparent',
          paddingLeft: isActive ? 10 : 14,
          background: isActive
            ? 'var(--accent-glow)'
            : hovered
              ? 'var(--bg-hover)'
              : 'transparent',
          textDecoration: 'none',
          transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: hovered && !isActive ? 'translateX(2px)' : 'translateX(0)',
          cursor: 'pointer',
        }}
      >
        {/* Icon/Avatar */}
        {type === 'channel' && (
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: isActive ? 'var(--accent)' : 'var(--bg-elevated)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
          }}>
            <Hash size={18} color={isActive ? '#fff' : 'var(--text-muted)'} strokeWidth={2.5} />
          </div>
        )}
        {type === 'dm' && (
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: color.bg, color: color.text,
              fontSize: 12, fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: hovered ? 'scale(1.05)' : 'scale(1)',
              boxShadow: isActive ? '0 0 0 2px var(--accent)' : 'none',
            }}>
              {name.slice(0, 2).toUpperCase()}
            </div>
            {isOnline !== undefined && (
              <Tooltip
                label={isOnline
                  ? (userStatus === 'away' ? 'Absent' : userStatus === 'busy' ? 'Ne pas deranger' : 'En ligne')
                  : 'Hors ligne'}
                side="right"
              >
                <span style={{
                  position: 'absolute', bottom: -1, right: -1,
                  width: 11, height: 11, borderRadius: '50%',
                  background: isOnline ? statusColor : 'var(--offline)',
                  border: '2.5px solid var(--bg-surface)',
                  transition: 'background 0.15s',
                  display: 'block',
                }} />
              </Tooltip>
            )}
          </div>
        )}
        {type === 'group' && (
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: isActive ? 'var(--accent)' : 'var(--bg-elevated)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
            transform: hovered ? 'scale(1.05)' : 'scale(1)',
          }}>
            <Users size={16} color={isActive ? '#fff' : 'var(--text-muted)'} strokeWidth={2.2} />
          </div>
        )}

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              fontSize: 14,
              fontWeight: unreadCount > 0 || isActive ? 700 : 500,
              color: unreadCount > 0
                ? 'var(--text-primary)'
                : isActive
                  ? 'var(--accent)'
                  : 'var(--text-secondary)',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              flex: 1,
              letterSpacing: '-0.01em',
            }}>
              {name}
            </span>
            {isMuted && (
              <Tooltip label="Notifications desactivees" side="top">
                <BellOff size={13} color="var(--text-faint)" />
              </Tooltip>
            )}
            {isPinned && !isMuted && (
              <Tooltip label="Epingle" side="top">
                <span style={{ display: 'flex' }}>
                  <Pin size={11} color="#f59e0b" fill="#f59e0b" />
                </span>
              </Tooltip>
            )}
            {lastMessage && (
              <span style={{
                fontSize: 11,
                color: unreadCount > 0 ? 'var(--accent)' : 'var(--text-faint)',
                fontWeight: unreadCount > 0 ? 600 : 400,
                flexShrink: 0,
              }}>
                {formatTime(lastMessage.timestamp)}
              </span>
            )}
          </div>
          {lastMessage && (
            <div style={{
              fontSize: 12.5,
              color: unreadCount > 0 ? 'var(--text-secondary)' : 'var(--text-muted)',
              fontWeight: unreadCount > 0 ? 500 : 400,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              marginTop: 2,
              lineHeight: 1.4,
            }}>
              {type !== 'dm' && (
                <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {lastMessage.sender}:{' '}
                </span>
              )}
              {lastMessage.text || <em>Piece jointe</em>}
            </div>
          )}
        </div>

        {/* Unread badge */}
        {unreadCount > 0 && !isMuted && (
          <Tooltip label={`${unreadCount} message${unreadCount > 1 ? 's' : ''} non lu${unreadCount > 1 ? 's' : ''}`} side="left">
            <span
              className="badge badge-pulse"
              style={{
                minWidth: 20, height: 20, fontSize: 11,
                flexShrink: 0, fontWeight: 700,
              }}
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          </Tooltip>
        )}
        {unreadCount > 0 && isMuted && (
          <div style={{
            width: 9, height: 9, borderRadius: '50%',
            background: 'var(--text-faint)', flexShrink: 0,
          }} />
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
                label: isPinned ? 'Retirer des favoris' : 'Epingler aux favoris',
                icon: isPinned ? <PinOff size={14} /> : <Pin size={14} />,
                onClick: isPinned ? onUnpin : onPin,
              },
              {
                label: isMuted ? 'Reactiver les notifications' : 'Mettre en sourdine',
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
