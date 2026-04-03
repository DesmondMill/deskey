import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: boardId } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { email, role = 'MEMBER' } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const userSnapshot = await db.collection('users').where('email', '==', email).limit(1).get();

    if (userSnapshot.empty) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userToInvite = userSnapshot.docs[0];

    // Check if user is already a member
    const memberDoc = await db.collection('boards').doc(boardId).collection('members').doc(userToInvite.id).get();

    if (memberDoc.exists) {
      return NextResponse.json({ error: 'User is already a member' }, { status: 400 });
    }

    await db.collection('boards').doc(boardId).collection('members').doc(userToInvite.id).set({
      userId: userToInvite.id,
      role,
      isStarred: false,
      joinedAt: new Date().toISOString()
    });

    return NextResponse.json({
      id: userToInvite.id,
      userId: userToInvite.id,
      role,
      user: { id: userToInvite.id, ...userToInvite.data() }
    }, { status: 201 });
  } catch (error) {
    console.error('Error inviting member:', error);
    return NextResponse.json(
      { error: 'Failed to invite member' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: boardId } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Check if requester is owner
    const requesterDoc = await db.collection('boards').doc(boardId).collection('members').doc(session.user.id).get();

    if (!requesterDoc.exists || requesterDoc.data()?.role !== 'OWNER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await db.collection('boards').doc(boardId).collection('members').doc(userId).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing member:', error);
    return NextResponse.json(
      { error: 'Failed to remove member' },
      { status: 500 }
    );
  }
}
