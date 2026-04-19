'use client';

import { useRouter } from 'next/navigation';
import { useSocket } from '@/hooks/useSocket';
import { useTheme } from '@/contexts/ThemeContext';
import { MessageCircle, Home, Search, Settings, Sun, Moon } from 'lucide-react';
import Tooltip from './Tooltip';

interface RailProps {
  username: string;
  onSearchOpen: () => void;
}

export default function Rail({ username, onSearchOpen }: RailProps) {
  const router = useRouter();
  const { connected, unreadCounts } = useSocket();
  const { theme, toggleTheme } = useTheme();

  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  const navBtn = (icon: React.ReactNode, onClick: () => void, tooltip: string, badge?: number) => (
    <Tooltip label={tooltip} side="right">
      <button
        onClick={onClick}
        style={{
          width: 42, height: 42, borderRadius: 14,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'transparent', border: '1px solid transparent',
          cursor: 'pointer', transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--bg-elevated)';
          e.currentTarget.style.transform = 'scale(1.06)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'transparent';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        {icon}
        {badge !== undefined && badge > 0 && (
          <span className="badge badge-pulse" style={{
            position: 'absolute', top: 2, right: 2, fontSize: 8, minWidth: 14, height: 14, padding: 0,
          }}>
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </button>
    </Tooltip>
  );

  return (
    <div style={{
      width: 'var(--rail-width)', flexShrink: 0,
      background: 'var(--bg-void)',
      borderRight: '1px solid var(--border-faint)',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '14px 0', gap: 4,
    }}>
      {/* Logo with unread badge */}
      <div style={{ position: 'relative', marginBottom: 14 }}>
        <Tooltip label="Accueil" side="right">
          <div style={{
            width: 42, height: 42, borderRadius: 14,
            background: 'var(--accent-gradient)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
            cursor: 'pointer',
            transition: 'transform 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
          onClick={() => router.push('/chat/general')}>
            <MessageCircle size={20} color="#fff" />
          </div>
        </Tooltip>
        {totalUnread > 0 && (
          <span className="badge badge-pulse" style={{
            position: 'absolute', top: -4, right: -4, fontSize: 9, minWidth: 16, height: 16,
          }}>
            {totalUnread > 99 ? '99+' : totalUnread}
          </span>
        )}
      </div>

      {navBtn(<Home size={20} color="var(--text-muted)" />, () => router.push('/chat/general'), 'Accueil')}
      {navBtn(<Search size={20} color="var(--text-muted)" />, onSearchOpen, 'Rechercher')}
      {navBtn(<Settings size={20} color="var(--text-muted)" />, () => router.push('/settings'), 'Parametres')}

      <div style={{ width: 28, height: 1, background: 'var(--border-faint)', margin: '8px 0' }} />

      {/* Theme toggle */}
      {navBtn(
        theme === 'light' ? <Moon size={18} color="var(--text-muted)" /> : <Sun size={18} color="var(--text-muted)" />,
        toggleTheme,
        theme === 'light' ? 'Mode sombre' : 'Mode clair'
      )}

      <div style={{ marginTop: 'auto' }} />

      {/* User avatar */}
      <Tooltip label="Mon profil" side="right">
        <div
          style={{ position: 'relative', cursor: 'pointer' }}
          onClick={() => router.push(`/profile/${username}`)}
        >
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'var(--accent-glow)', color: 'var(--accent)',
            fontSize: 12, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--accent)',
            transition: 'transform 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
          >
            {username.slice(0, 2).toUpperCase()}
          </div>
          {connected && <span className="online-dot" style={{
            position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, border: '2px solid var(--bg-void)',
          }} />}
        </div>
      </Tooltip>
    </div>
  );
}
