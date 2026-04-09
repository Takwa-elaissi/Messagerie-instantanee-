export interface FileAttachment {
  name: string;
  url: string;
  type: string; // mime type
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
  reactions?: Record<string, string[]>; // emoji -> [usernames]
  files?: FileAttachment[];
  linkPreview?: LinkPreview;
  mentions?: string[]; // mentioned usernames
}
