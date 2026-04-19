import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { UserPreferences } from '@/models/UserPreferences';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const prefs = await UserPreferences.findOneAndUpdate(
    { username: session.user.name },
    { $setOnInsert: { username: session.user.name, status: 'online', pinnedChats: [], mutedChats: [], notificationsEnabled: true } },
    { upsert: true, new: true }
  ).lean();
  return NextResponse.json(prefs);
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  await connectDB();

  const updates: Record<string, unknown> = {};
  if (body.status && ['online', 'away', 'busy'].includes(body.status)) updates.status = body.status;
  if (Array.isArray(body.pinnedChats)) updates.pinnedChats = body.pinnedChats;
  if (Array.isArray(body.mutedChats)) updates.mutedChats = body.mutedChats;
  if (typeof body.notificationsEnabled === 'boolean') updates.notificationsEnabled = body.notificationsEnabled;

  const prefs = await UserPreferences.findOneAndUpdate(
    { username: session.user.name },
    { $set: updates },
    { new: true, upsert: true }
  ).lean();

  return NextResponse.json(prefs);
}
