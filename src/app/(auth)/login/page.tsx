'use client';

import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);
    if (res?.error) setError('Invalid email or password');
    else router.push('/chat/general');
  }

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          maxWidth: 360,
          background: 'var(--bg-surface)',
          border: '0.5px solid var(--border-faint)',
          borderRadius: 12,
          padding: 32,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #4f7cff, #6b90ff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--accent-text)">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z" />
              <path d="M7 9h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z" />
            </svg>
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>Welcome back</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Sign in to RelayChat</div>
        </div>

        {error && (
          <div style={{
            background: 'var(--danger-bg)', border: '0.5px solid var(--danger-border)',
            borderRadius: 8, padding: '9px 12px', fontSize: 12, color: 'var(--danger-text)',
            marginBottom: 16,
          }}>
            {error}
          </div>
        )}

        <label style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, display: 'block', marginBottom: 6 }}>
          Email
        </label>
        <input
          type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
          style={{
            background: 'var(--input-bg)', border: '0.5px solid var(--input-border)',
            borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-primary)',
            outline: 'none', width: '100%', fontFamily: 'inherit', transition: 'border-color 0.12s',
            marginBottom: 14,
          }}
          onFocus={(e) => { e.target.style.borderColor = 'var(--input-focus)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--input-border)'; }}
        />

        <label style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-faint)', letterSpacing: '0.08em', textTransform: 'uppercase' as const, display: 'block', marginBottom: 6 }}>
          Password
        </label>
        <input
          type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
          style={{
            background: 'var(--input-bg)', border: '0.5px solid var(--input-border)',
            borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-primary)',
            outline: 'none', width: '100%', fontFamily: 'inherit', transition: 'border-color 0.12s',
            marginBottom: 20,
          }}
          onFocus={(e) => { e.target.style.borderColor = 'var(--input-focus)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--input-border)'; }}
        />

        <button
          type="submit" disabled={loading}
          style={{
            width: '100%', padding: '10px 0', borderRadius: 8,
            background: 'var(--accent)', color: 'var(--accent-text)', border: 'none',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
            opacity: loading ? 0.6 : 1, transition: 'background 0.12s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--accent)'; }}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-faint)', marginTop: 16 }}>
          No account?{' '}
          <a href="/register" style={{ color: 'var(--accent)', textDecoration: 'none' }}
            onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
            onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
          >
            Create one
          </a>
        </p>
      </form>
    </div>
  );
}
