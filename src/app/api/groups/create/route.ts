import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createGroup } from '@/lib/groups';
import crypto from 'crypto';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { name, members } = await request.json();
  const creator = session.user.name;

  if (!name || !name.trim()) return NextResponse.json({ error: 'Group name is required' }, { status: 400 });

  const otherMembers = (members || []).filter((m: string) => m !== creator);
  if (otherMembers.length < 1) return NextResponse.json({ error: 'Add at least 1 other person' }, { status: 400 });

  const group = await createGroup({
    id: `group:${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim(),
    members: [creator, ...otherMembers],
    admins: [creator],
    createdBy: creator,
    description: '',
  });

  return NextResponse.json({ group }, { status: 201 });
}
