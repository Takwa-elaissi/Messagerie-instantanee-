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
  if (!group.admins.includes(session.user.name)) return NextResponse.json({ error: 'Admin only' }, { status: 403 });
  if (!group.members.includes(username)) return NextResponse.json({ error: 'Not a member' }, { status: 400 });
  if (group.admins.includes(username)) return NextResponse.json({ error: 'Already an admin' }, { status: 400 });

  group.admins.push(username);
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
  if (group.createdBy !== session.user.name) return NextResponse.json({ error: 'Only the creator can demote' }, { status: 403 });
  if (username === group.createdBy) return NextResponse.json({ error: 'Cannot demote the creator' }, { status: 400 });

  group.admins = group.admins.filter((a) => a !== username);
  await group.save();
  return NextResponse.json({ group: group.toObject() });
}
