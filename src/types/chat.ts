export interface FileAttachment {
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface LinkPreview {
  url: string;
  title?: string;
  description?: string;
  image?: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  text: string;
  sender: string;
  timestamp: number;
  editedAt?: number;
  deleted?: boolean;
  reactions?: Record<string, string[]>;
  files?: FileAttachment[];
  linkPreview?: LinkPreview;
  mentions?: string[];
  status?: 'sent' | 'delivered' | 'seen';
}

export interface UserPreferences {
  username: string;
  status: 'online' | 'away' | 'busy';
  pinnedChats: string[];
  mutedChats: string[];
  notificationsEnabled: boolean;
}

export interface RecentChat {
  roomId: string;
  name: string;
  type: 'channel' | 'dm' | 'group';
  lastMessage?: { text: string; sender: string; timestamp: number };
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  isOnline?: boolean;
  userStatus?: string;
}
