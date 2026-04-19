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
import { Hash, User, Users, Search, PanelLeftClose, Settings } from 'lucide-react';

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

function NotificationBridge({ username }: { username: string }) {
  const { messages, unreadCounts } = useSocket();
  const { sendNotification } = useNotifications();
  const prevCountRef = useRef(0);

  // Update document title with unread count
  useEffect(() => {
    const total = Object.values(unreadCounts).reduce((a, b) => a + b, 0);
    document.title = total > 0 ? `(${total}) RelayChat` : 'RelayChat';
  }, [unreadCounts]);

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
  const [showGroupSettings, setShowGroupSettings] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showSplit, setShowSplit] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
  }, [status, router]);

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
        <Rail username={username} onSearchOpen={() => setShowSearch(true)} />
        <Sidebar currentRoom={roomId} username={username} />

        {/* Main area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-base)' }}>
          {/* Header */}
          <div className="glass" style={{
            padding: '12px 20px',
            borderBottom: '1px solid var(--border-faint)',
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'var(--accent-glow)',
          }}>
            {!room.isDm && !room.isGroup && <Hash size={18} color="var(--accent)" />}
            {room.isDm && <User size={18} color="var(--text-muted)" />}
            {room.isGroup && <Users size={18} color="var(--accent)" />}
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{room.name}</div>
              {room.desc && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{room.desc}</div>}
            </div>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
              <button onClick={() => setShowSplit(!showSplit)} className="btn btn-ghost" style={{ width: 32, height: 32, padding: 0, borderRadius: 8, background: showSplit ? 'var(--accent-glow)' : 'transparent', border: showSplit ? '1px solid rgba(59,130,246,0.2)' : 'none' }} title="Split screen">
                <PanelLeftClose size={16} color={showSplit ? 'var(--accent)' : 'var(--text-muted)'} />
              </button>
              <button onClick={() => setShowSearch(true)} className="btn btn-ghost" style={{ width: 32, height: 32, padding: 0, borderRadius: 8 }} title="Search">
                <Search size={16} color="var(--text-muted)" />
              </button>
              {groupInfo && (
                <>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-elevated)', borderRadius: 20, padding: '4px 10px', display: 'flex', alignItems: 'center' }}>
                    {groupInfo.members.length} members
                  </div>
                  <button onClick={() => setShowGroupSettings(true)} className="btn btn-ghost" style={{ width: 32, height: 32, padding: 0, borderRadius: 8 }} title="Group settings">
                    <Settings size={16} color="var(--text-muted)" />
                  </button>
                </>
              )}
            </div>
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
