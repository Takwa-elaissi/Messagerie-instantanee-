import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Group } from '@/models/Group';

export async function POST(_req: Request, { params }: { params: Promise<{ groupId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { groupId } = await params;
  const username = session.user.name;
  await connectDB();
  const group = await Group.findOne({ id: groupId });
  if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  if (!group.members.includes(username)) return NextResponse.json({ error: 'Not a member' }, { status: 400 });

  group.members = group.members.filter((m) => m !== username);
  group.admins = group.admins.filter((a) => a !== username);

  if (group.admins.length === 0 && group.members.length > 0) {
    group.admins.push(group.members[0]);
  }

  if (group.members.length === 0) {
    await Group.deleteOne({ id: groupId });
  } else {
    await group.save();
  }

  return NextResponse.json({ success: true });
}
