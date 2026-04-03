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

    const boardRef = db.collection('boards').doc(id);
    const boardDoc = await boardRef.get();

    if (!boardDoc.exists) {
      return NextResponse.json({ error: 'Board not found' }, { status: 404 });
    }

    const boardData = boardDoc.data();

    // Check if user is a member
    const memberDoc = await boardRef.collection('members').doc(session.user.id).get();
    if (!memberDoc.exists) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch lists, cards, members, labels
    const listsSnapshot = await boardRef.collection('lists').orderBy('position', 'asc').get();
    const lists = await Promise.all(listsSnapshot.docs.map(async (lDoc: any) => {
      const lData = lDoc.data();
      const cardsSnapshot = await lDoc.ref.collection('cards').orderBy('position', 'asc').get();
      const cards = await Promise.all(cardsSnapshot.docs.map(async (cDoc: any) => {
        const cData = cDoc.data();
        
        // Fetch card relations
        const labelsSnapshot = await cDoc.ref.collection('labels').get();
        const membersSnapshot = await cDoc.ref.collection('members').get();
        const checklistsSnapshot = await cDoc.ref.collection('checklists').get();
        const commentsSnapshot = await cDoc.ref.collection('comments').orderBy('createdAt', 'desc').get();
        const attachmentsSnapshot = await cDoc.ref.collection('attachments').get();

        const labels = await Promise.all(labelsSnapshot.docs.map(async (clDoc: any) => {
          const labelDoc = await boardRef.collection('labels').doc(clDoc.id).get();
          return { id: labelDoc.id, ...labelDoc.data() };
        }));

        const members = await Promise.all(membersSnapshot.docs.map(async (cmDoc: any) => {
          const userDoc = await db.collection('users').doc(cmDoc.id).get();
          return { id: userDoc.id, ...userDoc.data() };
        }));

        const checklists = await Promise.all(checklistsSnapshot.docs.map(async (chDoc: any) => {
          const itemsSnapshot = await chDoc.ref.collection('items').orderBy('position', 'asc').get();
          return {
            id: chDoc.id,
            ...chDoc.data(),
            items: itemsSnapshot.docs.map((iDoc: any) => ({ id: iDoc.id, ...iDoc.data() }))
          };
        }));

        const comments = await Promise.all(commentsSnapshot.docs.map(async (coDoc: any) => {
          const coData = coDoc.data() as any;
          const userDoc = await db.collection('users').doc(coData.userId).get();
          return {
            id: coDoc.id,
            ...coData,
            user: { id: userDoc.id, ...userDoc.data() }
          };
        }));

        return {
          id: cDoc.id,
          ...cData,
          labels,
          members,
          checklists,
          comments,
          attachments: attachmentsSnapshot.docs.map((aDoc: any) => ({ id: aDoc.id, ...aDoc.data() }))
        };
      }));

      return {
        id: lDoc.id,
        ...lData,
        cards
      };
    }));

    const membersSnapshot = await boardRef.collection('members').get();
    const members = await Promise.all(membersSnapshot.docs.map(async (mDoc: any) => {
      const mData = mDoc.data() as any;
      const userDoc = await db.collection('users').doc(mData.userId).get();
      return {
        ...mData,
        id: mDoc.id,
        user: { id: userDoc.id, ...userDoc.data() }
      };
    }));

    const labelsSnapshot = await boardRef.collection('labels').get();
    const labels = labelsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    const formattedBoard = {
      id: boardDoc.id,
      ...boardData,
      lists,
      members,
      labels,
      isStarred: memberDoc.data()?.isStarred || false,
    };

    return NextResponse.json(formattedBoard);
  } catch (error) {
    console.error('Error fetching board:', error);
    return NextResponse.json(
      { error: 'Failed to fetch board' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { isStarred } = await request.json();

    if (isStarred === undefined) {
      return NextResponse.json({ error: 'isStarred is required' }, { status: 400 });
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    await db.collection('boards').doc(id).collection('members').doc(session.user.id).update({
      isStarred,
      updatedAt: new Date().toISOString()
    });

    return NextResponse.json({ success: true, isStarred });
  } catch (error) {
    console.error('Error updating board star:', error);
    return NextResponse.json(
      { error: 'Failed to update board star' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { title, description, visibility, background } = await request.json();

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const boardRef = db.collection('boards').doc(id);
    const updates = {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(visibility && { visibility }),
      ...(background !== undefined && { background }),
      updatedAt: new Date().toISOString()
    };

    await boardRef.update(updates);

    return NextResponse.json({ id, ...updates });
  } catch (error) {
    console.error('Error updating board:', error);
    return NextResponse.json(
      { error: 'Failed to update board' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const memberDoc = await db.collection('boards').doc(id).collection('members').doc(session.user.id).get();

    if (!memberDoc.exists || memberDoc.data()?.role !== 'OWNER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await db.collection('boards').doc(id).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting board:', error);
    return NextResponse.json(
      { error: 'Failed to delete board' },
      { status: 500 }
    );
  }
}
