import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get('boardId');

    if (!boardId) {
      return NextResponse.json({ error: 'Board ID is required' }, { status: 400 });
    }

    const labelsSnapshot = await db.collection('boards').doc(boardId).collection('labels').get();
    const labels = labelsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return NextResponse.json(labels);
  } catch (error) {
    console.error('Error fetching labels:', error);
    return NextResponse.json(
      { error: 'Failed to fetch labels' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { name, color, boardId, cardId, listId } = await request.json();

    if (!name || !color || !boardId) {
      return NextResponse.json(
        { error: 'Name, color and boardId are required' },
        { status: 400 }
      );
    }

    const labelRef = db.collection('boards').doc(boardId).collection('labels').doc();
    const labelData = {
      name,
      color,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await labelRef.set(labelData);

    if (cardId && listId) {
      await db.collection('boards').doc(boardId)
        .collection('lists').doc(listId)
        .collection('cards').doc(cardId)
        .collection('labels').doc(labelRef.id).set({
          assignedAt: new Date().toISOString()
        });
    }

    return NextResponse.json({ id: labelRef.id, ...labelData }, { status: 201 });
  } catch (error) {
    console.error('Error creating label:', error);
    return NextResponse.json(
      { error: 'Failed to create label' },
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

    const { cardId, labelId, boardId, listId } = await request.json();

    if (!cardId || !labelId || !boardId || !listId) {
      return NextResponse.json(
        { error: 'CardId, labelId, boardId, and listId are required' },
        { status: 400 }
      );
    }

    const cardLabelRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('labels').doc(labelId);

    const doc = await cardLabelRef.get();

    if (doc.exists) {
      await cardLabelRef.delete();
      return NextResponse.json({ removed: true });
    } else {
      await cardLabelRef.set({
        assignedAt: new Date().toISOString()
      });
      return NextResponse.json({ added: true });
    }
  } catch (error) {
    console.error('Error toggling label:', error);
    return NextResponse.json(
      { error: 'Failed to toggle label' },
      { status: 500 }
    );
  }
}
