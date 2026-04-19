'use client';

import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { MessageCircle, Mail, Lock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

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
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>Welcome back</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Sign in to RelayChat</div>
        </div>

        {error && (
          <div style={{
            background: 'var(--danger-bg)', border: '1px solid var(--danger-border)',
            borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 13, color: 'var(--danger-text)',
            marginBottom: 16,
          }}>{error}</div>
        )}

        <div className="label">Email</div>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <Mail size={16} color="var(--text-faint)" style={{ position: 'absolute', left: 12, top: 12 }} />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
            className="input" style={{ paddingLeft: 36 }} placeholder="you@example.com" />
        </div>

        <div className="label">Password</div>
        <div style={{ position: 'relative', marginBottom: 24 }}>
          <Lock size={16} color="var(--text-faint)" style={{ position: 'absolute', left: 12, top: 12 }} />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
            className="input" style={{ paddingLeft: 36 }} placeholder="••••••••" />
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary" style={{
          width: '100%', padding: '11px 0', fontSize: 14, fontWeight: 600,
          opacity: loading ? 0.6 : 1,
        }}>
          {loading ? 'Signing in...' : <><span>Sign in</span> <ArrowRight size={16} /></>}
        </button>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)', marginTop: 20 }}>
          No account?{' '}
          <a href="/register" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}
            onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
            onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}>
            Create one
          </a>
        </p>
      </motion.form>
    </div>
  );
}
