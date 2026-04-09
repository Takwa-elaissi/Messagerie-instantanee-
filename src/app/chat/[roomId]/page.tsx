'use client';

import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import Rail from '@/components/Rail';
import Sidebar from '@/components/Sidebar';
import MessageList from '@/components/MessageList';
import MessageInput from '@/components/MessageInput';
import TypingIndicator from '@/components/TypingIndicator';
import { SocketProvider, useSocket } from '@/hooks/useSocket';
import GroupSettingsModal from '@/components/GroupSettingsModal';
import { useNotifications } from '@/hooks/useNotifications';
import SearchModal from '@/components/SearchModal';
import SplitPanel from '@/components/SplitPanel';

const ROOM_INFO: Record<string, { desc: string }> = {
  general: { desc: 'General conversation' },
  random: { desc: 'Off-topic and fun' },
  tech: { desc: 'Tech discussion' },
};

function parseRoomDisplay(roomId: string, username: string, groupName?: string, memberCount?: number) {
  if (roomId.startsWith('dm:')) {
    const parts = roomId.replace('dm:', '').split(':');
    const otherUser = parts.find((p) => p !== username) || parts[0];
    return { name: otherUser, desc: 'Direct message', isDm: true, isGroup: false };
  }
  if (roomId.startsWith('group:')) {
    return {
      name: groupName || 'Group',
      desc: memberCount ? `${memberCount} members` : 'Group chat',
      isDm: false,
      isGroup: true,
    };
  }
  const info = ROOM_INFO[roomId];
  return { name: roomId, desc: info?.desc || '', isDm: false, isGroup: false };
}

function getActiveSection(roomId: string): 'chat' | 'friends' | 'groups' {
  if (roomId.startsWith('dm:')) return 'friends';
  if (roomId.startsWith('group:')) return 'groups';
  return 'chat';
}

function NotificationBridge({ username }: { username: string }) {
  const { messages } = useSocket();
  const { sendNotification } = useNotifications();
  const prevCountRef = useRef(0);

  useEffect(() => {
    if (messages.length > prevCountRef.current && prevCountRef.current > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg && lastMsg.sender !== username) {
        sendNotification(`${lastMsg.sender}`, lastMsg.text);
      }
    }
    prevCountRef.current = messages.length;
  }, [messages, username, sendNotification]);

  return null;
}

export default function ChatRoomPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const roomId = decodeURIComponent(params.roomId as string);
  const [groupInfo, setGroupInfo] = useState<{ name: string; members: string[] } | null>(null);
  const [activeSection, setActiveSection] = useState<'chat' | 'friends' | 'groups'>(getActiveSection(roomId));
  const [showGroupSettings, setShowGroupSettings] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showSplit, setShowSplit] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
  }, [status, router]);

  useEffect(() => {
    setActiveSection(getActiveSection(roomId));
  }, [roomId]);

  useEffect(() => {
    if (roomId.startsWith('group:')) {
      fetch('/api/groups/list')
        .then((r) => r.json())
        .then((data) => {
          const group = data.groups?.find((g: { id: string }) => g.id === roomId);
          if (group) setGroupInfo({ name: group.name, members: group.members });
        })
        .catch(() => {});
    } else {
      setGroupInfo(null);
    }
  }, [roomId]);

  if (status === 'loading' || !session) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
        <div className="spinner" />
      </div>
    );
  }

  const username = session.user?.name || 'Anonymous';
  const room = parseRoomDisplay(roomId, username, groupInfo?.name, groupInfo?.members?.length);

  return (
    <SocketProvider username={username}>
      <NotificationBridge username={username} />
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-base)' }}>
        <Rail activeSection={activeSection} onSectionChange={setActiveSection} username={username} />
        <Sidebar currentRoom={roomId} username={username} activeSection={activeSection} />

        {/* Main area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-base)' }}>
          {/* Header */}
          <div style={{
            padding: '14px 20px',
            borderBottom: '0.5px solid var(--border-faint)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}>
            {!room.isDm && !room.isGroup && (
              <span style={{ fontSize: 18, color: 'var(--accent)', fontWeight: 300 }}>#</span>
            )}
            {room.isDm && (
              <span style={{ fontSize: 16, color: 'var(--text-muted)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </span>
            )}
            {room.isGroup && (
              <span style={{ fontSize: 16, color: 'var(--accent)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1C4.76 14.04 4.39 14 4 14c-.99 0-1.93.21-2.78.58A2.01 2.01 0 000 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85A6.95 6.95 0 0020 14c-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z" />
                </svg>
              </span>
            )}
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{room.name}</div>
              {room.desc && (
                <div style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 1 }}>{room.desc}</div>
              )}
            </div>

            {/* Split screen button */}
            <button
              onClick={() => setShowSplit(!showSplit)}
              style={{
                marginLeft: 'auto', width: 32, height: 32, borderRadius: 8,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: showSplit ? 'var(--accent-glow)' : 'transparent',
                border: showSplit ? '1px solid var(--accent)' : 'none', cursor: 'pointer',
              }}
              onMouseEnter={(e) => { if (!showSplit) e.currentTarget.style.background = 'var(--bg-elevated)'; }}
              onMouseLeave={(e) => { if (!showSplit) e.currentTarget.style.background = 'transparent'; }}
              title="Split screen"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill={showSplit ? 'var(--accent)' : 'var(--text-muted)'}>
                <path d="M11 21H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h6v18zm2 0h6c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-6v18z" />
              </svg>
            </button>

            {/* Search button */}
            <button
              onClick={() => setShowSearch(true)}
              style={{
                width: 32, height: 32, borderRadius: 8,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-elevated)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              title="Search messages (Ctrl+F)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--text-muted)">
                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
            </button>

            {/* Right pill — member count for groups */}
            {groupInfo && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  background: 'var(--bg-elevated)',
                  border: '0.5px solid var(--border-dim)',
                  borderRadius: 20,
                  padding: '4px 10px',
                }}>
                  {groupInfo.members.length} members
                </div>
                <button
                  onClick={() => setShowGroupSettings(true)}
                  style={{
                    width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'transparent', border: 'none', cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-elevated)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                  title="Group settings"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--text-muted)">
                    <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          <MessageList roomId={roomId} username={username} />
          <TypingIndicator roomId={roomId} username={username} />
          <MessageInput roomId={roomId} />
        </div>

        {/* Split panel */}
        {showSplit && (
          <SplitPanel username={username} currentRoom={roomId} onClose={() => setShowSplit(false)} />
        )}
      </div>
      {showSearch && (
        <SearchModal onClose={() => setShowSearch(false)} username={username} />
      )}
      {showGroupSettings && roomId.startsWith('group:') && (
        <GroupSettingsModal
          groupId={roomId}
          username={username}
          onClose={() => setShowGroupSettings(false)}
        />
      )}
    </SocketProvider>
  );
}
