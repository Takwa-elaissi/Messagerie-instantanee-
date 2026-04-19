'use client';

import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getAvatarColor } from '@/lib/avatar';

interface ProfileData {
  username: string;
  bio: string;
  avatarColor: string;
  createdAt: number;
  lastSeen: number;
  email?: string;
  status?: string;
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const profileUsername = params.username as string;
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [saving, setSaving] = useState(false);

  const isOwn = session?.user?.name === profileUsername;

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
  }, [status, router]);

  useEffect(() => {
    const endpoint = isOwn ? '/api/profile' : `/api/profile/${profileUsername}`;
    fetch(endpoint)
      .then((r) => r.json())
      .then((data) => {
        setProfile(data);
        setBio(data.bio || '');
      })
      .catch(() => {});

    if (!isOwn) {
      fetch('/api/block/list')
        .then((r) => r.json())
        .then((data) => {
          setBlocked(data.blocked?.includes(profileUsername) || false);
        })
        .catch(() => {});
    }
  }, [profileUsername, isOwn]);

  async function handleSaveBio() {
    setSaving(true);
    await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bio }),
    });
    setSaving(false);
    setEditing(false);
    if (profile) setProfile({ ...profile, bio });
  }

  async function handleToggleBlock() {
    const method = blocked ? 'DELETE' : 'POST';
    await fetch('/api/block', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: profileUsername }),
    });
    setBlocked(!blocked);
  }

  function formatLastSeen(ts: number) {
    if (!ts) return 'Never';
    const diff = Date.now() - ts;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return new Date(ts).toLocaleDateString();
  }

  if (!profile) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
        <div className="spinner" />
      </div>
    );
  }

  const color = getAvatarColor(profile.username);

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <div style={{
        width: '100%',
        maxWidth: 400,
        background: 'var(--bg-surface)',
        border: '0.5px solid var(--border-faint)',
        borderRadius: 12,
        padding: 32,
      }}>
        {/* Back button */}
        <button
          onClick={() => router.back()}
          style={{
            background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer',
            fontSize: 13, marginBottom: 20, padding: 0, display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
          </svg>
          Back
        </button>

        {/* Avatar */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: color.bg, color: color.text,
            fontSize: 24, fontWeight: 600,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            {profile.username.slice(0, 2).toUpperCase()}
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {profile.username}
            {profile.status && profile.status !== 'offline' && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 12,
                background: profile.status === 'online' ? 'rgba(34,197,94,0.1)' : profile.status === 'away' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                color: profile.status === 'online' ? 'var(--online)' : profile.status === 'away' ? '#f59e0b' : '#ef4444',
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
                {profile.status}
              </span>
            )}
          </div>
          {profile.email && (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{profile.email}</div>
          )}
          {profile.lastSeen > 0 && (
            <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 4 }}>
              Last seen: {formatLastSeen(profile.lastSeen)}
            </div>
          )}
          {profile.createdAt > 0 && (
            <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 2 }}>
              Joined {new Date(profile.createdAt).toLocaleDateString()}
            </div>
          )}
        </div>

        {/* Bio */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, display: 'block', marginBottom: 6 }}>
            Bio
          </label>
          {editing ? (
            <div>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={200}
                rows={3}
                style={{
                  background: 'var(--input-bg)', border: '0.5px solid var(--input-border)',
                  borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-primary)',
                  outline: 'none', width: '100%', fontFamily: 'inherit', resize: 'none',
                }}
              />
              <div style={{ display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' }}>
                <button onClick={() => { setEditing(false); setBio(profile.bio); }} style={{
                  padding: '6px 14px', borderRadius: 6, fontSize: 12, cursor: 'pointer',
                  background: 'transparent', border: '0.5px solid var(--border-dim)', color: 'var(--text-muted)',
                }}>Cancel</button>
                <button onClick={handleSaveBio} disabled={saving} style={{
                  padding: '6px 14px', borderRadius: 6, fontSize: 12, cursor: 'pointer', fontWeight: 600,
                  background: 'var(--accent)', border: 'none', color: 'var(--accent-text)',
                }}>{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 13, color: profile.bio ? 'var(--text-secondary)' : 'var(--text-faint)', fontStyle: profile.bio ? 'normal' : 'italic' }}>
              {profile.bio || 'No bio set'}
              {isOwn && (
                <button onClick={() => setEditing(true)} style={{
                  marginLeft: 8, background: 'none', border: 'none', color: 'var(--accent)',
                  cursor: 'pointer', fontSize: 12,
                }}>Edit</button>
              )}
            </div>
          )}
        </div>

        {/* Block button (not for own profile) */}
        {!isOwn && (
          <button
            onClick={handleToggleBlock}
            style={{
              width: '100%', padding: '10px 0', borderRadius: 8,
              background: blocked ? 'var(--bg-elevated)' : 'var(--danger-bg)',
              color: blocked ? 'var(--text-secondary)' : 'var(--danger-text)',
              border: `0.5px solid ${blocked ? 'var(--border-dim)' : 'var(--danger-border)'}`,
              fontSize: 13, fontWeight: 500, cursor: 'pointer',
            }}
          >
            {blocked ? 'Unblock user' : 'Block user'}
          </button>
        )}
      </div>
    </div>
  );
}
