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

    const { text, checklistId, boardId, listId, cardId, position } = await request.json();

    if (!text || !checklistId || !boardId || !listId || !cardId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const itemRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('checklists').doc(checklistId)
      .collection('items').doc();

    const itemData = {
      text,
      completed: false,
      position: position || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await itemRef.set(itemData);

    return NextResponse.json({ id: itemRef.id, ...itemData }, { status: 201 });
  } catch (error) {
    console.error('Error creating checklist item:', error);
    return NextResponse.json(
      { error: 'Failed to create checklist item' },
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

    const { id, text, completed, position, boardId, listId, cardId, checklistId } = await request.json();

    if (!id || !boardId || !listId || !cardId || !checklistId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const itemRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('checklists').doc(checklistId)
      .collection('items').doc(id);

    const updates = {
      ...(text && { text }),
      ...(completed !== undefined && { completed }),
      ...(position !== undefined && { position }),
      updatedAt: new Date().toISOString(),
    };

    await itemRef.update(updates);

    return NextResponse.json({ id, ...updates });
  } catch (error) {
    console.error('Error updating checklist item:', error);
    return NextResponse.json(
      { error: 'Failed to update checklist item' },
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
    const checklistId = searchParams.get('checklistId');

    if (!id || !boardId || !listId || !cardId || !checklistId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    await db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('checklists').doc(checklistId)
      .collection('items').doc(id).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting checklist item:', error);
    return NextResponse.json(
      { error: 'Failed to delete checklist item' },
      { status: 500 }
    );
  }
}
