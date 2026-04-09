import { MAX_HISTORY } from './constants';

export interface ChatMessage {
  id: string;
  roomId: string;
  text: string;
  sender: string;
  timestamp: number;
}

const messages = new Map<string, ChatMessage[]>();

export function addMessage(msg: ChatMessage): void {
  const room = messages.get(msg.roomId) || [];
  room.push(msg);
  if (room.length > MAX_HISTORY) {
    room.shift();
  }
  messages.set(msg.roomId, room);
}

export function getMessages(roomId: string): ChatMessage[] {
  return messages.get(roomId) || [];
}
