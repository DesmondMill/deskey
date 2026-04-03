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
    const cardId = searchParams.get('cardId');
    const boardId = searchParams.get('boardId');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (cardId && boardId) {
      // Find listId for the card (this is a bit complex in Firestore with this structure)
      // For now, let's assume we can query a collection group if we had a flat activity structure
      // or we just query the card's activities subcollection
      const activitiesSnapshot = await db.collectionGroup('activities')
        .where('cardId', '==', cardId)
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();

      const activities = await Promise.all(activitiesSnapshot.docs.map(async (doc) => {
        const data = doc.data() as any;
        const userDoc = await db.collection('users').doc(data.userId).get();
        return {
          id: doc.id,
          ...data,
          user: { id: userDoc.id, ...userDoc.data() }
        };
      }));

      return NextResponse.json(activities);
    }

    return NextResponse.json([]);
  } catch (error) {
    console.error('Error fetching activities:', error);
    return NextResponse.json(
      { error: 'Failed to fetch activities' },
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

    const { action, details, cardId, boardId, listId } = await request.json();

    if (!action || !cardId || !boardId || !listId) {
      return NextResponse.json(
        { error: 'Action, cardId, boardId, and listId are required' },
        { status: 400 }
      );
    }

    const activityRef = db.collection('boards').doc(boardId)
      .collection('lists').doc(listId)
      .collection('cards').doc(cardId)
      .collection('activities').doc();

    const activityData = {
      action,
      details: details || null,
      cardId,
      userId: session.user.id,
      createdAt: new Date().toISOString(),
    };

    await activityRef.set(activityData);

    const userDoc = await db.collection('users').doc(session.user.id).get();

    return NextResponse.json({
      id: activityRef.id,
      ...activityData,
      user: { id: userDoc.id, ...userDoc.data() }
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating activity:', error);
    return NextResponse.json(
      { error: 'Failed to create activity' },
      { status: 500 }
    );
  }
}
