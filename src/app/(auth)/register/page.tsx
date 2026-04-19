'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MessageCircle, User, Mail, Lock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) setError(data.error || 'Registration failed');
    else router.push('/login');
  }

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-void)' }}>
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          width: '100%', maxWidth: 380,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-faint)',
          borderRadius: 'var(--radius-xl)',
          padding: 36,
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: 'var(--accent-gradient)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px',
            boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
          }}>
            <MessageCircle size={22} color="#fff" />
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>Create account</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Join RelayChat</div>
        </div>

        {error && (
          <div style={{
            background: 'var(--danger-bg)', border: '1px solid var(--danger-border)',
            borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 13, color: 'var(--danger-text)',
            marginBottom: 16,
          }}>{error}</div>
        )}

        <div className="label">Username</div>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <User size={16} color="var(--text-faint)" style={{ position: 'absolute', left: 12, top: 12 }} />
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required
            className="input" style={{ paddingLeft: 36 }} placeholder="johndoe" />
        </div>

        <div className="label">Email</div>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <Mail size={16} color="var(--text-faint)" style={{ position: 'absolute', left: 12, top: 12 }} />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
            className="input" style={{ paddingLeft: 36 }} placeholder="you@example.com" />
        </div>

        <div className="label">Password</div>
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <Lock size={16} color="var(--text-faint)" style={{ position: 'absolute', left: 12, top: 12 }} />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
            className="input" style={{ paddingLeft: 36 }} placeholder="••••••••" />
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary" style={{
          width: '100%', padding: '11px 0', fontSize: 14, fontWeight: 600,
          opacity: loading ? 0.6 : 1,
        }}>
          {loading ? 'Creating...' : <><span>Create account</span> <ArrowRight size={16} /></>}
        </button>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)', marginTop: 20 }}>
          Already have an account?{' '}
          <a href="/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}
            onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
            onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}>
            Sign in
          </a>
        </p>
      </motion.form>
    </div>
  );
}
