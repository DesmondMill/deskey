import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';

export async function POST(request: NextRequest) {
  try {
    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { title, listId, boardId, position } = await request.json();

    if (!title || !listId || !boardId) {
      return NextResponse.json(
        { error: 'Title, listId, and boardId are required' },
        { status: 400 }
      );
    }

    const cardRef = db.collection('boards').doc(boardId).collection('lists').doc(listId).collection('cards').doc();
    const cardData = {
      title,
      position: position || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await cardRef.set(cardData);

    return NextResponse.json({
      id: cardRef.id,
      ...cardData,
      labels: [],
      members: [],
      checklists: [],
      comments: [],
      attachments: []
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating card:', error);
    return NextResponse.json(
      { error: 'Failed to create card' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { id, boardId, listId, title, description, position, dueDate, isArchived } = await request.json();

    if (!boardId || !listId || !id) {
      return NextResponse.json({ error: 'id, boardId, and listId are required' }, { status: 400 });
    }

    const cardRef = db.collection('boards').doc(boardId).collection('lists').doc(listId).collection('cards').doc(id);
    const updates = {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(position !== undefined && { position }),
      ...(dueDate !== undefined && { dueDate }),
      ...(isArchived !== undefined && { isArchived }),
      updatedAt: new Date().toISOString(),
    };

    await cardRef.update(updates);

    return NextResponse.json({ id, ...updates });
  } catch (error) {
    console.error('Error updating card:', error);
    return NextResponse.json(
      { error: 'Failed to update card' },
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
    const listId = searchParams.get('listId');

    if (!id || !boardId || !listId) {
      return NextResponse.json(
        { error: 'Card ID, boardId, and listId are required' },
        { status: 400 }
      );
    }

    await db.collection('boards').doc(boardId).collection('lists').doc(listId).collection('cards').doc(id).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting card:', error);
    return NextResponse.json(
      { error: 'Failed to delete card' },
      { status: 500 }
    );
  }
}
