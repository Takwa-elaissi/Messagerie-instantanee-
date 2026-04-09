import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { blockUser, unblockUser } from '@/lib/blocks';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { username } = await req.json();
  if (!username || username === session.user.name) return NextResponse.json({ error: 'Invalid username' }, { status: 400 });

  await blockUser(session.user.name, username);
  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { username } = await req.json();
  if (!username) return NextResponse.json({ error: 'Invalid username' }, { status: 400 });

  await unblockUser(session.user.name, username);
  return NextResponse.json({ success: true });
}
