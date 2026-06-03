const mongoose = require('mongoose');

const communitySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, maxlength: 500 },
  category: { type: String, required: true },
  avatar: { type: String, default: '' },
  coverImage: { type: String, default: '' },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  moderators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  memberCount: { type: Number, default: 1 },
  rules: [{ title: String, description: String }],
  tags: [String],
  isPublic: { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  postCount: { type: Number, default: 0 },
}, { timestamps: true });

communitySchema.index({ name: 'text', description: 'text', tags: 'text' });
communitySchema.index({ slug: 1 });
communitySchema.index({ memberCount: -1 });
communitySchema.index({ category: 1 });

module.exports = mongoose.model('Community', communitySchema);
