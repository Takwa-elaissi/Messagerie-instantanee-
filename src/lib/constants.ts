export const SOCKET_EVENTS = {
  MESSAGE_SEND: 'message:send',
  MESSAGE_RECEIVE: 'message:receive',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  TYPING_UPDATE: 'typing:update',
  PRESENCE_UPDATE: 'presence:update',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  ROOM_HISTORY: 'room:history',
} as const;

export const DEFAULT_ROOMS = [
  { id: 'general', name: '# general' },
  { id: 'random', name: '# random' },
  { id: 'tech', name: '# tech' },
] as const;

export const MAX_HISTORY = 30;
