'use client';

import { useState, useRef, useCallback, useEffect, type KeyboardEvent, type ChangeEvent, type DragEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/hooks/useSocket';
import { useTyping } from '@/hooks/useTyping';

interface MessageInputProps {
  roomId: string;
}

interface PendingFile {
  file: File;
  preview?: string;
}

export default function MessageInput({ roomId }: MessageInputProps) {
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [mentionUsers, setMentionUsers] = useState<string[]>([]);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [allUsers, setAllUsers] = useState<string[]>([]);
  const { sendMessage, onlineUsers } = useSocket();
  const { handleTyping, cancelTyping } = useTyping(roomId);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/users').then((r) => r.json()).then((d) => setAllUsers(d.users || [])).catch(() => {});
  }, []);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 120) + 'px';
    }
  }, []);

  function handleChange(e: ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setText(val);
    handleTyping();
    setTimeout(adjustHeight, 0);

    // Check for @mention
    const cursorPos = e.target.selectionStart || 0;
    const textBefore = val.slice(0, cursorPos);
    const mentionMatch = textBefore.match(/@(\w*)$/);
    if (mentionMatch) {
      const query = mentionMatch[1].toLowerCase();
      setMentionQuery(query);
      const filtered = allUsers.filter((u) => u.toLowerCase().startsWith(query));
      setMentionUsers(filtered.slice(0, 6));
      setMentionIndex(0);
    } else {
      setMentionQuery(null);
      setMentionUsers([]);
    }
  }

  function insertMention(user: string) {
    const el = textareaRef.current;
    if (!el) return;
    const cursorPos = el.selectionStart || 0;
    const textBefore = text.slice(0, cursorPos);
    const textAfter = text.slice(cursorPos);
    const mentionStart = textBefore.lastIndexOf('@');
    const newText = textBefore.slice(0, mentionStart) + `@${user} ` + textAfter;
    setText(newText);
    setMentionQuery(null);
    setMentionUsers([]);
    setTimeout(() => {
      const pos = mentionStart + user.length + 2;
      el.focus();
      el.setSelectionRange(pos, pos);
    }, 0);
  }

  async function handleSend() {
    const trimmed = text.trim();
    if (!trimmed && pendingFiles.length === 0) return;

    let uploadedFiles: { name: string; url: string; type: string; size: number }[] | undefined;

    // Upload files if any
    if (pendingFiles.length > 0) {
      setUploading(true);
      const formData = new FormData();
      for (const pf of pendingFiles) formData.append('files', pf.file);
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        if (res.ok) {
          const data = await res.json();
          uploadedFiles = data.files;
        }
      } catch { /* ignore */ }
      setUploading(false);
    }

    // Extract mentions
    const mentionRegex = /@(\w+)/g;
    const mentions: string[] = [];
    let m;
    while ((m = mentionRegex.exec(trimmed)) !== null) {
      if (allUsers.includes(m[1])) mentions.push(m[1]);
    }

    sendMessage(roomId, trimmed, uploadedFiles, mentions.length > 0 ? mentions : undefined);
    cancelTyping();
    setText('');
    setPendingFiles([]);
    setMentionQuery(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (mentionUsers.length > 0) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setMentionIndex((i) => Math.min(i + 1, mentionUsers.length - 1)); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setMentionIndex((i) => Math.max(i - 1, 0)); return; }
      if (e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); insertMention(mentionUsers[mentionIndex]); return; }
      if (e.key === 'Escape') { setMentionQuery(null); setMentionUsers([]); return; }
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // Drag & drop
  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    setDragging(true);
  }
  function handleDragLeave(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
  }
  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    addFiles(files);
  }
  function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
      e.target.value = '';
    }
  }
  function addFiles(files: File[]) {
    const newPending = files.map((file) => {
      const pf: PendingFile = { file };
      if (file.type.startsWith('image/')) {
        pf.preview = URL.createObjectURL(file);
      }
      return pf;
    });
    setPendingFiles((prev) => [...prev, ...newPending]);
  }
  function removeFile(idx: number) {
    setPendingFiles((prev) => {
      const copy = [...prev];
      if (copy[idx].preview) URL.revokeObjectURL(copy[idx].preview!);
      copy.splice(idx, 1);
      return copy;
    });
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return bytes + 'B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + 'KB';
    return (bytes / 1048576).toFixed(1) + 'MB';
  }

  const hasContent = text.trim().length > 0 || pendingFiles.length > 0;

  return (
    <div
      style={{ padding: '10px 16px 12px', borderTop: '1px solid var(--border-faint)' }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      {dragging && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 50,
          background: 'var(--accent-glow)', border: '2px dashed var(--accent)',
          borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 600, color: 'var(--accent)',
        }}>
          Drop files here
        </div>
      )}

      {/* Mention autocomplete */}
      <AnimatePresence>
        {mentionUsers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-faint)',
              borderRadius: 10,
              padding: 4,
              marginBottom: 6,
              boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
            }}
          >
            {mentionUsers.map((user, i) => {
              const isOnline = onlineUsers.includes(user);
              return (
                <button
                  key={user}
                  onClick={() => insertMention(user)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                    padding: '6px 10px', borderRadius: 8, fontSize: 13,
                    background: i === mentionIndex ? 'var(--accent-glow)' : 'transparent',
                    border: 'none', cursor: 'pointer', color: 'var(--text-primary)',
                    textAlign: 'left',
                  }}
                >
                  <div style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: isOnline ? 'var(--online)' : 'var(--offline)',
                  }} />
                  <span style={{ fontWeight: 500 }}>@{user}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pending files */}
      {pendingFiles.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
          {pendingFiles.map((pf, i) => (
            <div key={i} style={{
              position: 'relative', borderRadius: 8, overflow: 'hidden',
              border: '1px solid var(--border-dim)', background: 'var(--file-bg)',
            }}>
              {pf.preview ? (
                <img src={pf.preview} alt={pf.file.name} style={{ width: 64, height: 64, objectFit: 'cover', display: 'block' }} />
              ) : (
                <div style={{
                  width: 64, height: 64, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', padding: 4,
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--file-icon)">
                    <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z" />
                  </svg>
                  <span style={{ fontSize: 8, color: 'var(--text-muted)', textAlign: 'center', wordBreak: 'break-all', lineHeight: 1.1, marginTop: 2 }}>
                    {pf.file.name.slice(0, 12)}
                  </span>
                </div>
              )}
              <button onClick={() => removeFile(i)} style={{
                position: 'absolute', top: 2, right: 2, width: 16, height: 16,
                borderRadius: '50%', background: 'rgba(0,0,0,0.6)', color: '#fff',
                border: 'none', cursor: 'pointer', fontSize: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>&#x2715;</button>
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                background: 'rgba(0,0,0,0.5)', fontSize: 8, color: '#fff',
                textAlign: 'center', padding: '1px 0',
              }}>{formatSize(pf.file.size)}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{
        background: 'var(--input-bg)',
        border: `1px solid ${focused ? 'var(--input-focus)' : 'var(--input-border)'}`,
        borderRadius: 12,
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'flex-end',
        gap: 8,
        transition: 'border-color 0.15s',
        boxShadow: focused ? '0 0 0 3px var(--accent-glow)' : 'none',
      }}>
        {/* Attach button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{
            width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: 'none', cursor: 'pointer', flexShrink: 0,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          title="Attach file"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--text-muted)">
            <path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z" />
          </svg>
        </button>
        <input ref={fileInputRef} type="file" multiple hidden onChange={handleFileSelect} />

        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Type a message... (use @ to mention)"
          rows={1}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: 13,
            lineHeight: 1.5,
            resize: 'none',
            minHeight: 20,
            maxHeight: 120,
            fontFamily: 'inherit',
          }}
        />

        <AnimatePresence>
          {hasContent && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.12 }}
              onClick={handleSend}
              disabled={uploading}
              style={{
                width: 32,
                height: 32,
                background: 'var(--accent)',
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                cursor: 'pointer',
                border: 'none',
                transition: 'background 0.12s',
                opacity: uploading ? 0.6 : 1,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--accent)'; }}
            >
              {uploading ? (
                <div className="spinner" style={{ width: 14, height: 14, borderWidth: 1.5 }} />
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--accent-text)">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Hint row */}
      <div style={{
        fontSize: 10,
        color: 'var(--text-ghost)',
        marginTop: 6,
        display: 'flex',
        gap: 4,
        alignItems: 'center',
      }}>
        <kbd style={{
          background: 'var(--kbd-bg)', border: '0.5px solid var(--kbd-border)',
          borderRadius: 4, padding: '1px 5px', fontFamily: 'monospace', fontSize: 10, color: 'var(--kbd-text)',
        }}>Enter</kbd>
        <span>send</span>
        <span style={{ margin: '0 2px' }}>&middot;</span>
        <kbd style={{
          background: 'var(--kbd-bg)', border: '0.5px solid var(--kbd-border)',
          borderRadius: 4, padding: '1px 5px', fontFamily: 'monospace', fontSize: 10, color: 'var(--kbd-text)',
        }}>@</kbd>
        <span>mention</span>
        <span style={{ margin: '0 2px' }}>&middot;</span>
        <span>drag files to attach</span>
      </div>
    </div>
  );
}
