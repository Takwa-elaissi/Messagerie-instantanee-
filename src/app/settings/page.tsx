'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { getAvatarColor } from '@/lib/avatar';
import { ArrowLeft, User, Palette, Bell, Shield, Sun, Moon, Save, Check, Lock, Eye, EyeOff } from 'lucide-react';

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [bio, setBio] = useState('');
  const [userStatus, setUserStatus] = useState('online');
  const [saved, setSaved] = useState(false);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [notifsEnabled, setNotifsEnabled] = useState(true);
  const [tab, setTab] = useState<'profile' | 'appearance' | 'notifications' | 'security'>('profile');

  // Change password state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdError, setPwdError] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
  }, [status, router]);

  useEffect(() => {
    fetch('/api/profile').then((r) => r.json()).then((d) => setBio(d.bio || '')).catch(() => {});
    fetch('/api/block/list').then((r) => r.json()).then((d) => setBlocked(d.blocked || [])).catch(() => {});
    fetch('/api/preferences').then((r) => r.json()).then((d) => {
      setUserStatus(d.status || 'online');
      setNotifsEnabled(d.notificationsEnabled !== false);
    }).catch(() => {});
  }, []);

  async function handleSaveBio() {
    await fetch('/api/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bio }) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleStatusChange(s: string) {
    setUserStatus(s);
    await fetch('/api/user/status', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: s }) });
  }

  async function handleNotifsToggle() {
    const next = !notifsEnabled;
    setNotifsEnabled(next);
    await fetch('/api/preferences', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notificationsEnabled: next }) });
  }

  async function handleUnblock(username: string) {
    await fetch('/api/block', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username }) });
    setBlocked((prev) => prev.filter((u) => u !== username));
  }

  async function handleChangePassword() {
    setPwdMsg(''); setPwdError(false);
    if (newPwd.length < 6) { setPwdMsg('Password must be at least 6 characters'); setPwdError(true); return; }
    if (newPwd !== confirmPwd) { setPwdMsg('Passwords do not match'); setPwdError(true); return; }
    const res = await fetch('/api/auth/change-password', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: currentPwd, newPassword: newPwd }),
    });
    if (res.ok) {
      setPwdMsg('Password changed successfully');
      setCurrentPwd(''); setNewPwd(''); setConfirmPwd('');
    } else {
      const data = await res.json();
      setPwdMsg(data.error || 'Failed'); setPwdError(true);
    }
  }

  if (status === 'loading' || !session) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
        <div className="spinner" />
      </div>
    );
  }

  const username = session.user?.name || 'User';
  const color = getAvatarColor(username);

  const tabs = [
    { key: 'profile' as const, label: 'Profile', icon: User },
    { key: 'appearance' as const, label: 'Appearance', icon: Palette },
    { key: 'notifications' as const, label: 'Notifications', icon: Bell },
    { key: 'security' as const, label: 'Security', icon: Shield },
  ];

  const statusOpts = [
    { key: 'online', label: 'Online', color: 'var(--online)', emoji: '🟢' },
    { key: 'away', label: 'Away', color: '#f59e0b', emoji: '🟡' },
    { key: 'busy', label: 'Busy', color: '#ef4444', emoji: '🔴' },
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--bg-base)' }}>
      {/* Settings sidebar */}
      <div style={{
        width: 240, flexShrink: 0,
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-faint)',
        padding: '20px 12px',
        display: 'flex', flexDirection: 'column',
      }}>
        <button onClick={() => router.push('/chat/general')} className="btn btn-ghost" style={{
          justifyContent: 'flex-start', marginBottom: 20, fontSize: 13, padding: '8px 12px',
        }}>
          <ArrowLeft size={16} /> Back to chat
        </button>

        <div className="label" style={{ padding: '0 12px', marginBottom: 8 }}>Settings</div>

        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 'var(--radius)',
              fontSize: 13, fontWeight: 500, cursor: 'pointer',
              background: tab === t.key ? 'var(--accent-glow)' : 'transparent',
              color: tab === t.key ? 'var(--accent)' : 'var(--text-secondary)',
              border: tab === t.key ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
              transition: 'all 0.15s', width: '100%', textAlign: 'left',
            }}
          >
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '32px 48px', overflowY: 'auto', maxWidth: 640 }}>
        {tab === 'profile' && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24, color: 'var(--text-primary)' }}>Profile</h1>

            {/* User card */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, padding: 20, borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)', border: '1px solid var(--border-faint)' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: color.bg, color: color.text, fontSize: 22, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {username.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>{username}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{session.user?.email}</div>
              </div>
            </div>

            {/* Status */}
            <div className="label">Status</div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
              {statusOpts.map((s) => (
                <button key={s.key} onClick={() => handleStatusChange(s.key)} style={{
                  flex: 1, padding: '10px 12px', borderRadius: 'var(--radius)',
                  background: userStatus === s.key ? 'var(--accent-glow)' : 'var(--bg-elevated)',
                  border: userStatus === s.key ? '2px solid var(--accent)' : '1px solid var(--border-dim)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  transition: 'all 0.15s', fontSize: 13, fontWeight: 500,
                  color: userStatus === s.key ? 'var(--accent)' : 'var(--text-secondary)',
                }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
                  {s.label}
                </button>
              ))}
            </div>

            {/* Bio */}
            <div className="label">Bio</div>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={200} rows={3}
              className="input" style={{ marginBottom: 12, resize: 'none' }} placeholder="Tell others about yourself..." />
            <button onClick={handleSaveBio} className="btn btn-primary" style={{ gap: 6 }}>
              {saved ? <><Check size={14} /> Saved</> : <><Save size={14} /> Save bio</>}
            </button>
          </>
        )}

        {tab === 'appearance' && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24, color: 'var(--text-primary)' }}>Appearance</h1>
            <div style={{ padding: 20, borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)', border: '1px solid var(--border-faint)' }}>
              <div className="label">Theme</div>
              <div style={{ display: 'flex', gap: 12 }}>
                {[{ key: 'light', icon: Sun, label: 'Light' }, { key: 'dark', icon: Moon, label: 'Dark' }].map(({ key, icon: Icon, label }) => (
                  <button key={key} onClick={() => { if (theme !== key) toggleTheme(); }} style={{
                    flex: 1, padding: 16, borderRadius: 'var(--radius)',
                    background: theme === key ? 'var(--accent-glow)' : 'var(--bg-elevated)',
                    border: theme === key ? '2px solid var(--accent)' : '1px solid var(--border-dim)',
                    cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, transition: 'all 0.15s',
                  }}>
                    <Icon size={24} color={theme === key ? 'var(--accent)' : 'var(--text-muted)'} />
                    <span style={{ fontSize: 13, fontWeight: 500, color: theme === key ? 'var(--accent)' : 'var(--text-secondary)' }}>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'notifications' && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24, color: 'var(--text-primary)' }}>Notifications</h1>
            <div style={{ padding: 20, borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)', border: '1px solid var(--border-faint)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>Notifications</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Enable or disable all notifications</div>
                </div>
                <button onClick={handleNotifsToggle} style={{
                  width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
                  background: notifsEnabled ? 'var(--accent)' : 'var(--border-dim)',
                  position: 'relative', transition: 'background 0.2s',
                }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: '50%', background: '#fff',
                    position: 'absolute', top: 3, transition: 'left 0.2s',
                    left: notifsEnabled ? 23 : 3,
                  }} />
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>Browser Notifications</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Show desktop notifications for new messages</div>
                </div>
                <button onClick={() => Notification.requestPermission()} className="btn btn-ghost" style={{ fontSize: 12, border: '1px solid var(--border-dim)' }}>
                  {typeof Notification !== 'undefined' && Notification.permission === 'granted' ? 'Enabled' : 'Enable'}
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>@Mention Alerts</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Get alerted when someone mentions you</div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--success)', fontWeight: 500 }}>Always on</div>
              </div>
            </div>
          </>
        )}

        {tab === 'security' && (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24, color: 'var(--text-primary)' }}>Security & Privacy</h1>

            {/* Change password */}
            <div style={{ padding: 20, borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)', border: '1px solid var(--border-faint)', marginBottom: 16 }}>
              <div className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Lock size={12} /> Change Password
              </div>

              {pwdMsg && (
                <div style={{
                  padding: '8px 12px', borderRadius: 8, fontSize: 12, marginBottom: 12,
                  background: pwdError ? 'var(--danger-bg)' : 'rgba(34,197,94,0.1)',
                  color: pwdError ? 'var(--danger-text)' : 'var(--success)',
                  border: `1px solid ${pwdError ? 'var(--danger-border)' : 'rgba(34,197,94,0.2)'}`,
                }}>{pwdMsg}</div>
              )}

              <div style={{ position: 'relative', marginBottom: 12 }}>
                <input type={showPwd ? 'text' : 'password'} value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)}
                  className="input" placeholder="Current password" style={{ paddingRight: 40 }} />
                <button onClick={() => setShowPwd(!showPwd)} style={{ position: 'absolute', right: 10, top: 10, background: 'none', border: 'none', cursor: 'pointer' }}>
                  {showPwd ? <EyeOff size={16} color="var(--text-faint)" /> : <Eye size={16} color="var(--text-faint)" />}
                </button>
              </div>
              <input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)}
                className="input" placeholder="New password" style={{ marginBottom: 12 }} />
              <input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)}
                className="input" placeholder="Confirm new password" style={{ marginBottom: 12 }} />
              <button onClick={handleChangePassword} className="btn btn-primary" style={{ gap: 6 }}>
                <Lock size={14} /> Change Password
              </button>
            </div>

            {/* Blocked users */}
            <div style={{ padding: 20, borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)', border: '1px solid var(--border-faint)', marginBottom: 16 }}>
              <div className="label">Blocked Users</div>
              {blocked.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No blocked users</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {blocked.map((user) => {
                    const c = getAvatarColor(user);
                    return (
                      <div key={user} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 'var(--radius)', background: 'var(--bg-elevated)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 28, height: 28, borderRadius: '50%', background: c.bg, color: c.text, fontSize: 10, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {user.slice(0, 2).toUpperCase()}
                          </div>
                          <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{user}</span>
                        </div>
                        <button onClick={() => handleUnblock(user)} className="btn btn-ghost" style={{ fontSize: 11, padding: '4px 10px' }}>Unblock</button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Privacy info */}
            <div style={{ padding: 20, borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)', border: '1px solid var(--border-faint)' }}>
              <div className="label">Privacy</div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>Rate limiting: max 10 messages per 5 seconds.</p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Messages are sanitized to prevent injection attacks.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
