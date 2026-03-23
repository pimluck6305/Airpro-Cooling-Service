const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');
const path = require('path');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ 
  dev,
  dir: path.resolve(__dirname),
  conf: {
    experimental: {
      turbopack: false // Disable Turbopack to avoid Windows issues
    }
  }
});
const handle = app.getRequestHandler();

const userConnections = new Map();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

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

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
