import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';

export async function GET(_req: Request, { params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  await connectDB();
  const user = await User.findOne({ username }).lean();
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  return NextResponse.json({
    username: user.username, bio: user.bio || '',
    avatarColor: user.avatarColor || '',
    createdAt: user.createdAt || 0, lastSeen: user.lastSeen || 0,
    status: user.status || 'offline',
  });
}
