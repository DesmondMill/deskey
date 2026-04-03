import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { content, cardId, boardId, listId } = await request.json();

    if (!content || !cardId || !boardId || !listId) {
      return NextResponse.json(
        { error: 'Content, cardId, boardId, and listId are required' },
        { status: 400 }
      );
    }

    const commentRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('comments').doc();

    const commentData = {
      content,
      userId: session.user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await commentRef.set(commentData);

    const userDoc = await db.collection('users').doc(session.user.id).get();

    return NextResponse.json({
      id: commentRef.id,
      ...commentData,
      user: { id: userDoc.id, ...userDoc.data() }
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { id, content, cardId, boardId, listId } = await request.json();

    const commentRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('comments').doc(id);

    const commentDoc = await commentRef.get();

    if (!commentDoc.exists || commentDoc.data()?.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updates = {
      content,
      updatedAt: new Date().toISOString(),
    };

    await commentRef.update(updates);

    return NextResponse.json({ id, ...updates });
  } catch (error) {
    console.error('Error updating comment:', error);
    return NextResponse.json(
      { error: 'Failed to update comment' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const boardId = searchParams.get('boardId');
    const listId = searchParams.get('listId');
    const cardId = searchParams.get('cardId');

    if (!id || !boardId || !listId || !cardId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const commentRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('comments').doc(id);

    const commentDoc = await commentRef.get();

    if (!commentDoc.exists || commentDoc.data()?.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await commentRef.delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json(
      { error: 'Failed to delete comment' },
      { status: 500 }
    );
  }
}
