const Notification = require('../models/Notification');

const createNotification = async (io, { recipient, sender, type, title, body, link, data }) => {
  try {
    const notification = await Notification.create({ recipient, sender, type, title, body, link, data });
    // Emit real-time notification
    if (io) {
      io.to(`user_${recipient}`).emit('notification', notification);
    }
    return notification;
  } catch (error) {
    console.error('Notification creation failed:', error.message);
  }
};

module.exports = { createNotification };
