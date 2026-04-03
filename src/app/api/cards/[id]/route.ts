import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const { searchParams } = new URL(request.url);
    const boardId = searchParams.get('boardId');
    const listId = searchParams.get('listId');

    if (!boardId || !listId) {
      return NextResponse.json({ error: 'boardId and listId are required' }, { status: 400 });
    }

    const cardRef = db.collection('boards').doc(boardId).collection('lists').doc(listId).collection('cards').doc(id);
    const cardDoc = await cardRef.get();

    if (!cardDoc.exists) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 });
    }

    const cardData = cardDoc.data();

    // Fetch card relations
    const labelsSnapshot = await cardRef.collection('labels').get();
    const membersSnapshot = await cardRef.collection('members').get();
    const checklistsSnapshot = await cardRef.collection('checklists').get();
    const commentsSnapshot = await cardRef.collection('comments').orderBy('createdAt', 'desc').get();
    const attachmentsSnapshot = await cardRef.collection('attachments').get();

    const labels = await Promise.all(labelsSnapshot.docs.map(async (clDoc) => {
      const labelDoc = await db.collection('boards').doc(boardId).collection('labels').doc(clDoc.id).get();
      return { id: labelDoc.id, ...labelDoc.data() };
    }));

    const members = await Promise.all(membersSnapshot.docs.map(async (cmDoc) => {
      const userDoc = await db.collection('users').doc(cmDoc.id).get();
      return { id: userDoc.id, ...userDoc.data() };
    }));

    const checklists = await Promise.all(checklistsSnapshot.docs.map(async (chDoc) => {
      const itemsSnapshot = await chDoc.ref.collection('items').orderBy('position', 'asc').get();
      return {
        id: chDoc.id,
        ...chDoc.data(),
        items: itemsSnapshot.docs.map(iDoc => ({ id: iDoc.id, ...iDoc.data() }))
      };
    }));

    const comments = await Promise.all(commentsSnapshot.docs.map(async (coDoc) => {
      const coData = coDoc.data() as any;
      const userDoc = await db.collection('users').doc(coData.userId).get();
      return {
        id: coDoc.id,
        ...coData,
        user: { id: userDoc.id, ...userDoc.data() }
      };
    }));

    const formattedCard = {
      id: cardDoc.id,
      ...cardData,
      labels,
      members,
      checklists,
      comments,
      attachments: attachmentsSnapshot.docs.map(aDoc => ({ id: aDoc.id, ...aDoc.data() }))
    };

    return NextResponse.json(formattedCard);
  } catch (error) {
    console.error('Error fetching card:', error);
    return NextResponse.json(
      { error: 'Failed to fetch card' },
      { status: 500 }
    );
  }
}
