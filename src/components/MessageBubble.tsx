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
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const subParts = part.split(urlRegex);
    return subParts.map((sub, j) => {
      if (sub.match(urlRegex)) {
        return <a key={`${i}-${j}`} href={sub} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline', opacity: 0.9 }}>{sub}</a>;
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

  // Show deleted messages as a subtle indicator
  if (message.deleted) {
    return (
      <div style={{
        display: 'flex', justifyContent: isOwn ? 'flex-end' : 'flex-start',
        padding: '2px 20px', marginBottom: 4,
      }}>
        <span style={{
          fontSize: 12, color: 'var(--text-faint)', fontStyle: 'italic',
          display: 'flex', alignItems: 'center', gap: 4,
          opacity: 0.6,
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" opacity={0.5}>
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
          </svg>
          This message was deleted
        </span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      className="group"
      style={{
        display: 'flex',
        gap: 8,
        flexDirection: isOwn ? 'row-reverse' : 'row',
        marginBottom: showAvatar ? 12 : 2,
        marginTop: showAvatar ? 4 : 0,
        position: 'relative',
        padding: '0 12px',
      }}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setShowEmojiPicker(false); }}
    >
      {/* Avatar — only for others, not own messages (WhatsApp style) */}
      {!isOwn && showAvatar ? (
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: color.bg, color: color.text,
          fontSize: 10, fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, marginTop: 2,
        }}>
          {message.sender.slice(0, 2).toUpperCase()}
        </div>
      ) : !isOwn ? (
        <div style={{ width: 30, flexShrink: 0 }} />
      ) : null}

      {/* Content */}
      <div style={{
        display: 'flex', flexDirection: 'column', gap: 2,
        maxWidth: '75%', alignItems: isOwn ? 'flex-end' : 'flex-start',
        position: 'relative',
      }}>
        {/* Sender name — only for others in group chats */}
        {!isOwn && showAvatar && (
          <span style={{ fontSize: 11, fontWeight: 600, color: color.text, marginLeft: 8, marginBottom: 1 }}>
            {message.sender}
          </span>
        )}

        {/* Bubble */}
        {editing ? (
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
            <div style={{ display: 'flex', gap: 6, marginTop: 4, justifyContent: 'flex-end' }}>
              <button onClick={() => { setEditText(message.text); setEditing(false); }} style={{
                fontSize: 11, padding: '3px 10px', borderRadius: 6, cursor: 'pointer',
                background: 'transparent', border: '1px solid var(--border-dim)', color: 'var(--text-muted)',
              }}>Cancel</button>
              <button onClick={handleSaveEdit} style={{
                fontSize: 11, padding: '3px 10px', borderRadius: 6, cursor: 'pointer',
                background: 'var(--accent)', border: 'none', color: 'var(--accent-text)', fontWeight: 600,
              }}>Save</button>
            </div>
          </div>
        ) : (
          <div style={{
            background: isOwn ? 'var(--msg-own-bg)' : 'var(--msg-other-bg)',
            borderRadius: showAvatar
              ? (isOwn ? '18px 4px 18px 18px' : '4px 18px 18px 18px')
              : '18px',
            padding: '8px 12px 6px',
            fontSize: 13.5, lineHeight: 1.55,
            color: isOwn ? 'var(--msg-own-text)' : 'var(--msg-other-text)',
            position: 'relative',
            minWidth: 60,
            boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
          }}>
            {/* Text */}
            {message.text && (
              <div style={{ marginBottom: 2 }}>
                {renderTextWithMentions(message.text)}
              </div>
            )}

            {/* File attachments inside bubble */}
            {hasFiles && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: message.text ? 6 : 0, marginBottom: 4 }}>
                {message.files!.map((file, i) => {
                  const isImage = file.type.startsWith('image/');
                  if (isImage) {
                    return (
                      <a key={i} href={file.url} target="_blank" rel="noopener noreferrer">
                        <img src={file.url} alt={file.name} style={{
                          maxWidth: 260, maxHeight: 180, borderRadius: 8, display: 'block',
                        }} />
                      </a>
                    );
                  }
                  return (
                    <a key={i} href={file.url} target="_blank" rel="noopener noreferrer" style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '6px 10px', borderRadius: 8,
                      background: 'rgba(0,0,0,0.06)', textDecoration: 'none',
                    }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={isOwn ? 'var(--msg-own-text)' : 'var(--file-icon)'} opacity={0.7}>
                        <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z" />
                      </svg>
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{ fontSize: 12, fontWeight: 500, color: 'inherit', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</div>
                        <div style={{ fontSize: 10, opacity: 0.7 }}>{formatFileSize(file.size)}</div>
                      </div>
                    </a>
                  );
                })}
              </div>
            )}

            {/* Link preview */}
            {message.linkPreview && !hasFiles && (
              <a href={message.linkPreview.url} target="_blank" rel="noopener noreferrer" style={{
                display: 'block', padding: '6px 10px', borderRadius: 8,
                background: 'rgba(0,0,0,0.06)', textDecoration: 'none',
                marginTop: 6, borderLeft: '3px solid var(--accent)',
                color: 'inherit',
              }}>
                <div style={{ fontSize: 11, opacity: 0.8, wordBreak: 'break-all' }}>
                  {message.linkPreview.url.slice(0, 50)}{message.linkPreview.url.length > 50 ? '...' : ''}
                </div>
              </a>
            )}

            {/* Time + edited indicator (WhatsApp style — inside bubble, bottom-right) */}
            <div style={{
              display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4,
              marginTop: 2,
            }}>
              {message.editedAt && (
                <span style={{ fontSize: 10, opacity: 0.5, fontStyle: 'italic' }}>edited</span>
              )}
              <span style={{ fontSize: 10, opacity: 0.5, fontFamily: "'Geist Mono', monospace" }}>
                {time}
              </span>
              {/* Read receipt status */}
              {isOwn && message.status === 'sent' && (
                <svg width="12" height="10" viewBox="0 0 16 11" style={{ opacity: 0.4 }}>
                  <path d="M11.07 1L5.36 6.71L3.29 4.64L2 5.93L5.36 9.29L12.36 2.29L11.07 1Z" fill="currentColor"/>
                </svg>
              )}
              {isOwn && message.status === 'delivered' && (
                <svg width="14" height="10" viewBox="0 0 16 11" style={{ opacity: 0.4 }}>
                  <path d="M11.07 1L5.36 6.71L3.29 4.64L2 5.93L5.36 9.29L12.36 2.29L11.07 1Z" fill="currentColor"/>
                  <path d="M14.07 1L8.36 6.71L7.65 6L6.36 7.29L8.36 9.29L15.36 2.29L14.07 1Z" fill="currentColor"/>
                </svg>
              )}
              {isOwn && message.status === 'seen' && (
                <svg width="14" height="10" viewBox="0 0 16 11" style={{ color: 'var(--accent)' }}>
                  <path d="M11.07 1L5.36 6.71L3.29 4.64L2 5.93L5.36 9.29L12.36 2.29L11.07 1Z" fill="currentColor"/>
                  <path d="M14.07 1L8.36 6.71L7.65 6L6.36 7.29L8.36 9.29L15.36 2.29L14.07 1Z" fill="currentColor"/>
                </svg>
              )}
              {isOwn && !message.status && (
                <svg width="14" height="10" viewBox="0 0 16 11" style={{ opacity: 0.4 }}>
                  <path d="M11.07 1L5.36 6.71L3.29 4.64L2 5.93L5.36 9.29L12.36 2.29L11.07 1Z" fill="currentColor"/>
                  <path d="M14.07 1L8.36 6.71L7.65 6L6.36 7.29L8.36 9.29L15.36 2.29L14.07 1Z" fill="currentColor"/>
                </svg>
              )}
            </div>
          </div>
        )}

        {/* Reactions */}
        {reactionEntries.length > 0 && (
          <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', marginTop: 2, padding: '0 4px' }}>
            {reactionEntries.map(([emoji, users]) => {
              const hasReacted = users.includes(username);
              return (
                <button key={emoji} onClick={() => onReact(message.id, emoji)} style={{
                  display: 'flex', alignItems: 'center', gap: 3,
                  padding: '1px 6px', borderRadius: 10, fontSize: 11, cursor: 'pointer',
                  background: hasReacted ? 'var(--accent-glow)' : 'var(--bg-elevated)',
                  border: hasReacted ? '1px solid var(--accent)' : '1px solid var(--border-dim)',
                  color: 'var(--text-secondary)', transition: 'all 0.1s',
                }}>
                  <span style={{ fontSize: 13 }}>{emoji}</span>
                  <span style={{ fontSize: 10, fontWeight: 600 }}>{users.length}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Action bar on hover */}
        {showActions && !editing && (
          <div style={{
            position: 'absolute', top: -6,
            ...(isOwn ? { left: -4 } : { right: -4 }),
            display: 'flex', gap: 1,
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-faint)',
            borderRadius: 8, padding: 2,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            zIndex: 10,
          }}>
            <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} style={{
              width: 26, height: 24, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 13,
            }} onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
               onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }} title="React">
              😊
            </button>
            {isOwn && (
              <button onClick={() => { setEditing(true); setEditText(message.text); setShowActions(false); }} style={{
                width: 26, height: 24, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer',
              }} onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }} title="Edit">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--text-muted)">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 000-1.41l-2.34-2.34a.996.996 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                </svg>
              </button>
            )}
            {isOwn && (
              <button onClick={() => onDelete(message.id)} style={{
                width: 26, height: 24, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer',
              }} onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }} title="Delete">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--danger)">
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
