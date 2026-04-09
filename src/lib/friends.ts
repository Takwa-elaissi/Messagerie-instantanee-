import { connectDB } from './db';
import { FriendRequest, Friendship } from '@/models/Friend';

export function getDmRoomId(user1: string, user2: string): string {
  const sorted = [user1, user2].sort();
  return `dm:${sorted[0]}:${sorted[1]}`;
}

export async function getFriendsOf(username: string): Promise<string[]> {
  await connectDB();
  const friendships = await Friendship.find({ users: username }).lean();
  return friendships
    .map((f) => f.users.find((u: string) => u !== username)!)
    .filter(Boolean);
}

export async function getPendingRequestsFor(username: string) {
  await connectDB();
  return FriendRequest.find({ to: username }).lean();
}

export async function getSentRequestsFrom(username: string) {
  await connectDB();
  return FriendRequest.find({ from: username }).lean();
}

export async function createFriendRequest(from: string, to: string) {
  await connectDB();
  return FriendRequest.create({ from, to, timestamp: Date.now() });
}

export async function acceptFriendRequest(from: string, to: string) {
  await connectDB();
  await FriendRequest.deleteOne({ from, to });
  return Friendship.create({ users: [from, to], since: Date.now() });
}

export async function declineFriendRequest(from: string, to: string) {
  await connectDB();
  return FriendRequest.deleteOne({ from, to });
}

export async function areFriends(user1: string, user2: string): Promise<boolean> {
  await connectDB();
  const f = await Friendship.findOne({ users: { $all: [user1, user2] } });
  return !!f;
}

export async function hasPendingRequest(from: string, to: string): Promise<boolean> {
  await connectDB();
  const r = await FriendRequest.findOne({ from, to });
  return !!r;
}
