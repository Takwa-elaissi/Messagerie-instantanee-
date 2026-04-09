'use client';

import { useState, useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { getAvatarColor } from '@/lib/avatar';

interface AddFriendModalProps {
  onClose: () => void;
  username: string;
}

interface FriendData {
  friends: string[];
  incoming: { from: string; to: string; timestamp: number }[];
  outgoing: { from: string; to: string; timestamp: number }[];
}

export default function AddFriendModal({ onClose, username }: AddFriendModalProps) {
  const [tab, setTab] = useState<'add' | 'requests'>('add');
  const [search, setSearch] = useState('');
  const [allUsers, setAllUsers] = useState<string[]>([]);
  const [friendData, setFriendData] = useState<FriendData>({ friends: [], incoming: [], outgoing: [] });
  const [sending, setSending] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const { sendFriendRequest, notifyFriendAccepted, clearFriendNotification } = useSocket();

  useEffect(() => {
    clearFriendNotification();
    fetchData();
  }, [clearFriendNotification]);

  async function fetchData() {
    const [usersRes, friendsRes] = await Promise.all([fetch('/api/users'), fetch('/api/friends/list')]);
    if (usersRes.ok) setAllUsers((await usersRes.json()).users);
    if (friendsRes.ok) setFriendData(await friendsRes.json());
  }

  async function handleSendRequest(to: string) {
    setSending(to); setMessage('');
    const res = await fetch('/api/friends/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to }) });
    const data = await res.json();
    setSending(null);
    if (res.ok) { sendFriendRequest(to); setMessage(`Request sent to ${to}`); fetchData(); }
    else setMessage(data.error || 'Failed');
  }

  async function handleAccept(from: string) {
    const res = await fetch('/api/friends/accept', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ from }) });
    if (res.ok) { notifyFriendAccepted(from); fetchData(); }
  }

  async function handleDecline(from: string) {
    await fetch('/api/friends/decline', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ from }) });
    fetchData();
  }

  const filtered = allUsers.filter((u) => u !== username && u.toLowerCase().includes(search.toLowerCase()) && !friendData.friends.includes(u));
  const alreadySent = friendData.outgoing.map((r) => r.to);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--modal-overlay)' }} onClick={onClose}>
      <div style={{ width: '100%', maxWidth: 400, background: 'var(--bg-surface)', border: '0.5px solid var(--border-faint)', borderRadius: 12 }} onClick={(e) => e.stopPropagation()}>
        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '0.5px solid var(--border-faint)' }}>
          {(['add', 'requests'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: '12px 16px', fontSize: 12, fontWeight: 500,
              color: tab === t ? 'var(--accent)' : 'var(--text-faint)',
              borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
              background: 'none', border: 'none', borderBottomStyle: 'solid', cursor: 'pointer',
            }}>
              {t === 'add' ? 'Add Friend' : `Requests${friendData.incoming.length > 0 ? ` (${friendData.incoming.length})` : ''}`}
            </button>
          ))}
          <button onClick={onClose} style={{ padding: '12px 16px', background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', fontSize: 14 }}>&#x2715;</button>
        </div>

        <div style={{ padding: 16 }}>
          {tab === 'add' && (
            <>
              <input type="text" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)}
                style={{
                  background: 'var(--input-bg)', border: '0.5px solid var(--input-border)',
                  borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-primary)',
                  outline: 'none', width: '100%', fontFamily: 'inherit', transition: 'border-color 0.12s',
                  marginBottom: 12,
                }}
                onFocus={(e) => { e.target.style.borderColor = 'var(--input-focus)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--input-border)'; }}
                autoFocus />
              {message && <p style={{ fontSize: 11, color: 'var(--accent)', marginBottom: 10 }}>{message}</p>}
              <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                {filtered.length === 0 && <p style={{ padding: '16px 0', textAlign: 'center', fontSize: 12, color: 'var(--text-faint)' }}>{search ? 'No users found' : 'No users to add'}</p>}
                {filtered.map((user) => {
                  const isPending = alreadySent.includes(user);
                  const color = getAvatarColor(user);
                  return (
                    <div key={user} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 8, background: 'var(--bg-elevated)', marginBottom: 4 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: color.bg, color: color.text, fontSize: 10, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {user.slice(0, 2).toUpperCase()}
                        </div>
                        <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{user}</span>
                      </div>
                      <button onClick={() => handleSendRequest(user)} disabled={isPending || sending === user} style={{
                        padding: '4px 12px', borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: 'pointer',
                        background: isPending ? 'transparent' : 'var(--bg-accent-sub)', color: isPending ? 'var(--text-faint)' : 'var(--accent)',
                        border: isPending ? '0.5px solid var(--border-dim)' : '0.5px solid var(--border-accent)',
                        opacity: isPending || sending === user ? 0.6 : 1,
                      }}>
                        {isPending ? 'Pending' : sending === user ? '...' : 'Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'requests' && (
            <div style={{ maxHeight: 240, overflowY: 'auto' }}>
              {friendData.incoming.length === 0 && <p style={{ padding: '16px 0', textAlign: 'center', fontSize: 12, color: 'var(--text-faint)' }}>No pending requests</p>}
              {friendData.incoming.map((req) => {
                const color = getAvatarColor(req.from);
                return (
                  <div key={req.from} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 8, background: 'var(--bg-elevated)', marginBottom: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: color.bg, color: color.text, fontSize: 10, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {req.from.slice(0, 2).toUpperCase()}
                      </div>
                      <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{req.from}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => handleAccept(req.from)} style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500, background: 'var(--avatar-teal-bg)', color: 'var(--avatar-teal-text)', border: '0.5px solid var(--avatar-teal-bg)', cursor: 'pointer' }}>Accept</button>
                      <button onClick={() => handleDecline(req.from)} style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500, background: 'var(--danger-bg)', color: 'var(--danger-text)', border: '0.5px solid var(--danger-border)', cursor: 'pointer' }}>Decline</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
