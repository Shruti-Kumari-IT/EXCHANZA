const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, maxlength: 1000 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community' },
  title: { type: String, maxlength: 200 },
  content: { type: String, required: true, maxlength: 5000 },
  images: [String],
  tags: [String],
  type: { type: String, enum: ['post', 'question', 'resource', 'achievement'], default: 'post' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  likeCount: { type: Number, default: 0 },
  comments: [commentSchema],
  commentCount: { type: Number, default: 0 },
  shares: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  isPinned: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  skillTags: [String],
}, { timestamps: true });

postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ community: 1, createdAt: -1 });
postSchema.index({ content: 'text', title: 'text', tags: 'text' });
postSchema.index({ likeCount: -1 });

module.exports = mongoose.model('Post', postSchema);
