import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { getBlockedBy } from '@/lib/blocks';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const blocked = await getBlockedBy(session.user.name);
  return NextResponse.json({ blocked });
}
