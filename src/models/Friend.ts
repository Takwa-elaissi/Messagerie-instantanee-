import mongoose, { Schema, type Document } from 'mongoose';

export interface IFriendRequest extends Document {
  from: string;
  to: string;
  timestamp: number;
}

const FriendRequestSchema = new Schema<IFriendRequest>({
  from: { type: String, required: true },
  to: { type: String, required: true },
  timestamp: { type: Number, default: () => Date.now() },
});

FriendRequestSchema.index({ from: 1, to: 1 }, { unique: true });

export interface IFriendship extends Document {
  users: [string, string];
  since: number;
}

const FriendshipSchema = new Schema<IFriendship>({
  users: { type: [String], required: true },
  since: { type: Number, default: () => Date.now() },
});

FriendshipSchema.index({ users: 1 });

export const FriendRequest = mongoose.models.FriendRequest as mongoose.Model<IFriendRequest> || mongoose.model<IFriendRequest>('FriendRequest', FriendRequestSchema);
export const Friendship = mongoose.models.Friendship as mongoose.Model<IFriendship> || mongoose.model<IFriendship>('Friendship', FriendshipSchema);
