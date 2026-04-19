'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { MessageCircle, Users, Shield, Zap, ArrowRight, Globe, Bell, Search } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  { icon: MessageCircle, title: 'Real-time Messaging', desc: 'Instant delivery with WebSocket. Edit, delete, react with emojis.' },
  { icon: Users, title: 'Groups & Channels', desc: 'Create groups, manage roles, admin controls, and shared channels.' },
  { icon: Shield, title: 'Secure & Private', desc: 'End-to-end encrypted connections. Block users, control your privacy.' },
  { icon: Zap, title: 'Lightning Fast', desc: 'Optimized with Redis for multi-instance sync. Zero lag experience.' },
  { icon: Globe, title: 'File Sharing', desc: 'Drag & drop images, documents. Preview links automatically.' },
  { icon: Bell, title: 'Smart Notifications', desc: 'Browser notifications, @mentions, offline message queue.' },
  { icon: Search, title: 'Advanced Search', desc: 'Search messages, filter by user, files, or mentions instantly.' },
  { icon: Users, title: 'Split Screen', desc: 'View two conversations side by side for multitasking.' },
];

export default function Home() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') router.replace('/chat/general');
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--bg-void)', minHeight: '100vh' }}>
      {/* Nav */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        padding: '16px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border-faint)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: 'var(--accent-gradient)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(59,130,246,0.3)',
          }}>
            <MessageCircle size={16} color="#fff" />
          </div>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>RelayChat</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => router.push('/login')} className="btn btn-ghost" style={{ fontSize: 13 }}>
            Sign in
          </button>
          <button onClick={() => router.push('/register')} className="btn btn-primary" style={{ fontSize: 13 }}>
            Get Started <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        padding: '140px 32px 80px',
        textAlign: 'center',
        maxWidth: 800,
        margin: '0 auto',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 16px', borderRadius: 20,
            background: 'var(--accent-glow)', border: '1px solid var(--border-accent)',
            fontSize: 12, fontWeight: 500, color: 'var(--accent)',
            marginBottom: 24,
          }}>
            <Zap size={12} /> Built for teams that move fast
          </div>

          <h1 style={{
            fontSize: 52, fontWeight: 800, lineHeight: 1.1,
            color: 'var(--text-primary)',
            letterSpacing: '-0.03em',
            marginBottom: 20,
          }}>
            Team chat that
            <br />
            <span style={{
              background: 'var(--accent-gradient)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              just works
            </span>
          </h1>

          <p style={{
            fontSize: 18, lineHeight: 1.6, color: 'var(--text-secondary)',
            maxWidth: 560, margin: '0 auto 36px',
          }}>
            Real-time messaging with file sharing, @mentions, reactions,
            and powerful search. Connect your team instantly.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button onClick={() => router.push('/register')} className="btn btn-primary" style={{
              padding: '12px 28px', fontSize: 15, fontWeight: 600,
              boxShadow: '0 4px 16px rgba(59,130,246,0.4)',
            }}>
              Start chatting free <ArrowRight size={16} />
            </button>
            <button onClick={() => router.push('/login')} className="btn btn-ghost" style={{
              padding: '12px 28px', fontSize: 15,
              border: '1px solid var(--border-dim)',
            }}>
              Sign in
            </button>
          </div>
        </motion.div>
      </section>

      {/* Features grid */}
      <section style={{ padding: '40px 32px 100px', maxWidth: 1000, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h2 style={{
            fontSize: 28, fontWeight: 700, textAlign: 'center', marginBottom: 12,
            color: 'var(--text-primary)',
          }}>
            Everything you need
          </h2>
          <p style={{
            textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 48,
            fontSize: 15,
          }}>
            Powerful features to keep your team connected and productive.
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
        }}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }}
              style={{
                padding: 24,
                borderRadius: 'var(--radius-lg)',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-faint)',
                transition: 'all 0.2s ease',
                cursor: 'default',
              }}
              whileHover={{
                y: -4,
                boxShadow: '0 8px 24px rgba(59,130,246,0.1)',
                borderColor: 'var(--border-accent)',
              }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: 'var(--accent-glow)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 14,
              }}>
                <f.icon size={20} color="var(--accent)" />
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                {f.title}
              </h3>
              <p style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--text-secondary)' }}>
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '24px 32px',
        borderTop: '1px solid var(--border-faint)',
        textAlign: 'center',
        fontSize: 12,
        color: 'var(--text-faint)',
      }}>
        RelayChat &copy; {new Date().getFullYear()} — Built with Next.js, Socket.IO & MongoDB
      </footer>
    </div>
  );
}
