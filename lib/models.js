const mongoose = require('mongoose');
const { Schema } = mongoose;

// User
const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  bio: { type: String, default: '' },
  avatarColor: { type: String, default: '' },
  createdAt: { type: Number, default: () => Date.now() },
  lastSeen: { type: Number },
});
const User = mongoose.models.User || mongoose.model('User', UserSchema);

// Message
const MessageSchema = new Schema({
  id: { type: String, required: true, unique: true },
  roomId: { type: String, required: true, index: true },
  text: { type: String, default: '' },
  sender: { type: String, required: true },
  timestamp: { type: Number, required: true },
  editedAt: { type: Number },
  deleted: { type: Boolean, default: false },
  reactions: { type: Schema.Types.Mixed, default: {} },
  files: [{ name: String, url: String, type: String, size: Number }],
  mentions: [String],
  linkPreview: { type: Schema.Types.Mixed },
});
MessageSchema.index({ roomId: 1, timestamp: 1 });
const Message = mongoose.models.Message || mongoose.model('Message', MessageSchema);

// OfflineQueue
const OfflineQueueSchema = new Schema({
  username: { type: String, required: true, index: true },
  message: { type: Schema.Types.Mixed, required: true },
  createdAt: { type: Number, default: () => Date.now() },
});
const OfflineQueue = mongoose.models.OfflineQueue || mongoose.model('OfflineQueue', OfflineQueueSchema);

module.exports = { User, Message, OfflineQueue };
