import mongoose, { Schema, type Document } from 'mongoose';

export interface IGroup extends Document {
  id: string;
  name: string;
  members: string[];
  admins: string[];
  createdBy: string;
  createdAt: number;
  description?: string;
  settings?: {
    onlyAdminsCanPost?: boolean;
    onlyAdminsCanAddMembers?: boolean;
  };
}

const GroupSchema = new Schema<IGroup>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  members: { type: [String], required: true },
  admins: { type: [String], default: [] },
  createdBy: { type: String, required: true },
  createdAt: { type: Number, default: () => Date.now() },
  description: { type: String, default: '' },
  settings: { type: Schema.Types.Mixed, default: {} },
});

export const Group = mongoose.models.Group as mongoose.Model<IGroup> || mongoose.model<IGroup>('Group', GroupSchema);
