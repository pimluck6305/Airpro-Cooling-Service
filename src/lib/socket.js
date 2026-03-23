import { Server } from 'socket.io';

let io = null;

export function initializeSocket(httpServer) {
  if (io) return io;

  io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Store active connections
  const userConnections = new Map();

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // User joins a chat room
    socket.on('join-chat', (data) => {
      const { messageId, userId } = data;
      const roomId = `chat-${messageId}`;
      
      socket.join(roomId);
      userConnections.set(socket.id, { messageId, userId, roomId });
      
      console.log(`User ${userId} joined room ${roomId}`);
      io.to(roomId).emit('user-joined', { userId, socketId: socket.id });
    });

    // New message received
    socket.on('new-message', (data) => {
      const connection = userConnections.get(socket.id);
      if (connection) {
        io.to(connection.roomId).emit('message-received', data);
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      const connection = userConnections.get(socket.id);
      if (connection) {
        socket.to(connection.roomId).emit('user-typing', data);
      }
    });

    socket.on('stop-typing', (data) => {
      const connection = userConnections.get(socket.id);
      if (connection) {
        socket.to(connection.roomId).emit('user-stop-typing', data);
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      const connection = userConnections.get(socket.id);
      if (connection) {
        io.to(connection.roomId).emit('user-left', { userId: connection.userId });
        userConnections.delete(socket.id);
      }
      console.log('User disconnected:', socket.id);
    });
  });

  return io;
}

export function getIO() {
  return io;
}
