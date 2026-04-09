'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAvatarColor } from '@/lib/avatar';

interface GroupData {
  id: string;
  name: string;
  members: string[];
  admins: string[];
  createdBy: string;
  description?: string;
  settings?: {
    onlyAdminsCanPost?: boolean;
    onlyAdminsCanAddMembers?: boolean;
  };
}

interface GroupSettingsModalProps {
  groupId: string;
  username: string;
  onClose: () => void;
}

export default function GroupSettingsModal({ groupId, username, onClose }: GroupSettingsModalProps) {
  const router = useRouter();
  const [group, setGroup] = useState<GroupData | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [newMember, setNewMember] = useState('');
  const [allUsers, setAllUsers] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isAdmin = group?.admins.includes(username) || false;
  const isCreator = group?.createdBy === username;

  useEffect(() => {
    fetch(`/api/groups/${encodeURIComponent(groupId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.group) {
          setGroup(data.group);
          setName(data.group.name);
          setDescription(data.group.description || '');
        }
      })
      .catch(() => {});
    fetch('/api/users').then((r) => r.json()).then((d) => setAllUsers(d.users || [])).catch(() => {});
  }, [groupId]);

  async function handleSave() {
    setSaving(true);
    setError('');
    const res = await fetch(`/api/groups/${encodeURIComponent(groupId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description }),
    });
    setSaving(false);
    if (res.ok) {
      const data = await res.json();
      setGroup(data.group);
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to save');
    }
  }

  async function handleAddMember() {
    if (!newMember.trim()) return;
    setError('');
    const res = await fetch(`/api/groups/${encodeURIComponent(groupId)}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: newMember.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setGroup(data.group);
      setNewMember('');
    } else {
      const data = await res.json();
      setError(data.error || 'Failed');
    }
  }

  async function handleRemoveMember(member: string) {
    const res = await fetch(`/api/groups/${encodeURIComponent(groupId)}/members`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: member }),
    });
    if (res.ok) {
      const data = await res.json();
      setGroup(data.group);
    }
  }

  async function handleToggleAdmin(member: string) {
    const isAlreadyAdmin = group?.admins.includes(member);
    const res = await fetch(`/api/groups/${encodeURIComponent(groupId)}/admins`, {
      method: isAlreadyAdmin ? 'DELETE' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: member }),
    });
    if (res.ok) {
      const data = await res.json();
      setGroup(data.group);
    }
  }

  async function handleLeave() {
    await fetch(`/api/groups/${encodeURIComponent(groupId)}/leave`, { method: 'POST' });
    onClose();
    router.push('/chat/general');
  }

  async function handleDelete() {
    await fetch(`/api/groups/${encodeURIComponent(groupId)}`, { method: 'DELETE' });
    onClose();
    router.push('/chat/general');
  }

  if (!group) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--modal-overlay)' }}>
        <div className="spinner" />
      </div>
    );
  }

  const nonMembers = allUsers.filter((u) => !group.members.includes(u));

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--modal-overlay)' }} onClick={onClose}>
      <div style={{ width: '100%', maxWidth: 420, maxHeight: '80vh', background: 'var(--bg-surface)', border: '0.5px solid var(--border-faint)', borderRadius: 12, overflow: 'hidden', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '0.5px solid var(--border-faint)' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Group Settings</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', fontSize: 14 }}>&#x2715;</button>
        </div>

        <div style={{ padding: 16, overflowY: 'auto', flex: 1 }}>
          {error && (
            <div style={{ background: 'var(--danger-bg)', border: '0.5px solid var(--danger-border)', borderRadius: 8, padding: '9px 12px', fontSize: 12, color: 'var(--danger-text)', marginBottom: 14 }}>{error}</div>
          )}

          {/* Group info */}
          {isAdmin ? (
            <>
              <label style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, display: 'block', marginBottom: 6 }}>Group Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                style={{ background: 'var(--input-bg)', border: '0.5px solid var(--input-border)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-primary)', outline: 'none', width: '100%', fontFamily: 'inherit', marginBottom: 12 }} />

              <label style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, display: 'block', marginBottom: 6 }}>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
                style={{ background: 'var(--input-bg)', border: '0.5px solid var(--input-border)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-primary)', outline: 'none', width: '100%', fontFamily: 'inherit', resize: 'none', marginBottom: 12 }} />

              <button onClick={handleSave} disabled={saving} style={{
                padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                background: 'var(--accent)', color: 'var(--accent-text)', border: 'none', marginBottom: 16,
              }}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </>
          ) : (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{group.name}</div>
              {group.description && <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{group.description}</div>}
            </div>
          )}

          {/* Members */}
          <label style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, display: 'block', marginBottom: 8 }}>
            Members ({group.members.length})
          </label>

          {/* Add member */}
          {isAdmin && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <select value={newMember} onChange={(e) => setNewMember(e.target.value)}
                style={{ flex: 1, background: 'var(--input-bg)', border: '0.5px solid var(--input-border)', borderRadius: 8, padding: '8px 12px', fontSize: 13, color: 'var(--text-primary)', outline: 'none' }}>
                <option value="">Add member...</option>
                {nonMembers.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
              <button onClick={handleAddMember} style={{
                padding: '8px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                background: 'var(--bg-accent-sub)', color: 'var(--accent)', border: '0.5px solid var(--border-accent)',
              }}>Add</button>
            </div>
          )}

          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {group.members.map((member) => {
              const isMemberAdmin = group.admins.includes(member);
              const isMemberCreator = group.createdBy === member;
              const color = getAvatarColor(member);
              return (
                <div key={member} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, background: 'var(--bg-elevated)', marginBottom: 4 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: color.bg, color: color.text, fontSize: 10, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {member.slice(0, 2).toUpperCase()}
                  </div>
                  <span style={{ fontSize: 13, color: 'var(--text-primary)', flex: 1 }}>{member}</span>
                  {isMemberCreator && <span style={{ fontSize: 10, color: 'var(--accent)', background: 'var(--bg-accent-sub)', padding: '2px 6px', borderRadius: 4 }}>Creator</span>}
                  {isMemberAdmin && !isMemberCreator && <span style={{ fontSize: 10, color: 'var(--accent)', background: 'var(--bg-accent-sub)', padding: '2px 6px', borderRadius: 4 }}>Admin</span>}

                  {isAdmin && member !== username && !isMemberCreator && (
                    <div style={{ display: 'flex', gap: 4 }}>
                      {isCreator && (
                        <button onClick={() => handleToggleAdmin(member)} style={{
                          fontSize: 10, padding: '3px 8px', borderRadius: 4, cursor: 'pointer',
                          background: isMemberAdmin ? 'var(--danger-bg)' : 'var(--bg-accent-sub)',
                          color: isMemberAdmin ? 'var(--danger-text)' : 'var(--accent)',
                          border: 'none',
                        }}>
                          {isMemberAdmin ? 'Demote' : 'Promote'}
                        </button>
                      )}
                      <button onClick={() => handleRemoveMember(member)} style={{
                        fontSize: 10, padding: '3px 8px', borderRadius: 4, cursor: 'pointer',
                        background: 'var(--danger-bg)', color: 'var(--danger-text)', border: 'none',
                      }}>Remove</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button onClick={handleLeave} style={{
              flex: 1, padding: '10px 0', borderRadius: 8, fontSize: 12, fontWeight: 500, cursor: 'pointer',
              background: 'var(--danger-bg)', color: 'var(--danger-text)', border: '0.5px solid var(--danger-border)',
            }}>Leave group</button>
            {isCreator && (
              <button onClick={handleDelete} style={{
                flex: 1, padding: '10px 0', borderRadius: 8, fontSize: 12, fontWeight: 500, cursor: 'pointer',
                background: 'var(--danger)', color: '#fff', border: 'none',
              }}>Delete group</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
