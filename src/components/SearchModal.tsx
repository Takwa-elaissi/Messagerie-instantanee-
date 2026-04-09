'use client';

import { useState, useRef, useEffect } from 'react';
import { useSocket } from '@/hooks/useSocket';
import { getAvatarColor } from '@/lib/avatar';
import type { ChatMessage } from '@/types/chat';

interface SearchModalProps {
  onClose: () => void;
  username: string;
}

export default function SearchModal({ onClose, username }: SearchModalProps) {
  const { messages } = useSocket();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'mine' | 'files' | 'mentions'>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filteredMessages = messages.filter((msg) => {
    if (msg.deleted) return false;

    // Apply filter
    if (filter === 'mine' && msg.sender !== username) return false;
    if (filter === 'files' && (!msg.files || msg.files.length === 0)) return false;
    if (filter === 'mentions' && (!msg.mentions || !msg.mentions.includes(username))) return false;

    // Apply search query
    if (!query.trim()) return filter !== 'all'; // Show nothing for 'all' with no query
    const q = query.toLowerCase();
    return msg.text.toLowerCase().includes(q) || msg.sender.toLowerCase().includes(q);
  });

  function highlightText(text: string, q: string) {
    if (!q.trim()) return text;
    const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? <mark key={i}>{part}</mark> : part
    );
  }

  function formatTime(ts: number) {
    const d = new Date(ts);
    const today = new Date();
    const isToday = d.toDateString() === today.toDateString();
    if (isToday) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const filterBtns: { key: typeof filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'mine', label: 'My messages' },
    { key: 'files', label: 'Files' },
    { key: 'mentions', label: 'Mentions' },
  ];

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 80, background: 'var(--modal-overlay)' }} onClick={onClose}>
      <div style={{
        width: '100%', maxWidth: 520, maxHeight: '70vh',
        background: 'var(--bg-surface)', border: '1px solid var(--border-faint)',
        borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column',
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
      }} onClick={(e) => e.stopPropagation()}>
        {/* Search input */}
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--border-faint)' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'var(--input-bg)', border: '1px solid var(--input-border)',
            borderRadius: 10, padding: '10px 14px',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--text-muted)">
              <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search messages..."
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                color: 'var(--text-primary)', fontSize: 14, fontFamily: 'inherit',
              }}
            />
            <button onClick={onClose} style={{
              background: 'none', border: 'none', color: 'var(--text-faint)',
              cursor: 'pointer', fontSize: 12,
            }}>
              <kbd style={{
                background: 'var(--kbd-bg)', border: '0.5px solid var(--kbd-border)',
                borderRadius: 4, padding: '2px 6px', fontSize: 10, color: 'var(--kbd-text)',
              }}>ESC</kbd>
            </button>
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            {filterBtns.map((f) => (
              <button key={f.key} onClick={() => setFilter(f.key)} style={{
                padding: '4px 12px', borderRadius: 8, fontSize: 11, fontWeight: 500,
                cursor: 'pointer',
                background: filter === f.key ? 'var(--accent-glow)' : 'var(--bg-elevated)',
                color: filter === f.key ? 'var(--accent)' : 'var(--text-muted)',
                border: filter === f.key ? '1px solid var(--accent)' : '1px solid transparent',
                transition: 'all 0.12s',
              }}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
          {filteredMessages.length === 0 && (
            <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-faint)', fontSize: 13 }}>
              {query.trim() || filter !== 'all' ? 'No messages found' : 'Type to search messages'}
            </div>
          )}
          {filteredMessages.map((msg) => {
            const color = getAvatarColor(msg.sender);
            return (
              <div key={msg.id} style={{
                display: 'flex', gap: 10, padding: '10px 12px', borderRadius: 10,
                transition: 'background 0.1s', cursor: 'default',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  background: color.bg, color: color.text,
                  fontSize: 10, fontWeight: 600,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {msg.sender.slice(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{msg.sender}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-faint)' }}>{formatTime(msg.timestamp)}</span>
                  </div>
                  <div style={{
                    fontSize: 13, color: 'var(--text-primary)', marginTop: 2,
                    overflow: 'hidden', textOverflow: 'ellipsis',
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const,
                  }}>
                    {highlightText(msg.text, query)}
                  </div>
                  {msg.files && msg.files.length > 0 && (
                    <div style={{ fontSize: 11, color: 'var(--file-icon)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z" />
                      </svg>
                      {msg.files.map((f) => f.name).join(', ')}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
