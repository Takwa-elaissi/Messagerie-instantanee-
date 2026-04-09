import { connectDB } from './db';
import { Block } from '@/models/Block';

export async function getBlockedBy(username: string): Promise<string[]> {
  await connectDB();
  const blocks = await Block.find({ blocker: username }).lean();
  return blocks.map((b) => b.blocked);
}

export async function getBlockersOf(username: string): Promise<string[]> {
  await connectDB();
  const blocks = await Block.find({ blocked: username }).lean();
  return blocks.map((b) => b.blocker);
}

export async function isBlocked(blocker: string, blocked: string): Promise<boolean> {
  await connectDB();
  const b = await Block.findOne({ blocker, blocked });
  return !!b;
}

export async function blockUser(blocker: string, blocked: string): Promise<void> {
  await connectDB();
  await Block.updateOne(
    { blocker, blocked },
    { blocker, blocked, timestamp: Date.now() },
    { upsert: true }
  );
}

export async function unblockUser(blocker: string, blocked: string): Promise<void> {
  await connectDB();
  await Block.deleteOne({ blocker, blocked });
}
