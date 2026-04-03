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

    // Find workspaces where user is a member
    const memberSnapshots = await db.collectionGroup('members').where('userId', '==', session.user.id).get();
    
    const workspaces = await Promise.all(memberSnapshots.docs.map(async (doc: any) => {
      const workspaceRef = doc.ref.parent.parent;
      if (!workspaceRef) return null;
      
      const workspaceDoc = await workspaceRef.get();
      const workspaceData = workspaceDoc.data();
      
      const membersSnapshot = await workspaceRef.collection('members').get();
      const members = await Promise.all(membersSnapshot.docs.map(async (mDoc: any) => {
        const mData = mDoc.data();
        const userDoc = await db.collection('users').doc(mData.userId).get();
        return {
          ...mData,
          id: mDoc.id,
          user: { id: userDoc.id, ...userDoc.data() }
        };
      }));

      return {
        id: workspaceDoc.id,
        ...workspaceData,
        members
      };
    }));

    return NextResponse.json(workspaces.filter(w => w !== null));
  } catch (error) {
    console.error('Error fetching workspaces:', error);
    return NextResponse.json(
      { error: 'Failed to fetch workspaces' },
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

    const { name, description } = await request.json();

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    const workspaceRef = db.collection('workspaces').doc();
    const workspaceData = {
      name,
      description: description || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await workspaceRef.set(workspaceData);

    await workspaceRef.collection('members').doc(session.user.id).set({
      userId: session.user.id,
      role: 'ADMIN'
    });

    return NextResponse.json({ id: workspaceRef.id, ...workspaceData }, { status: 201 });
  } catch (error) {
    console.error('Error creating workspace:', error);
    return NextResponse.json(
      { error: 'Failed to create workspace' },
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

    const { id, name, description } = await request.json();

    const memberDoc = await db.collection('workspaces').doc(id).collection('members').doc(session.user.id).get();

    if (!memberDoc.exists || memberDoc.data()?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const workspaceRef = db.collection('workspaces').doc(id);
    const updates = {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      updatedAt: new Date().toISOString(),
    };

    await workspaceRef.update(updates);

    return NextResponse.json({ id, ...updates });
  } catch (error) {
    console.error('Error updating workspace:', error);
    return NextResponse.json(
      { error: 'Failed to update workspace' },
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

    if (!id) {
      return NextResponse.json(
        { error: 'Workspace ID is required' },
        { status: 400 }
      );
    }

    const memberDoc = await db.collection('workspaces').doc(id).collection('members').doc(session.user.id).get();

    if (!memberDoc.exists || memberDoc.data()?.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await db.collection('workspaces').doc(id).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting workspace:', error);
    return NextResponse.json(
      { error: 'Failed to delete workspace' },
      { status: 500 }
    );
  }
}
