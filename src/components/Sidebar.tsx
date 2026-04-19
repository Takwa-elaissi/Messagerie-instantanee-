'use client';

import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/hooks/useSocket';
import { useRecentChats } from '@/hooks/useRecentChats';
import { getAvatarColor } from '@/lib/avatar';
import { Settings, LogOut, Pin, ChevronDown, ChevronRight, Clock, Wifi, UserPlus, Plus } from 'lucide-react';
import ChatListItem from './ChatListItem';
import AddFriendModal from './AddFriendModal';
import CreateGroupModal from './CreateGroupModal';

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
  const [pinnedOpen, setPinnedOpen] = useState(true);
  const [recentOpen, setRecentOpen] = useState(true);
  const [onlineOpen, setOnlineOpen] = useState(true);

  // Refetch when unreadCounts changes
  useEffect(() => {
    const timer = setTimeout(refetch, 1000);
    return () => clearTimeout(timer);
  }, [unreadCounts, refetch]);

  // Refetch when friend notification comes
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

  const pinnedChats = chats.filter((c) => c.isPinned);
  const recentChats = chats.filter((c) => !c.isPinned);
  const myColor = getAvatarColor(username);
  const myStatus = userStatuses[username] || 'online';
  const statusColor = myStatus === 'away' ? '#f59e0b' : myStatus === 'busy' ? '#ef4444' : 'var(--online)';

  const SectionHeader = ({ label, icon, open, onToggle, count, action }: {
    label: string; icon: React.ReactNode; open: boolean; onToggle: () => void; count?: number; action?: React.ReactNode;
  }) => (
    <div style={{ display: 'flex', alignItems: 'center', padding: '10px 16px 4px', cursor: 'pointer', userSelect: 'none' }} onClick={onToggle}>
      {open ? <ChevronDown size={12} color="var(--text-faint)" /> : <ChevronRight size={12} color="var(--text-faint)" />}
      {icon}
      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.04em', textTransform: 'uppercase', marginLeft: 6, flex: 1 }}>
        {label}
      </span>
      {count !== undefined && count > 0 && <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>{count}</span>}
      {action && <div onClick={(e) => e.stopPropagation()} style={{ marginLeft: 4 }}>{action}</div>}
    </div>
  );

  const AddBtn = ({ onClick, badge }: { onClick: () => void; badge?: number }) => (
    <button onClick={onClick} className="btn btn-ghost" style={{ width: 20, height: 20, padding: 0, borderRadius: 4, position: 'relative' }}>
      <Plus size={14} />
      {badge && badge > 0 && <span className="badge" style={{ position: 'absolute', top: -6, right: -6, fontSize: 8, minWidth: 14, height: 14, padding: 0 }}>{badge}</span>}
    </button>
  );

  function getRoomUnread(roomId: string) {
    // Prefer real-time unread from socket, fallback to API data
    if (unreadCounts[roomId] !== undefined) return unreadCounts[roomId];
    const chat = chats.find((c) => c.roomId === roomId);
    return chat?.unreadCount || 0;
  }

  return (
    <>
      <div className="glass" style={{
        width: 'var(--sidebar-width)', flexShrink: 0,
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-faint)',
        display: 'flex', flexDirection: 'column', height: '100%',
      }}>
        {/* Header */}
        <div style={{
          padding: '14px 16px 12px',
          borderBottom: '1px solid var(--border-faint)',
          background: 'var(--accent-glow)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>RelayChat</div>
              <div style={{ fontSize: 11, color: connected ? 'var(--online)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                {connected && <span className="online-dot" style={{ width: 6, height: 6 }} />}
                {connected ? 'Connected' : 'Connecting...'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => { setShowFriendModal(true); }} className="btn btn-ghost" style={{ width: 28, height: 28, padding: 0, borderRadius: 8, position: 'relative' }} title="Add friend">
                <UserPlus size={14} color="var(--text-muted)" />
                {friendNotification > 0 && <span className="badge" style={{ position: 'absolute', top: -4, right: -4, fontSize: 8, minWidth: 14, height: 14, padding: 0 }}>{friendNotification}</span>}
              </button>
              <button onClick={() => router.push('/settings')} className="btn btn-ghost" style={{ width: 28, height: 28, padding: 0, borderRadius: 8 }} title="Settings">
                <Settings size={14} color="var(--text-muted)" />
              </button>
            </div>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>

          {/* PINNED */}
          {pinnedChats.length > 0 && (
            <>
              <SectionHeader label="Pinned" icon={<Pin size={11} color="var(--text-faint)" style={{ marginLeft: 4 }} />} open={pinnedOpen} onToggle={() => setPinnedOpen(!pinnedOpen)} count={pinnedChats.length} />
              <AnimatePresence>
                {pinnedOpen && pinnedChats.map((chat) => (
                  <motion.div key={chat.roomId} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <ChatListItem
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
                  </motion.div>
                ))}
              </AnimatePresence>
            </>
          )}

          {/* RECENT */}
          <SectionHeader
            label="Recent"
            icon={<Clock size={11} color="var(--text-faint)" style={{ marginLeft: 4 }} />}
            open={recentOpen}
            onToggle={() => setRecentOpen(!recentOpen)}
            count={recentChats.length}
            action={<AddBtn onClick={() => setShowGroupModal(true)} />}
          />
          <AnimatePresence>
            {recentOpen && recentChats.map((chat) => (
              <motion.div key={chat.roomId} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <ChatListItem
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
              </motion.div>
            ))}
            {recentOpen && recentChats.length === 0 && (
              <div style={{ padding: '12px 20px', fontSize: 12, color: 'var(--text-faint)' }}>
                No conversations yet. Start chatting!
              </div>
            )}
          </AnimatePresence>

          {/* ONLINE USERS */}
          <SectionHeader
            label={`Online — ${onlineUsers.length}`}
            icon={<Wifi size={11} color="var(--text-faint)" style={{ marginLeft: 4 }} />}
            open={onlineOpen}
            onToggle={() => setOnlineOpen(!onlineOpen)}
          />
          <AnimatePresence>
            {onlineOpen && onlineUsers.map((user) => {
              const c = getAvatarColor(user);
              const status = userStatuses[user] || 'online';
              const dotColor = status === 'away' ? '#f59e0b' : status === 'busy' ? '#ef4444' : 'var(--online)';
              return (
                <motion.div key={user} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div style={{ padding: '5px 12px', margin: '0 8px', display: 'flex', gap: 8, alignItems: 'center', borderRadius: 8, cursor: 'default' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div style={{ width: 26, height: 26, borderRadius: '50%', background: c.bg, color: c.text, fontSize: 9, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {user.slice(0, 2).toUpperCase()}
                      </div>
                      <div style={{ position: 'absolute', bottom: -1, right: -1, width: 8, height: 8, borderRadius: '50%', background: dotColor, border: '1.5px solid var(--bg-surface)' }} />
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', flex: 1 }}>{user}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-faint)', textTransform: 'capitalize' }}>{status}</span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div style={{
          padding: '10px 12px',
          borderTop: '1px solid var(--border-faint)',
          display: 'flex', gap: 10, alignItems: 'center',
        }}>
          <div style={{ position: 'relative', flexShrink: 0, cursor: 'pointer' }} onClick={() => router.push(`/profile/${username}`)}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: myColor.bg, color: myColor.text, fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {username.slice(0, 2).toUpperCase()}
            </div>
            <div style={{ position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: '50%', background: statusColor, border: '2px solid var(--bg-surface)' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{username}</div>
            <div style={{ fontSize: 10, color: statusColor, textTransform: 'capitalize' }}>{myStatus}</div>
          </div>
          <button onClick={() => signOut({ callbackUrl: '/login' })} className="btn btn-ghost" style={{ width: 28, height: 28, padding: 0, borderRadius: 8 }} title="Sign out">
            <LogOut size={14} color="var(--text-faint)" />
          </button>
        </div>
      </div>

      {showFriendModal && <AddFriendModal username={username} onClose={() => { setShowFriendModal(false); refetch(); }} />}
      {showGroupModal && <CreateGroupModal username={username} onClose={() => { setShowGroupModal(false); refetch(); }} />}
    </>
  );
}
