import mongoose, { Schema, type Document } from 'mongoose';

export interface IMessage extends Document {
  id: string;
  roomId: string;
  text: string;
  sender: string;
  timestamp: number;
  editedAt?: number;
  deleted?: boolean;
  reactions?: Record<string, string[]>;
  files?: { name: string; url: string; type: string; size: number }[];
  mentions?: string[];
  linkPreview?: { url: string; title?: string; description?: string; image?: string };
  status?: string;
}

const MessageSchema = new Schema<IMessage>({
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

export const Message = mongoose.models.Message as mongoose.Model<IMessage> || mongoose.model<IMessage>('Message', MessageSchema);
