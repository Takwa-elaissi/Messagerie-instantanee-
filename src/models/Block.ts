import mongoose, { Schema, type Document } from 'mongoose';

export interface IBlock extends Document {
  blocker: string;
  blocked: string;
  timestamp: number;
}

const BlockSchema = new Schema<IBlock>({
  blocker: { type: String, required: true },
  blocked: { type: String, required: true },
  timestamp: { type: Number, default: () => Date.now() },
});

BlockSchema.index({ blocker: 1, blocked: 1 }, { unique: true });

export const Block = mongoose.models.Block as mongoose.Model<IBlock> || mongoose.model<IBlock>('Block', BlockSchema);
