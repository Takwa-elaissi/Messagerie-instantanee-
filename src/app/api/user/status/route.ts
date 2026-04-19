import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { UserPreferences } from '@/models/UserPreferences';
import { User } from '@/models/User';

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { status } = await req.json();
  if (!['online', 'away', 'busy'].includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  await connectDB();
  await UserPreferences.updateOne(
    { username: session.user.name },
    { $set: { status } },
    { upsert: true }
  );
  await User.updateOne({ username: session.user.name }, { $set: { status } });

  return NextResponse.json({ success: true, status });
}
