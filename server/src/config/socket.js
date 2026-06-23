import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import Message from '../models/Message.model.js';
import { createNotification } from '../services/notification.service.js';
import logger from '../utils/logger.js';

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
    pingTimeout: 60000,
  });

  // ── JWT Auth Middleware ──────────────────────────────────
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) return next(new Error('Invalid token'));
      socket.userId = decoded._id;
      socket.userRole = decoded.role;
      next();
    });
  });

  io.on('connection', (socket) => {
    logger.info(`🔌 Socket connected: ${socket.id} (user: ${socket.userId})`);

    // Join personal room for direct notifications
    socket.join(`user:${socket.userId}`);

    // ── Join a rental chat room ──────────────────────────
    socket.on('joinRoom', ({ rentalId }) => {
      socket.join(`chat:${rentalId}`);
      logger.info(`User ${socket.userId} joined room chat:${rentalId}`);
    });

    socket.on('leaveRoom', ({ rentalId }) => {
      socket.leave(`chat:${rentalId}`);
    });

    // ── Send Message ─────────────────────────────────────
    socket.on('sendMessage', async ({ rentalId, receiverId, content, type = 'text' }) => {
      try {
        const message = await Message.create({
          rental: rentalId,
          sender: socket.userId,
          receiver: receiverId,
          content,
          type,
        });

        const populated = await message.populate('sender', 'fullName avatar');

        // Emit to the rental chat room (both parties)
        io.to(`chat:${rentalId}`).emit('newMessage', populated);

        // Push notification if receiver is offline
        const receiverSockets = await io.in(`user:${receiverId}`).fetchSockets();
        if (receiverSockets.length === 0) {
          await createNotification(receiverId, socket.userId, 'new_message', { rentalId });
        }
      } catch (err) {
        logger.error('sendMessage error:', err);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // ── Typing indicators ────────────────────────────────
    socket.on('typing', ({ rentalId }) => {
      socket.to(`chat:${rentalId}`).emit('userTyping', { userId: socket.userId });
    });

    socket.on('stopTyping', ({ rentalId }) => {
      socket.to(`chat:${rentalId}`).emit('userStoppedTyping', { userId: socket.userId });
    });

    // ── Mark messages read ───────────────────────────────
    socket.on('markRead', ({ rentalId }) => {
      socket.to(`chat:${rentalId}`).emit('messagesRead', {
        rentalId,
        readBy: socket.userId,
      });
    });

    socket.on('disconnect', () => {
      logger.info(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  logger.info('🔌 Socket.io initialized');
  return io;
};

export const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};
