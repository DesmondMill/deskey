import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getAdminDb } from '@/lib/firebase-admin';

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    if (!db) throw new Error('Database not available');

    const existingUserSnapshot = await db.collection('users').where('email', '==', email).limit(1).get();

    if (!existingUserSnapshot.empty) {
      return NextResponse.json(
        { message: 'User already exists' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const userRef = db.collection('users').doc();
    const userData = {
      email,
      password: hashedPassword,
      name: name || email.split('@')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await userRef.set(userData);

    // Create a default workspace for the new user
    const workspaceRef = db.collection('workspaces').doc();
    await workspaceRef.set({
      name: `${userData.name}'s Workspace`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await workspaceRef.collection('members').doc(userRef.id).set({
      userId: userRef.id,
      role: 'ADMIN',
    });

    return NextResponse.json(
      { message: 'User created successfully', user: { id: userRef.id, email: userData.email } },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Registration error:', error);
    return NextResponse.json(
      { message: 'Something went wrong', error: message },
      { status: 500 }
    );
  }
}
