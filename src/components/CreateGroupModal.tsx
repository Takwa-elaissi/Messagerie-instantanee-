'use client';

import { useState, useEffect } from 'react';
import { getAvatarColor } from '@/lib/avatar';

interface CreateGroupModalProps {
  onClose: () => void;
  username: string;
}

export default function CreateGroupModal({ onClose, username }: CreateGroupModalProps) {
  const [name, setName] = useState('');
  const [allUsers, setAllUsers] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/users').then((r) => r.json()).then((d) => setAllUsers(d.users || [])).catch(() => {});
  }, []);

  const filtered = allUsers.filter((u) => u !== username && u.toLowerCase().includes(search.toLowerCase()));

  function toggle(user: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(user)) next.delete(user); else next.add(user);
      return next;
    });
  }

  async function handleCreate() {
    if (!name.trim()) { setError('Enter a group name'); return; }
    if (selected.size < 1) { setError('Select at least 1 person'); return; }
    setError(''); setLoading(true);
    const res = await fetch('/api/groups/create', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), members: Array.from(selected) }),
    });
    setLoading(false);
    if (res.ok) onClose();
    else { const data = await res.json(); setError(data.error || 'Failed to create group'); }
  }

  const inputStyle = {
    background: 'var(--input-bg)',
    border: '0.5px solid var(--input-border)',
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: 13,
    color: 'var(--text-primary)',
    outline: 'none',
    width: '100%',
    fontFamily: 'inherit',
    transition: 'border-color 0.12s',
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--modal-overlay)' }} onClick={onClose}>
      <div style={{ width: '100%', maxWidth: 400, background: 'var(--bg-surface)', border: '0.5px solid var(--border-faint)', borderRadius: 12 }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '0.5px solid var(--border-faint)' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Create Group</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', fontSize: 14 }}>&#x2715;</button>
        </div>

        <div style={{ padding: 16 }}>
          {error && (
            <div style={{ background: 'var(--danger-bg)', border: '0.5px solid var(--danger-border)', borderRadius: 8, padding: '9px 12px', fontSize: 12, color: 'var(--danger-text)', marginBottom: 14 }}>{error}</div>
          )}

          <label style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, display: 'block', marginBottom: 6 }}>Group Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Project Team" style={{ ...inputStyle, marginBottom: 14 }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--input-focus)'; }} onBlur={(e) => { e.target.style.borderColor = 'var(--input-border)'; }} autoFocus />

          {/* Selected chips */}
          {selected.size > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {Array.from(selected).map((user) => (
                <span key={user} style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 500,
                  background: 'var(--bg-accent-sub)', color: 'var(--accent)', border: '0.5px solid var(--border-accent)',
                }}>
                  {user}
                  <button onClick={() => toggle(user)} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: 12, padding: 0 }}>&times;</button>
                </span>
              ))}
            </div>
          )}

          <label style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, display: 'block', marginBottom: 6 }}>Add Members ({selected.size} selected)</label>
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users..." style={{ ...inputStyle, marginBottom: 10 }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--input-focus)'; }} onBlur={(e) => { e.target.style.borderColor = 'var(--input-border)'; }} />

          <div style={{ maxHeight: 180, overflowY: 'auto' }}>
            {filtered.length === 0 && <p style={{ padding: '12px 0', textAlign: 'center', fontSize: 12, color: 'var(--text-faint)' }}>{search ? 'No users found' : 'No users available'}</p>}
            {filtered.map((user) => {
              const isSelected = selected.has(user);
              const color = getAvatarColor(user);
              return (
                <button key={user} onClick={() => toggle(user)} style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%', textAlign: 'left',
                  padding: '8px 10px', borderRadius: 8, fontSize: 13, marginBottom: 2, cursor: 'pointer',
                  background: isSelected ? 'var(--bg-accent-sub)' : 'var(--bg-elevated)',
                  border: isSelected ? '0.5px solid var(--border-accent)' : '0.5px solid transparent',
                  color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: isSelected ? 'var(--border-accent)' : color.bg, color: isSelected ? 'var(--accent)' : color.text, fontSize: 10, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {user.slice(0, 2).toUpperCase()}
                  </div>
                  <span style={{ flex: 1 }}>{user}</span>
                  {isSelected && (
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="var(--accent)"><path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" /></svg>
                  )}
                </button>
              );
            })}
          </div>

          <button onClick={handleCreate} disabled={loading || !name.trim() || selected.size < 1} style={{
            width: '100%', padding: '10px 0', borderRadius: 8, marginTop: 14,
            background: 'var(--accent)', color: 'var(--accent-text)', border: 'none',
            fontSize: 12, fontWeight: 600, cursor: 'pointer',
            opacity: loading || !name.trim() || selected.size < 1 ? 0.4 : 1,
            transition: 'background 0.12s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--accent)'; }}
          >
            {loading ? 'Creating...' : `Create group with ${selected.size + 1} members`}
          </button>
        </div>
      </div>
    </div>
  );
}
