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
    const workspaceId = searchParams.get('workspaceId');

    let query: any = db.collectionGroup('members').where('userId', '==', session.user.id);
    const memberSnapshots = await query.get();
    
    const boards = await Promise.all(memberSnapshots.docs.map(async (doc: any) => {
      const boardRef = doc.ref.parent.parent;
      if (!boardRef || boardRef.parent.id !== 'boards') return null;
      
      const boardDoc = await boardRef.get();
      const boardData = boardDoc.data();
      
      if (workspaceId && boardData?.workspaceId !== workspaceId) return null;

      const membersSnapshot = await boardRef.collection('members').get();
      const members = await Promise.all(membersSnapshot.docs.map(async (mDoc: any) => {
        const mData = mDoc.data();
        const userDoc = await db.collection('users').doc(mData.userId).get();
        return {
          ...mData,
          id: mDoc.id,
          user: { id: userDoc.id, ...userDoc.data() }
        };
      }));

      const currentUserMember = members.find(m => m.userId === session.user.id);

      return {
        id: boardDoc.id,
        ...boardData,
        members,
        isStarred: currentUserMember?.isStarred || false,
      };
    }));

    return NextResponse.json(boards.filter(b => b !== null).sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  } catch (error) {
    console.error('Error fetching boards:', error);
    return NextResponse.json(
      { error: 'Failed to fetch boards' },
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

    const { title, description, workspaceId, visibility = 'PRIVATE', background } = await request.json();

    if (!title || !workspaceId) {
      return NextResponse.json(
        { error: 'Title and workspaceId are required' },
        { status: 400 }
      );
    }

    const boardRef = db.collection('boards').doc();
    const boardData = {
      title,
      description: description || null,
      workspaceId,
      visibility,
      background: background || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await boardRef.set(boardData);

    await boardRef.collection('members').doc(session.user.id).set({
      userId: session.user.id,
      role: 'OWNER',
      isStarred: false
    });

    const userDoc = await db.collection('users').doc(session.user.id).get();

    return NextResponse.json({
      id: boardRef.id,
      ...boardData,
      lists: [],
      members: [{
        userId: session.user.id,
        role: 'OWNER',
        isStarred: false,
        user: { id: userDoc.id, ...userDoc.data() }
      }]
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating board:', error);
    return NextResponse.json(
      { error: 'Failed to create board' },
      { status: 500 }
    );
  }
}
