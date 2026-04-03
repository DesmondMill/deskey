import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';

export async function POST(request: NextRequest) {
  try {
    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { title, boardId, position } = await request.json();

    if (!title || !boardId) {
      return NextResponse.json(
        { error: 'Title and boardId are required' },
        { status: 400 }
      );
    }

    const listRef = db.collection('boards').doc(boardId).collection('lists').doc();
    const listData = {
      title,
      position: position || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await listRef.set(listData);

    return NextResponse.json({ id: listRef.id, ...listData, cards: [] }, { status: 201 });
  } catch (error) {
    console.error('Error creating list:', error);
    return NextResponse.json(
      { error: 'Failed to create list' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { id, boardId, title, position, isArchived } = await request.json();

    if (!boardId) {
      return NextResponse.json({ error: 'boardId is required' }, { status: 400 });
    }

    const listRef = db.collection('boards').doc(boardId).collection('lists').doc(id);
    const updates = {
      ...(title && { title }),
      ...(position !== undefined && { position }),
      ...(isArchived !== undefined && { isArchived }),
      updatedAt: new Date().toISOString(),
    };

    await listRef.update(updates);

    return NextResponse.json({ id, ...updates });
  } catch (error) {
    console.error('Error updating list:', error);
    return NextResponse.json(
      { error: 'Failed to update list' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const boardId = searchParams.get('boardId');

    if (!id || !boardId) {
      return NextResponse.json(
        { error: 'List ID and boardId are required' },
        { status: 400 }
      );
    }

    await db.collection('boards').doc(boardId).collection('lists').doc(id).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting list:', error);
    return NextResponse.json(
      { error: 'Failed to delete list' },
      { status: 500 }
    );
  }
}
