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
  status: { type: String, enum: ['online', 'away', 'busy', 'offline'], default: 'offline' },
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
  status: { type: String, enum: ['sent', 'delivered', 'seen'], default: 'sent' },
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

// UserPreferences
const UserPreferencesSchema = new Schema({
  username: { type: String, required: true, unique: true, index: true },
  status: { type: String, enum: ['online', 'away', 'busy'], default: 'online' },
  pinnedChats: { type: [String], default: [] },
  mutedChats: { type: [String], default: [] },
  notificationsEnabled: { type: Boolean, default: true },
});
const UserPreferences = mongoose.models.UserPreferences || mongoose.model('UserPreferences', UserPreferencesSchema);

// ReadReceipt
const ReadReceiptSchema = new Schema({
  roomId: { type: String, required: true },
  username: { type: String, required: true },
  lastReadTimestamp: { type: Number, default: 0 },
  lastDeliveredTimestamp: { type: Number, default: 0 },
});
ReadReceiptSchema.index({ roomId: 1, username: 1 }, { unique: true });
ReadReceiptSchema.index({ username: 1 });
const ReadReceipt = mongoose.models.ReadReceipt || mongoose.model('ReadReceipt', ReadReceiptSchema);

module.exports = { User, Message, OfflineQueue, UserPreferences, ReadReceipt };
