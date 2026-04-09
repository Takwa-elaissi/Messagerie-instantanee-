import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer | null = null;

export function getIO(): SocketIOServer {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

export function setIO(server: SocketIOServer): void {
  io = server;
}
