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

    const { title, cardId, boardId, listId } = await request.json();

    if (!title || !cardId || !boardId || !listId) {
      return NextResponse.json(
        { error: 'Title, cardId, boardId, and listId are required' },
        { status: 400 }
      );
    }

    const checklistRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('checklists').doc();

    const checklistData = {
      title,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await checklistRef.set(checklistData);

    return NextResponse.json({ id: checklistRef.id, ...checklistData, items: [] }, { status: 201 });
  } catch (error) {
    console.error('Error creating checklist:', error);
    return NextResponse.json(
      { error: 'Failed to create checklist' },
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

    const { id, title, boardId, listId, cardId } = await request.json();

    if (!id || !title || !boardId || !listId || !cardId) {
      return NextResponse.json(
        { error: 'ID, title, boardId, listId, and cardId are required' },
        { status: 400 }
      );
    }

    const checklistRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('checklists').doc(id);

    const updates = {
      title,
      updatedAt: new Date().toISOString(),
    };

    await checklistRef.update(updates);

    const checklistDoc = await checklistRef.get();
    const itemsSnapshot = await checklistRef.collection('items').orderBy('position', 'asc').get();

    return NextResponse.json({
      id: checklistDoc.id,
      ...checklistDoc.data(),
      items: itemsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    });
  } catch (error) {
    console.error('Error updating checklist:', error);
    return NextResponse.json(
      { error: 'Failed to update checklist' },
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
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    await db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('checklists').doc(id).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting checklist:', error);
    return NextResponse.json(
      { error: 'Failed to delete checklist' },
      { status: 500 }
    );
  }
}
