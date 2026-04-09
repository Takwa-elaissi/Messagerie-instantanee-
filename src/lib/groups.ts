import { connectDB } from './db';
import { Group } from '@/models/Group';

export type { IGroup } from '@/models/Group';

export async function getGroupsForUser(username: string) {
  await connectDB();
  return Group.find({ members: username }).lean();
}

export async function getGroupById(id: string) {
  await connectDB();
  return Group.findOne({ id }).lean();
}

export async function isGroupAdmin(groupId: string, username: string): Promise<boolean> {
  await connectDB();
  const group = await Group.findOne({ id: groupId }).lean();
  return group ? group.admins.includes(username) : false;
}

export async function createGroup(data: {
  id: string;
  name: string;
  members: string[];
  admins: string[];
  createdBy: string;
  description?: string;
}) {
  await connectDB();
  return Group.create({ ...data, createdAt: Date.now(), settings: {} });
}

export async function updateGroup(id: string, updates: Record<string, unknown>) {
  await connectDB();
  return Group.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
}

export async function deleteGroup(id: string) {
  await connectDB();
  return Group.deleteOne({ id });
}
