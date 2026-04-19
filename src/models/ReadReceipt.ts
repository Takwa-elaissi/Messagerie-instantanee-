import mongoose, { Schema, type Document } from 'mongoose';

export interface IReadReceipt extends Document {
  roomId: string;
  username: string;
  lastReadTimestamp: number;
  lastDeliveredTimestamp: number;
}

const ReadReceiptSchema = new Schema<IReadReceipt>({
  roomId: { type: String, required: true },
  username: { type: String, required: true },
  lastReadTimestamp: { type: Number, default: 0 },
  lastDeliveredTimestamp: { type: Number, default: 0 },
});

ReadReceiptSchema.index({ roomId: 1, username: 1 }, { unique: true });
ReadReceiptSchema.index({ username: 1 });

export const ReadReceipt = mongoose.models.ReadReceipt as mongoose.Model<IReadReceipt> || mongoose.model<IReadReceipt>('ReadReceipt', ReadReceiptSchema);
