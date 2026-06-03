const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Conversation = require('../models/Message');
const logger = require('../utils/logger');

const onlineUsers = new Map(); // userId -> socketId

const initSocket = (io) => {
  // Auth middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name username avatar');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    onlineUsers.set(userId, socket.id);
    socket.join(`user_${userId}`);

    logger.info(`Socket connected: ${socket.user.name} (${socket.id})`);

    // Broadcast online status
    socket.broadcast.emit('user_online', { userId, user: socket.user });

    // Send online users list
    socket.emit('online_users', Array.from(onlineUsers.keys()));

    // Join conversation room
    socket.on('join_conversation', async (conversationId) => {
      socket.join(`conv_${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conv_${conversationId}`);
    });

    // Handle new message
    socket.on('send_message', async ({ conversationId, content, type = 'text', fileUrl, fileName, replyTo }) => {
      try {
        const conv = await Conversation.findOne({
          _id: conversationId,
          participants: socket.user._id,
        });
        if (!conv) return socket.emit('error', { message: 'Conversation not found' });

        const msg = { sender: socket.user._id, content, type, fileUrl, fileName, replyTo };
        conv.messages.push(msg);
        conv.lastMessage = { content: content || `Sent a ${type}`, sender: socket.user._id, timestamp: new Date(), type };

        const others = conv.participants.filter(p => p.toString() !== userId);
        others.forEach(uid => {
          const existing = conv.unreadCount.find(u => u.user.toString() === uid.toString());
          if (existing) existing.count += 1;
          else conv.unreadCount.push({ user: uid, count: 1 });
        });

        await conv.save();
        const newMsg = conv.messages[conv.messages.length - 1];
        const populated = await Conversation.populate(newMsg, { path: 'sender', select: 'name username avatar' });

        io.to(`conv_${conversationId}`).emit('new_message', {
          conversationId,
          message: newMsg,
          sender: socket.user,
        });

        // Notify offline participants
        others.forEach(uid => {
          if (!onlineUsers.has(uid.toString())) return;
          io.to(`user_${uid}`).emit('message_notification', {
            conversationId,
            sender: socket.user,
            content: content || `Sent a ${type}`,
          });
        });
      } catch (err) {
        logger.error(`Socket send_message error: ${err.message}`);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicators
    socket.on('typing_start', ({ conversationId }) => {
      socket.to(`conv_${conversationId}`).emit('user_typing', { userId, user: socket.user, conversationId });
    });

    socket.on('typing_stop', ({ conversationId }) => {
      socket.to(`conv_${conversationId}`).emit('user_stop_typing', { userId, conversationId });
    });

    // Add emoji reaction
    socket.on('add_reaction', async ({ conversationId, messageId, emoji }) => {
      try {
        const conv = await Conversation.findById(conversationId);
        if (!conv) return;
        const msg = conv.messages.id(messageId);
        if (!msg) return;
        const reaction = msg.reactions.find(r => r.emoji === emoji);
        if (reaction) {
          if (!reaction.users.includes(socket.user._id)) reaction.users.push(socket.user._id);
        } else {
          msg.reactions.push({ emoji, users: [socket.user._id] });
        }
        await conv.save();
        io.to(`conv_${conversationId}`).emit('reaction_added', { messageId, emoji, userId, conversationId });
      } catch (err) {
        logger.error(`Reaction error: ${err.message}`);
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
      socket.broadcast.emit('user_offline', { userId });
      logger.info(`Socket disconnected: ${socket.user.name}`);
    });
  });
};

const getOnlineUsers = () => Array.from(onlineUsers.keys());
const isUserOnline = (userId) => onlineUsers.has(userId.toString());

module.exports = { initSocket, getOnlineUsers, isUserOnline };
