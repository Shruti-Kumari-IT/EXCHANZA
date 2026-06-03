const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  exchange: { type: mongoose.Schema.Types.ObjectId, ref: 'ExchangeRequest', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skill: { name: String, category: String, level: String },
  title: { type: String, required: true, maxlength: 100 },
  description: { type: String, maxlength: 500 },
  scheduledAt: { type: Date, required: true },
  duration: { type: Number, required: true, default: 60 }, // minutes
  endTime: Date,
  meetingLink: String,
  platform: { type: String, enum: ['Google Meet', 'Zoom', 'Microsoft Teams', 'Discord', 'Other'], default: 'Google Meet' },
  status: {
    type: String,
    enum: ['scheduled', 'in-progress', 'completed', 'cancelled', 'no-show'],
    default: 'scheduled',
  },
  notes: { type: String, maxlength: 1000 },
  teacherRating: { value: { type: Number, min: 1, max: 5 }, review: String, ratedAt: Date },
  learnerRating: { value: { type: Number, min: 1, max: 5 }, review: String, ratedAt: Date },
  xpAwarded: { type: Boolean, default: false },
  reminderSent: { type: Boolean, default: false },
  cancelledAt: Date,
  cancelReason: String,
}, { timestamps: true });

sessionSchema.index({ teacher: 1, scheduledAt: 1 });
sessionSchema.index({ learner: 1, scheduledAt: 1 });
sessionSchema.index({ exchange: 1 });
sessionSchema.index({ scheduledAt: 1, status: 1 });

module.exports = mongoose.model('Session', sessionSchema);
