import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Group } from '@/models/Group';

export async function POST(req: Request, { params }: { params: Promise<{ groupId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { groupId } = await params;
  const { username } = await req.json();
  await connectDB();
  const group = await Group.findOne({ id: groupId });
  if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  if (group.settings?.onlyAdminsCanAddMembers && !group.admins.includes(session.user.name)) return NextResponse.json({ error: 'Only admins can add members' }, { status: 403 });
  if (!group.members.includes(session.user.name)) return NextResponse.json({ error: 'You are not a member' }, { status: 403 });
  if (group.members.includes(username)) return NextResponse.json({ error: 'Already a member' }, { status: 400 });

  group.members.push(username);
  await group.save();
  return NextResponse.json({ group: group.toObject() });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ groupId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { groupId } = await params;
  const { username } = await req.json();
  await connectDB();
  const group = await Group.findOne({ id: groupId });
  if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  if (!group.admins.includes(session.user.name)) return NextResponse.json({ error: 'Admin only' }, { status: 403 });
  if (username === group.createdBy) return NextResponse.json({ error: 'Cannot remove the creator' }, { status: 400 });

  group.members = group.members.filter((m) => m !== username);
  group.admins = group.admins.filter((a) => a !== username);
  await group.save();
  return NextResponse.json({ group: group.toObject() });
}
