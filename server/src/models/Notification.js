const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: {
    type: String,
    enum: [
      'exchange_request', 'exchange_accepted', 'exchange_rejected', 'exchange_completed',
      'session_scheduled', 'session_reminder', 'session_completed', 'session_cancelled',
      'message_received', 'new_follower', 'post_liked', 'post_comment',
      'badge_earned', 'xp_milestone', 'community_invite', 'community_post',
      'system',
    ],
    required: true,
  },
  title: { type: String, required: true },
  body: { type: String, required: true },
  link: String,
  data: { type: mongoose.Schema.Types.Mixed },
  isRead: { type: Boolean, default: false },
  readAt: Date,
}, { timestamps: true });

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
