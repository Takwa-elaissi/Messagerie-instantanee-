'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { getAvatarColor } from '@/lib/avatar';
import type { ChatMessage } from '@/types/chat';
import EmojiPicker from './EmojiPicker';

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  showAvatar: boolean;
  username: string;
  onEdit: (messageId: string, newText: string) => void;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
}

function renderTextWithMentions(text: string) {
  const parts = text.split(/(@\w+)/g);
  return parts.map((part, i) => {
    if (part.startsWith('@')) {
      return <span key={i} className="mention">{part}</span>;
    }
    // Auto-link URLs
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const subParts = part.split(urlRegex);
    return subParts.map((sub, j) => {
      if (sub.match(urlRegex)) {
        return <a key={`${i}-${j}`} href={sub} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>{sub}</a>;
      }
      return sub;
    });
  });
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return bytes + 'B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + 'KB';
  return (bytes / 1048576).toFixed(1) + 'MB';
}

export default function MessageBubble({ message, isOwn, showAvatar, username, onEdit, onDelete, onReact }: MessageBubbleProps) {
  const [showActions, setShowActions] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(message.text);

  const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const color = getAvatarColor(message.sender);

  function handleSaveEdit() {
    const trimmed = editText.trim();
    if (trimmed && trimmed !== message.text) {
      onEdit(message.id, trimmed);
    }
    setEditing(false);
  }

  const reactions = message.reactions || {};
  const reactionEntries = Object.entries(reactions).filter(([, users]) => users.length > 0);
  const hasFiles = message.files && message.files.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="group"
      style={{
        display: 'flex',
        gap: 12,
        flexDirection: isOwn ? 'row-reverse' : 'row',
        marginBottom: showAvatar ? 16 : 0,
        marginTop: showAvatar ? 0 : 2,
        position: 'relative',
      }}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setShowEmojiPicker(false); }}
    >
      {/* Avatar or spacer */}
      {showAvatar ? (
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: color.bg, color: color.text,
          fontSize: 11, fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, marginTop: 2,
        }}>
          {message.sender.slice(0, 2).toUpperCase()}
        </div>
      ) : (
        <div style={{ width: 34, flexShrink: 0 }} />
      )}

      {/* Content */}
      <div style={{
        display: 'flex', flexDirection: 'column', gap: 4,
        maxWidth: '70%', alignItems: isOwn ? 'flex-end' : 'flex-start',
        position: 'relative',
      }}>
        {/* Meta row */}
        {showAvatar && (
          <div style={{
            display: 'flex', alignItems: 'baseline', gap: 8,
            flexDirection: isOwn ? 'row-reverse' : 'row',
          }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: isOwn ? 'var(--accent)' : 'var(--text-secondary)' }}>
              {message.sender}
            </span>
            <span className="group-hover:!opacity-100" style={{
              fontSize: 10, color: 'var(--text-ghost)', fontFamily: "'Geist Mono', monospace",
              opacity: 0, transition: 'opacity 0.15s',
            }}>
              {time}
              {message.editedAt && ' (edited)'}
            </span>
          </div>
        )}

        {/* Bubble */}
        {message.deleted ? (
          <div style={{
            background: 'var(--bg-elevated)', borderRadius: 12,
            padding: '9px 14px', fontSize: 13, lineHeight: 1.5,
            color: 'var(--text-faint)', fontStyle: 'italic',
          }}>
            Message deleted
          </div>
        ) : editing ? (
          <div style={{
            background: 'var(--input-bg)', border: '1px solid var(--input-focus)',
            borderRadius: 12, padding: '8px 12px', width: '100%', minWidth: 200,
          }}>
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSaveEdit(); }
                if (e.key === 'Escape') { setEditText(message.text); setEditing(false); }
              }}
              autoFocus
              style={{
                width: '100%', background: 'transparent', border: 'none', outline: 'none',
                color: 'var(--text-primary)', fontSize: 13, lineHeight: 1.5,
                resize: 'none', fontFamily: 'inherit',
              }}
              rows={1}
            />
            <div style={{ display: 'flex', gap: 6, marginTop: 6, justifyContent: 'flex-end' }}>
              <button onClick={() => { setEditText(message.text); setEditing(false); }} style={{
                fontSize: 11, padding: '4px 12px', borderRadius: 6, cursor: 'pointer',
                background: 'transparent', border: '1px solid var(--border-dim)', color: 'var(--text-muted)',
              }}>Cancel</button>
              <button onClick={handleSaveEdit} style={{
                fontSize: 11, padding: '4px 12px', borderRadius: 6, cursor: 'pointer',
                background: 'var(--accent)', border: 'none', color: 'var(--accent-text)', fontWeight: 600,
              }}>Save</button>
            </div>
          </div>
        ) : (
          <>
            {/* Text bubble */}
            {message.text && (
              <div style={{
                background: isOwn ? 'var(--msg-own-bg)' : 'var(--msg-other-bg)',
                border: isOwn ? '1px solid var(--msg-own-border)' : 'none',
                borderRadius: showAvatar
                  ? (isOwn ? '16px 4px 16px 16px' : '4px 16px 16px 16px')
                  : '16px',
                padding: '10px 14px',
                fontSize: 13, lineHeight: 1.6,
                color: isOwn ? 'var(--msg-own-text)' : 'var(--msg-other-text)',
              }}>
                {renderTextWithMentions(message.text)}
              </div>
            )}

            {/* File attachments */}
            {hasFiles && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: message.text ? 6 : 0 }}>
                {message.files!.map((file, i) => {
                  const isImage = file.type.startsWith('image/');
                  if (isImage) {
                    return (
                      <a key={i} href={file.url} target="_blank" rel="noopener noreferrer">
                        <img src={file.url} alt={file.name} style={{
                          maxWidth: 280, maxHeight: 200, borderRadius: 12,
                          border: '1px solid var(--border-dim)', display: 'block',
                        }} />
                      </a>
                    );
                  }
                  return (
                    <a key={i} href={file.url} target="_blank" rel="noopener noreferrer" style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 14px', borderRadius: 10,
                      background: 'var(--file-bg)', border: '1px solid var(--file-border)',
                      textDecoration: 'none', maxWidth: 280,
                    }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--file-icon)">
                        <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z" />
                      </svg>
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {file.name}
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{formatFileSize(file.size)}</div>
                      </div>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text-faint)">
                        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
                      </svg>
                    </a>
                  );
                })}
              </div>
            )}

            {/* Link preview */}
            {message.linkPreview && !hasFiles && (
              <a href={message.linkPreview.url} target="_blank" rel="noopener noreferrer" style={{
                display: 'block', padding: '10px 14px', borderRadius: 10,
                background: 'var(--bg-elevated)', border: '1px solid var(--border-dim)',
                textDecoration: 'none', marginTop: 6, maxWidth: 320,
                borderLeft: '3px solid var(--accent)',
              }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                  {message.linkPreview.title || 'Link'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--accent)', wordBreak: 'break-all' }}>
                  {message.linkPreview.url.slice(0, 60)}{message.linkPreview.url.length > 60 ? '...' : ''}
                </div>
              </a>
            )}
          </>
        )}

        {/* Reactions */}
        {reactionEntries.length > 0 && !message.deleted && (
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
            {reactionEntries.map(([emoji, users]) => {
              const hasReacted = users.includes(username);
              return (
                <button key={emoji} onClick={() => onReact(message.id, emoji)} style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  padding: '2px 8px', borderRadius: 12, fontSize: 12, cursor: 'pointer',
                  background: hasReacted ? 'var(--accent-glow)' : 'var(--bg-elevated)',
                  border: hasReacted ? '1px solid var(--accent)' : '1px solid var(--border-dim)',
                  color: 'var(--text-secondary)', transition: 'all 0.1s',
                }}>
                  <span>{emoji}</span>
                  <span style={{ fontSize: 10, fontWeight: 600 }}>{users.length}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Hover timestamp for continuation */}
        {!showAvatar && !message.deleted && (
          <span className="group-hover:!opacity-100" style={{
            fontSize: 10, color: 'var(--text-ghost)', fontFamily: "'Geist Mono', monospace",
            opacity: 0, transition: 'opacity 0.15s',
          }}>
            {time}{message.editedAt && ' (edited)'}
          </span>
        )}

        {/* Action bar */}
        {showActions && !message.deleted && !editing && (
          <div style={{
            position: 'absolute', top: -10,
            ...(isOwn ? { left: 0 } : { right: 0 }),
            display: 'flex', gap: 1,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-faint)',
            borderRadius: 10, padding: 3,
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
            zIndex: 10,
          }}>
            <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} style={{
              width: 30, height: 28, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 14,
            }} onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
               onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }} title="React">
              😊
            </button>
            {isOwn && (
              <button onClick={() => { setEditing(true); setEditText(message.text); setShowActions(false); }} style={{
                width: 30, height: 28, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer',
              }} onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }} title="Edit">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text-muted)">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 000-1.41l-2.34-2.34a.996.996 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                </svg>
              </button>
            )}
            {isOwn && (
              <button onClick={() => onDelete(message.id)} style={{
                width: 30, height: 28, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer',
              }} onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }} title="Delete">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--danger)">
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                </svg>
              </button>
            )}
            {showEmojiPicker && (
              <EmojiPicker onSelect={(emoji) => onReact(message.id, emoji)} onClose={() => setShowEmojiPicker(false)} />
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
