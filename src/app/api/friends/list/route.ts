import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getFriendsOf, getPendingRequestsFor, getSentRequestsFrom } from '@/lib/friends';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const username = session.user.name;

  return NextResponse.json({
    friends: await getFriendsOf(username),
    incoming: await getPendingRequestsFor(username),
    outgoing: await getSentRequestsFrom(username),
  });
}
