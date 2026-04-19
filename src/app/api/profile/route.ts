import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const user = await User.findOne({ username: session.user.name }).lean();
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  return NextResponse.json({
    username: user.username, email: user.email,
    bio: user.bio || '', avatarColor: user.avatarColor || '',
    createdAt: user.createdAt || 0, lastSeen: user.lastSeen || 0,
    status: user.status || 'offline',
  });
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  await connectDB();
  const updates: Record<string, string> = {};
  if (typeof body.bio === 'string') updates.bio = body.bio.slice(0, 200);
  if (typeof body.avatarColor === 'string') updates.avatarColor = body.avatarColor.slice(0, 20);

  await User.updateOne({ username: session.user.name }, { $set: updates });
  return NextResponse.json({ success: true });
}
