import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: cardId } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { userId, boardId, listId } = await request.json();

    if (!userId || !cardId || !boardId || !listId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const cardMemberRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('members').doc(userId);

    await cardMemberRef.set({
      userId,
      assignedAt: new Date().toISOString()
    });

    const userDoc = await db.collection('users').doc(userId).get();

    return NextResponse.json({ id: userId, user: { id: userDoc.id, ...userDoc.data() } }, { status: 201 });
  } catch (error) {
    console.error('Error adding member to card:', error);
    return NextResponse.json(
      { error: 'Failed to add member to card' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: cardId } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { userId, boardId, listId } = await request.json();

    if (!userId || !cardId || !boardId || !listId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    await db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('members').doc(userId).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing member from card:', error);
    return NextResponse.json(
      { error: 'Failed to remove member from card' },
      { status: 500 }
    );
  }
}
