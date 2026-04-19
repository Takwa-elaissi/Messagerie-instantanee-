import mongoose, { Schema, type Document } from 'mongoose';

export interface IUserPreferences extends Document {
  username: string;
  status: 'online' | 'away' | 'busy';
  pinnedChats: string[];
  mutedChats: string[];
  notificationsEnabled: boolean;
}

const UserPreferencesSchema = new Schema<IUserPreferences>({
  username: { type: String, required: true, unique: true, index: true },
  status: { type: String, enum: ['online', 'away', 'busy'], default: 'online' },
  pinnedChats: { type: [String], default: [] },
  mutedChats: { type: [String], default: [] },
  notificationsEnabled: { type: Boolean, default: true },
});

export const UserPreferences = mongoose.models.UserPreferences as mongoose.Model<IUserPreferences> || mongoose.model<IUserPreferences>('UserPreferences', UserPreferencesSchema);
