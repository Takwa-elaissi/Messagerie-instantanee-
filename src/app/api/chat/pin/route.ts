import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { UserPreferences } from '@/models/UserPreferences';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { roomId } = await req.json();
  await connectDB();
  await UserPreferences.updateOne(
    { username: session.user.name },
    { $addToSet: { pinnedChats: roomId } },
    { upsert: true }
  );
  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { roomId } = await req.json();
  await connectDB();
  await UserPreferences.updateOne(
    { username: session.user.name },
    { $pull: { pinnedChats: roomId } }
  );
  return NextResponse.json({ success: true });
}
