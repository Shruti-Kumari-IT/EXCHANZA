const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  color: { type: String, default: '#6366f1' },
  category: {
    type: String,
    enum: ['skill', 'social', 'milestone', 'streak', 'community', 'special'],
    default: 'milestone',
  },
  requirement: {
    type: { type: String }, // 'sessions', 'xp', 'streak', etc.
    value: Number,
  },
  xpReward: { type: Number, default: 50 },
  rarity: { type: String, enum: ['common', 'rare', 'epic', 'legendary'], default: 'common' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Badge', badgeSchema);
