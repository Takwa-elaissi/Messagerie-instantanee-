'use client';

import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/hooks/useSocket';
import { useRecentChats } from '@/hooks/useRecentChats';
import { getAvatarColor } from '@/lib/avatar';
import { Settings, LogOut, Star, MessageSquare, Hash, ChevronDown, UserPlus, Plus } from 'lucide-react';
import ChatListItem from './ChatListItem';
import AddFriendModal from './AddFriendModal';
import CreateGroupModal from './CreateGroupModal';
import Tooltip from './Tooltip';

interface SidebarProps {
  currentRoom: string;
  username: string;
}

export default function Sidebar({ currentRoom, username }: SidebarProps) {
  const router = useRouter();
  const { connected, onlineUsers, userStatuses, unreadCounts, friendNotification } = useSocket();
  const { chats, refetch } = useRecentChats();
  const [showFriendModal, setShowFriendModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [favOpen, setFavOpen] = useState(true);
  const [msgOpen, setMsgOpen] = useState(true);
  const [chanOpen, setChanOpen] = useState(true);

  useEffect(() => {
    const timer = setTimeout(refetch, 1000);
    return () => clearTimeout(timer);
  }, [unreadCounts, refetch]);

  useEffect(() => {
    if (friendNotification > 0) refetch();
  }, [friendNotification, refetch]);

  async function handlePin(roomId: string) {
    await fetch('/api/chat/pin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ roomId }) });
    refetch();
  }
  async function handleUnpin(roomId: string) {
    await fetch('/api/chat/pin', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ roomId }) });
    refetch();
  }
  async function handleMute(roomId: string) {
    await fetch('/api/chat/mute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ roomId }) });
    refetch();
  }
  async function handleUnmute(roomId: string) {
    await fetch('/api/chat/mute', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ roomId }) });
    refetch();
  }

  const favoris = chats.filter((c) => c.isPinned);
  const messages = chats.filter((c) => !c.isPinned && c.type === 'dm');
  const channels = chats.filter((c) => !c.isPinned && (c.type === 'channel' || c.type === 'group'));

  const myColor = getAvatarColor(username);
  const myStatus = userStatuses[username] || 'online';
  const statusColor = myStatus === 'away' ? '#f59e0b' : myStatus === 'busy' ? '#ef4444' : 'var(--online)';
  const statusLabel = myStatus === 'away' ? 'Absent' : myStatus === 'busy' ? 'Ne pas deranger' : 'En ligne';

  function getRoomUnread(roomId: string) {
    if (unreadCounts[roomId] !== undefined) return unreadCounts[roomId];
    const chat = chats.find((c) => c.roomId === roomId);
    return chat?.unreadCount || 0;
  }

  // Calcul des unread par section
  const sectionUnread = useMemo(() => {
    const sum = (list: typeof chats) =>
      list.reduce((acc, c) => {
        if (c.isMuted) return acc;
        return acc + getRoomUnread(c.roomId);
      }, 0);
    return {
      favoris: sum(favoris),
      messages: sum(messages),
      channels: sum(channels),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favoris, messages, channels, unreadCounts, chats]);

  interface SectionHeaderProps {
    label: string;
    icon: React.ReactNode;
    open: boolean;
    onToggle: () => void;
    count: number;
    unread: number;
    tooltip: string;
    action?: React.ReactNode;
  }

  const SectionHeader = ({ label, icon, open, onToggle, count, unread, tooltip, action }: SectionHeaderProps) => (
    <div
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '16px 18px 10px', cursor: 'pointer', userSelect: 'none',
        transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      onClick={onToggle}
    >
      <motion.div
        animate={{ rotate: open ? 0 : -90 }}
        transition={{ duration: 0.15 }}
        style={{ display: 'flex', alignItems: 'center' }}
      >
        <ChevronDown size={13} color="var(--text-secondary)" strokeWidth={2.5} />
      </motion.div>

      <Tooltip label={tooltip} side="right">
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
          {icon}
          <span style={{
            fontSize: 12, fontWeight: 700,
            color: 'var(--text-secondary)',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}>
            {label}
          </span>
          {count > 0 && (
            <span style={{
              fontSize: 10, fontWeight: 600,
              color: 'var(--text-faint)',
              background: 'var(--bg-elevated)',
              padding: '2px 8px',
              borderRadius: 10,
              marginLeft: 2,
            }}>
              {count}
            </span>
          )}
          {unread > 0 && (
            <span className="badge badge-pulse" style={{
              fontSize: 9, minWidth: 16, height: 16, padding: '0 6px',
              marginLeft: 4,
            }}>
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </span>
      </Tooltip>

      {action && <div onClick={(e) => e.stopPropagation()}>{action}</div>}
    </div>
  );

  const AddBtn = ({ onClick, title, badge }: { onClick: () => void; title: string; badge?: number }) => (
    <Tooltip label={title} side="bottom">
      <button
        onClick={onClick}
        style={{
          width: 24, height: 24, borderRadius: 6,
          background: 'transparent', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--text-muted)',
          transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--bg-hover)';
          e.currentTarget.style.color = 'var(--accent)';
          e.currentTarget.style.transform = 'scale(1.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.color = 'var(--text-muted)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        <Plus size={15} strokeWidth={2.5} />
        {badge && badge > 0 && (
          <span className="badge badge-pulse" style={{
            position: 'absolute', top: -5, right: -5,
            fontSize: 8, minWidth: 14, height: 14, padding: 0,
          }}>{badge}</span>
        )}
      </button>
    </Tooltip>
  );

  const Divider = ({ gap = 4 }: { gap?: number }) => (
    <div style={{
      height: 1, background: 'var(--border-faint)',
      margin: `${gap}px 18px`, opacity: 0.5,
    }} />
  );

  return (
    <>
      <div className="glass" style={{
        width: 'var(--sidebar-width)', flexShrink: 0,
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-faint)',
        display: 'flex', flexDirection: 'column', height: '100%',
      }}>
        {/* === HEADER === */}
        <div style={{
          padding: '20px 20px 16px',
          borderBottom: '1px solid var(--border-faint)',
          background: 'linear-gradient(180deg, var(--accent-glow) 0%, transparent 100%)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <Tooltip label={connected ? 'Connexion etablie' : 'Connexion en cours'} side="bottom">
              <div style={{ cursor: 'default' }}>
                <div style={{
                  fontSize: 17, fontWeight: 700,
                  color: 'var(--text-primary)', letterSpacing: '-0.01em',
                }}>
                  RelayChat
                </div>
                <div style={{
                  fontSize: 11, color: connected ? 'var(--online)' : 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', gap: 6, marginTop: 4,
                }}>
                  {connected && <span className="online-dot" style={{ width: 7, height: 7 }} />}
                  <span style={{ fontWeight: 500 }}>{connected ? 'Connecte' : 'Connexion...'}</span>
                </div>
              </div>
            </Tooltip>

            <div style={{ display: 'flex', gap: 6 }}>
              <Tooltip label="Ajouter un ami" side="bottom">
                <button
                  onClick={() => setShowFriendModal(true)}
                  style={{
                    width: 34, height: 34, borderRadius: 9,
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative',
                    transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.transform = 'scale(1.05)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  <UserPlus size={16} color="var(--text-muted)" />
                  {friendNotification > 0 && (
                    <span className="badge badge-pulse" style={{
                      position: 'absolute', top: -2, right: -2,
                      fontSize: 9, minWidth: 16, height: 16,
                    }}>{friendNotification}</span>
                  )}
                </button>
              </Tooltip>
              <Tooltip label="Parametres" side="bottom">
                <button
                  onClick={() => router.push('/settings')}
                  style={{
                    width: 34, height: 34, borderRadius: 9,
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.transform = 'scale(1.05)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  <Settings size={16} color="var(--text-muted)" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* === SECTIONS === */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0 12px' }}>

          {/* FAVORIS */}
          <SectionHeader
            label="Favoris"
            icon={<Star size={14} color="#f59e0b" fill="#f59e0b" />}
            open={favOpen}
            onToggle={() => setFavOpen(!favOpen)}
            count={favoris.length}
            unread={sectionUnread.favoris}
            tooltip="Conversations epinglees pour acces rapide"
          />
          <AnimatePresence initial={false}>
            {favOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden' }}
              >
                {favoris.length === 0 ? (
                  <div style={{
                    padding: '4px 22px 8px', fontSize: 12,
                    color: 'var(--text-faint)', fontStyle: 'italic', lineHeight: 1.5,
                  }}>
                    Aucun favori. Clic droit sur un chat pour l&apos;epingler.
                  </div>
                ) : (
                  favoris.map((chat) => (
                    <ChatListItem
                      key={chat.roomId}
                      {...chat}
                      isActive={currentRoom === chat.roomId}
                      unreadCount={getRoomUnread(chat.roomId)}
                      isOnline={chat.type === 'dm' ? onlineUsers.includes(chat.name) : undefined}
                      userStatus={chat.type === 'dm' ? userStatuses[chat.name] : undefined}
                      onPin={() => handlePin(chat.roomId)}
                      onUnpin={() => handleUnpin(chat.roomId)}
                      onMute={() => handleMute(chat.roomId)}
                      onUnmute={() => handleUnmute(chat.roomId)}
                    />
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <Divider gap={10} />

          {/* MESSAGES (DMs) */}
          <SectionHeader
            label="Messages"
            icon={<MessageSquare size={14} color="var(--accent)" strokeWidth={2.2} />}
            open={msgOpen}
            onToggle={() => setMsgOpen(!msgOpen)}
            count={messages.length}
            unread={sectionUnread.messages}
            tooltip="Messages prives avec vos amis"
            action={<AddBtn onClick={() => setShowFriendModal(true)} title="Nouvelle conversation" badge={friendNotification} />}
          />
          <AnimatePresence initial={false}>
            {msgOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden' }}
              >
                {messages.length === 0 ? (
                  <div style={{
                    padding: '4px 22px 8px', fontSize: 12,
                    color: 'var(--text-faint)', fontStyle: 'italic', lineHeight: 1.5,
                  }}>
                    Aucune conversation. Ajoutez un ami pour commencer.
                  </div>
                ) : (
                  messages.map((chat) => (
                    <ChatListItem
                      key={chat.roomId}
                      {...chat}
                      isActive={currentRoom === chat.roomId}
                      unreadCount={getRoomUnread(chat.roomId)}
                      isOnline={onlineUsers.includes(chat.name)}
                      userStatus={userStatuses[chat.name]}
                      onPin={() => handlePin(chat.roomId)}
                      onUnpin={() => handleUnpin(chat.roomId)}
                      onMute={() => handleMute(chat.roomId)}
                      onUnmute={() => handleUnmute(chat.roomId)}
                    />
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <Divider gap={10} />

          {/* CHANNELS (canaux + groupes) */}
          <SectionHeader
            label="Channels"
            icon={<Hash size={14} color="var(--accent)" strokeWidth={2.5} />}
            open={chanOpen}
            onToggle={() => setChanOpen(!chanOpen)}
            count={channels.length}
            unread={sectionUnread.channels}
            tooltip="Canaux publics et groupes"
            action={<AddBtn onClick={() => setShowGroupModal(true)} title="Creer un groupe" />}
          />
          <AnimatePresence initial={false}>
            {chanOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ overflow: 'hidden' }}
              >
                {channels.map((chat) => (
                  <ChatListItem
                    key={chat.roomId}
                    {...chat}
                    isActive={currentRoom === chat.roomId}
                    unreadCount={getRoomUnread(chat.roomId)}
                    onPin={() => handlePin(chat.roomId)}
                    onUnpin={() => handleUnpin(chat.roomId)}
                    onMute={() => handleMute(chat.roomId)}
                    onUnmute={() => handleUnmute(chat.roomId)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* === FOOTER === */}
        <div style={{
          padding: '14px 18px',
          borderTop: '1px solid var(--border-faint)',
          display: 'flex', gap: 12, alignItems: 'center',
          background: 'var(--bg-surface)',
        }}>
          <Tooltip label="Voir mon profil" side="top">
            <div
              style={{ position: 'relative', flexShrink: 0, cursor: 'pointer' }}
              onClick={() => router.push(`/profile/${username}`)}
            >
              <div style={{
                width: 38, height: 38, borderRadius: '50%',
                background: myColor.bg, color: myColor.text,
                fontSize: 13, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'transform 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
              >
                {username.slice(0, 2).toUpperCase()}
              </div>
              <div style={{
                position: 'absolute', bottom: 0, right: 0,
                width: 12, height: 12, borderRadius: '50%',
                background: statusColor,
                border: '2.5px solid var(--bg-surface)',
              }} />
            </div>
          </Tooltip>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 13, fontWeight: 600, color: 'var(--text-primary)',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>{username}</div>
            <div style={{
              fontSize: 11, color: statusColor,
              fontWeight: 500,
            }}>{statusLabel}</div>
          </div>

          <Tooltip label="Deconnexion" side="left">
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              style={{
                width: 34, height: 34, borderRadius: 9,
                background: 'transparent', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--danger-bg)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <LogOut size={15} color="var(--text-muted)" />
            </button>
          </Tooltip>
        </div>
      </div>

      {showFriendModal && <AddFriendModal username={username} onClose={() => { setShowFriendModal(false); refetch(); }} />}
      {showGroupModal && <CreateGroupModal username={username} onClose={() => { setShowGroupModal(false); refetch(); }} />}
    </>
  );
}
