const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderSkill: {
    name: { type: String, required: true },
    level: String,
    category: String,
  },
  receiverSkill: {
    name: { type: String, required: true },
    level: String,
    category: String,
  },
  message: { type: String, maxlength: 500 },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
    default: 'pending',
  },
  compatibilityScore: { type: Number, default: 0 },
  proposedSchedule: {
    days: [String],
    time: String,
    duration: Number, // minutes
    timezone: String,
  },
  sessionCount: { type: Number, default: 0 },
  totalSessionsPlanned: { type: Number, default: 4 },
  xpAwarded: { type: Boolean, default: false },
  // chat room auto-created on accept
  chatRoom: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  completedAt: Date,
  rejectionReason: String,
}, { timestamps: true });

exchangeRequestSchema.index({ sender: 1, status: 1 });
exchangeRequestSchema.index({ receiver: 1, status: 1 });
exchangeRequestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
