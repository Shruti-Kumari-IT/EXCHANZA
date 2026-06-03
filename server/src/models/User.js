const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const availabilitySchema = new mongoose.Schema({
  day: { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] },
  slots: [{ start: String, end: String }],
}, { _id: false });

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Intermediate' },
  category: { type: String, trim: true },
  yearsOfExperience: { type: Number, default: 0 },
  verified: { type: Boolean, default: false },
}, { _id: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 50 },
  username: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    lowercase: true,
    match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers and underscores'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
  },
  password: { type: String, minlength: 8, select: false },
  avatar: { type: String, default: '' },
  coverImage: { type: String, default: '' },
  bio: { type: String, maxlength: 500, default: '' },
  location: { type: String, maxlength: 100, default: '' },
  college: { type: String, maxlength: 100, default: '' },
  website: { type: String, default: '' },

  // Skills
  skillsToTeach: [skillSchema],
  skillsToLearn: [skillSchema],

  // Social Links
  socialLinks: {
    github: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    twitter: { type: String, default: '' },
    portfolio: { type: String, default: '' },
  },

  // Availability
  availability: [availabilitySchema],
  timezone: { type: String, default: 'UTC' },

  // Gamification
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  streak: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
  totalSessionsCompleted: { type: Number, default: 0 },
  totalHoursTaught: { type: Number, default: 0 },
  totalHoursLearned: { type: Number, default: 0 },
  reputationScore: { type: Number, default: 0, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },

  // Badges
  badges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Badge' }],

  // Auth
  googleId: { type: String, sparse: true },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationOTP: { type: String, select: false },
  emailVerificationExpires: { type: Date, select: false },
  passwordResetOTP: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },

  // Status
  isActive: { type: Boolean, default: true },
  isAdmin: { type: Boolean, default: false },
  isBanned: { type: Boolean, default: false },
  banReason: { type: String, default: '' },

  // Profile setup
  isProfileComplete: { type: Boolean, default: false },
  onboardingStep: { type: Number, default: 0 },

  // Connections
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  // Notifications settings
  notificationSettings: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    exchangeRequests: { type: Boolean, default: true },
    messages: { type: Boolean, default: true },
    sessionReminders: { type: Boolean, default: true },
  },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'skillsToTeach.name': 'text', 'skillsToLearn.name': 'text', name: 'text' });
userSchema.index({ xp: -1 });
userSchema.index({ reputationScore: -1 });
userSchema.index({ location: 1 });

// Virtuals
userSchema.virtual('followerCount').get(function () { return this.followers?.length || 0; });
userSchema.virtual('followingCount').get(function () { return this.following?.length || 0; });
userSchema.virtual('levelTitle').get(function () {
  const levels = ['Novice', 'Apprentice', 'Practitioner', 'Expert', 'Master', 'Legend'];
  return levels[Math.min(Math.floor(this.level / 5), levels.length - 1)];
});

// Pre-save: hash password
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Pre-save: compute level from XP
userSchema.pre('save', function (next) {
  if (this.isModified('xp')) {
    this.level = Math.floor(this.xp / 500) + 1;
  }
  next();
});

// Method: compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Method: check if user is following
userSchema.methods.isFollowing = function (userId) {
  return this.following.some((id) => id.toString() === userId.toString());
};

module.exports = mongoose.model('User', userSchema);
