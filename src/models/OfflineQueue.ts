import mongoose, { Schema, type Document } from 'mongoose';

export interface IOfflineQueue extends Document {
  username: string;
  message: Record<string, unknown>;
  createdAt: number;
}

const OfflineQueueSchema = new Schema<IOfflineQueue>({
  username: { type: String, required: true, index: true },
  message: { type: Schema.Types.Mixed, required: true },
  createdAt: { type: Number, default: () => Date.now() },
});

export const OfflineQueue = mongoose.models.OfflineQueue as mongoose.Model<IOfflineQueue> || mongoose.model<IOfflineQueue>('OfflineQueue', OfflineQueueSchema);
