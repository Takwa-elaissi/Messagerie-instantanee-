import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import { areFriends, hasPendingRequest, createFriendRequest } from '@/lib/friends';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { to } = await request.json();
  const from = session.user.name;

  if (from === to) return NextResponse.json({ error: 'Cannot send request to yourself' }, { status: 400 });

  await connectDB();
  if (!(await User.findOne({ username: to }))) return NextResponse.json({ error: 'User not found' }, { status: 404 });
  if (await areFriends(from, to)) return NextResponse.json({ error: 'Already friends' }, { status: 409 });
  if (await hasPendingRequest(from, to) || await hasPendingRequest(to, from)) return NextResponse.json({ error: 'Request already exists' }, { status: 409 });

  await createFriendRequest(from, to);
  return NextResponse.json({ message: 'Friend request sent' }, { status: 201 });
}
