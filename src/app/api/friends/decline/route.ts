import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { declineFriendRequest, hasPendingRequest } from '@/lib/friends';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { from } = await request.json();
  const to = session.user.name;

  if (!(await hasPendingRequest(from, to))) return NextResponse.json({ error: 'Request not found' }, { status: 404 });

  await declineFriendRequest(from, to);
  return NextResponse.json({ message: 'Friend request declined' });
}
