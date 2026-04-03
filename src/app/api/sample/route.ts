import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';

export async function POST() {
  try {
    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    // Create a sample workspace
    const workspaceRef = db.collection('workspaces').doc('workspace-1');
    await workspaceRef.set({
      name: 'Demo Workspace',
      description: 'A workspace for demonstration',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // Create a sample board
    const boardRef = db.collection('boards').doc('board-1');
    await boardRef.set({
      title: 'Product Development Board',
      description: 'Track progress on our product development tasks',
      visibility: 'PRIVATE',
      workspaceId: 'workspace-1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    // Create lists
    const lists = [
      { id: 'list-1', title: 'To Do', position: 0 },
      { id: 'list-2', title: 'In Progress', position: 1 },
      { id: 'list-3', title: 'Done', position: 2 },
    ];

    for (const list of lists) {
      await boardRef.collection('lists').doc(list.id).set({
        title: list.title,
        position: list.position,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ message: 'Sample data created' });
  } catch (error) {
    console.error('Error creating sample data:', error);
    return NextResponse.json(
      { error: 'Failed to create sample data' },
      { status: 500 }
    );
  }
}
