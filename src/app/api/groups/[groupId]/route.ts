import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Group } from '@/models/Group';

export async function GET(_req: Request, { params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  await connectDB();
  const group = await Group.findOne({ id: groupId }).lean();
  if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  return NextResponse.json({ group });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ groupId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { groupId } = await params;
  await connectDB();
  const group = await Group.findOne({ id: groupId });
  if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  if (!group.admins.includes(session.user.name)) return NextResponse.json({ error: 'Admin only' }, { status: 403 });

  const body = await req.json();
  if (typeof body.name === 'string' && body.name.trim()) group.name = body.name.trim();
  if (typeof body.description === 'string') group.description = body.description.slice(0, 500);
  if (body.settings && typeof body.settings === 'object') group.settings = { ...group.settings, ...body.settings };

  await group.save();
  return NextResponse.json({ group: group.toObject() });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ groupId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { groupId } = await params;
  await connectDB();
  const group = await Group.findOne({ id: groupId });
  if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  if (group.createdBy !== session.user.name) return NextResponse.json({ error: 'Only the creator can delete' }, { status: 403 });

  await Group.deleteOne({ id: groupId });
  return NextResponse.json({ success: true });
}
