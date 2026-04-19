import mongoose, { Schema, type Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  email: string;
  passwordHash: string;
  bio?: string;
  avatarColor?: string;
  createdAt: number;
  lastSeen?: number;
  status?: string;
}

const UserSchema = new Schema<IUser>({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  bio: { type: String, default: '' },
  avatarColor: { type: String, default: '' },
  createdAt: { type: Number, default: () => Date.now() },
  lastSeen: { type: Number },
  status: { type: String, enum: ['online', 'away', 'busy', 'offline'], default: 'offline' },
});

export const User = mongoose.models.User as mongoose.Model<IUser> || mongoose.model<IUser>('User', UserSchema);
