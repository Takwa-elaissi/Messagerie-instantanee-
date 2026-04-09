'use client';

import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { getAvatarColor } from '@/lib/avatar';
import AddFriendModal from './AddFriendModal';
import CreateGroupModal from './CreateGroupModal';

const DEFAULT_ROOMS = [
  { id: 'general', name: 'general' },
  { id: 'random', name: 'random' },
  { id: 'tech', name: 'tech' },
];

function getDmRoomId(user1: string, user2: string): string {
  const sorted = [user1, user2].sort();
  return `dm:${sorted[0]}:${sorted[1]}`;
}

interface GroupInfo {
  id: string;
  name: string;
  members: string[];
}

interface SidebarProps {
  currentRoom: string;
  username: string;
  activeSection: 'chat' | 'friends' | 'groups';
}

export default function Sidebar({ currentRoom, username, activeSection }: SidebarProps) {
  const { connected, onlineUsers, friendNotification } = useSocket();
  const [showFriendModal, setShowFriendModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [friends, setFriends] = useState<string[]>([]);
  const [groups, setGroups] = useState<GroupInfo[]>([]);

  const fetchFriends = useCallback(async () => {
    try {
      const res = await fetch('/api/friends/list');
      if (res.ok) {
        const data = await res.json();
        setFriends(data.friends);
      }
    } catch { /* ignore */ }
  }, []);

  const fetchGroups = useCallback(async () => {
    try {
      const res = await fetch('/api/groups/list');
      if (res.ok) {
        const data = await res.json();
        setGroups(data.groups);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    fetchFriends();
    fetchGroups();
  }, [fetchFriends, fetchGroups]);

  useEffect(() => {
    if (friendNotification > 0) fetchFriends();
  }, [friendNotification, fetchFriends]);

  const myColor = getAvatarColor(username);

  return (
    <>
      <div
        style={{
          width: 220,
          flexShrink: 0,
          background: 'var(--bg-surface)',
          borderRight: '0.5px solid var(--border-faint)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        {/* Header */}
        <div style={{ padding: '16px 16px 12px', borderBottom: '0.5px solid var(--border-faint)' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '0.01em' }}>
            RelayChat
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
            {connected ? 'Connected' : 'Connecting...'}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {/* CHAT SECTION */}
          {activeSection === 'chat' && (
            <>
              {/* Channels */}
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, padding: '16px 16px 6px' }}>
                Channels
              </div>
              {DEFAULT_ROOMS.map((room) => {
                const isActive = room.id === currentRoom;
                return (
                  <Link
                    key={room.id}
                    href={`/chat/${room.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      padding: '7px 12px 7px 14px',
                      cursor: 'pointer',
                      borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                      background: isActive ? 'var(--bg-hover)' : 'transparent',
                      textDecoration: 'none',
                      transition: 'all 0.12s',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.background = 'var(--bg-elevated)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <span style={{ fontSize: 15, color: isActive ? 'var(--accent)' : 'var(--text-faint)' }}>#</span>
                    <span style={{ fontSize: 13, color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: isActive ? 500 : 400 }}>
                      {room.name}
                    </span>
                  </Link>
                );
              })}

              {/* Online */}
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, padding: '16px 16px 6px' }}>
                Online — {onlineUsers.length}
              </div>
              {onlineUsers.map((user) => {
                const color = getAvatarColor(user);
                return (
                  <div key={user} style={{ padding: '6px 16px', display: 'flex', gap: 9, alignItems: 'center' }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: color.bg, color: color.text,
                        fontSize: 10, fontWeight: 600,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {user.slice(0, 2).toUpperCase()}
                      </div>
                      <div style={{
                        position: 'absolute', bottom: -1, right: -1,
                        width: 7, height: 7, borderRadius: '50%',
                        background: 'var(--online)', border: '1.5px solid var(--bg-surface)',
                      }} />
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{user}</span>
                  </div>
                );
              })}
            </>
          )}

          {/* FRIENDS SECTION */}
          {activeSection === 'friends' && (
            <>
              <div style={{ padding: '16px 16px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
                  Direct Messages
                </span>
                <button
                  onClick={() => setShowFriendModal(true)}
                  style={{
                    width: 18, height: 18, borderRadius: 4,
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    color: 'var(--text-faint)', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-faint)'; }}
                >
                  +
                  {friendNotification > 0 && (
                    <span style={{
                      position: 'absolute', top: -4, right: -4,
                      width: 12, height: 12, borderRadius: '50%',
                      background: 'var(--danger)', color: '#fff',
                      fontSize: 8, fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {friendNotification}
                    </span>
                  )}
                </button>
              </div>

              {friends.length === 0 && (
                <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-faint)' }}>
                  Add friends to start messaging
                </div>
              )}

              {friends.map((friend) => {
                const dmRoom = getDmRoomId(username, friend);
                const isActive = currentRoom === dmRoom;
                const isOnline = onlineUsers.includes(friend);
                const color = getAvatarColor(friend);
                return (
                  <Link
                    key={friend}
                    href={`/chat/${dmRoom}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      padding: '7px 12px 7px 14px',
                      cursor: 'pointer',
                      borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                      background: isActive ? 'var(--bg-hover)' : 'transparent',
                      textDecoration: 'none',
                      transition: 'all 0.12s',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.background = 'var(--bg-elevated)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: color.bg, color: color.text,
                        fontSize: 10, fontWeight: 600,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {friend.slice(0, 2).toUpperCase()}
                      </div>
                      <div style={{
                        position: 'absolute', bottom: -1, right: -1,
                        width: 7, height: 7, borderRadius: '50%',
                        background: isOnline ? 'var(--online)' : 'transparent',
                        border: isOnline ? '1.5px solid var(--bg-surface)' : '1.5px solid var(--offline)',
                      }} />
                    </div>
                    <span style={{ fontSize: 13, color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: isActive ? 500 : 400 }}>
                      {friend}
                    </span>
                  </Link>
                );
              })}
            </>
          )}

          {/* GROUPS SECTION */}
          {activeSection === 'groups' && (
            <>
              <div style={{ padding: '16px 16px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const }}>
                  Groups
                </span>
                <button
                  onClick={() => setShowGroupModal(true)}
                  style={{
                    width: 18, height: 18, borderRadius: 4,
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    color: 'var(--text-faint)', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-faint)'; }}
                >
                  +
                </button>
              </div>

              {groups.length === 0 && (
                <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-faint)' }}>
                  No groups yet
                </div>
              )}

              {groups.map((group) => {
                const isActive = currentRoom === group.id;
                return (
                  <Link
                    key={group.id}
                    href={`/chat/${group.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      padding: '7px 12px 7px 14px',
                      cursor: 'pointer',
                      borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                      background: isActive ? 'var(--bg-hover)' : 'transparent',
                      textDecoration: 'none',
                      transition: 'all 0.12s',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.background = 'var(--bg-elevated)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <span style={{ fontSize: 15, color: isActive ? 'var(--accent)' : 'var(--text-faint)' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1C4.76 14.04 4.39 14 4 14c-.99 0-1.93.21-2.78.58A2.01 2.01 0 000 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85A6.95 6.95 0 0020 14c-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z" />
                      </svg>
                    </span>
                    <span style={{ fontSize: 13, color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: isActive ? 500 : 400, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>
                      {group.name}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>{group.members.length}</span>
                  </Link>
                );
              })}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 'auto',
          padding: '12px 14px',
          borderTop: '0.5px solid var(--border-faint)',
          display: 'flex',
          gap: 10,
          alignItems: 'center',
        }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              background: myColor.bg, color: myColor.text,
              fontSize: 10, fontWeight: 600,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {username.slice(0, 2).toUpperCase()}
            </div>
            <div style={{
              position: 'absolute', bottom: -1, right: -1,
              width: 7, height: 7, borderRadius: '50%',
              background: 'var(--online)', border: '1.5px solid var(--bg-surface)',
            }} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)' }}>{username}</div>
            <div style={{ fontSize: 11, color: 'var(--online)' }}>Online</div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            style={{
              marginLeft: 'auto', background: 'none', border: 'none',
              fontSize: 11, color: 'var(--text-faint)', cursor: 'pointer',
              transition: 'color 0.12s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-faint)'; }}
          >
            Sign out
          </button>
        </div>
      </div>

      {showFriendModal && (
        <AddFriendModal username={username} onClose={() => { setShowFriendModal(false); fetchFriends(); }} />
      )}
      {showGroupModal && (
        <CreateGroupModal username={username} onClose={() => { setShowGroupModal(false); fetchGroups(); }} />
      )}
    </>
  );
}
