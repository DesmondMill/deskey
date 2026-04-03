import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { getAdminAuth, getAdminDb } from './firebase-admin';
import bcrypt from 'bcryptjs';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Please provide email and password');
        }

        const db = getAdminDb();
        if (!db) throw new Error('Database not available');

        const userSnapshot = await db.collection('users').where('email', '==', credentials.email).limit(1).get();
        
        if (userSnapshot.empty) {
          throw new Error('No user found with this email');
        }

        const userDoc = userSnapshot.docs[0];
        const user = { id: userDoc.id, ...userDoc.data() } as any;

        if (!user.password) {
          throw new Error('No password set for this account');
        }

        const isPasswordCorrect = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordCorrect) {
          throw new Error('Incorrect password');
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
        };
      }
    })
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/auth/signin',
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        const db = getAdminDb();
        if (!db) return true;

        const userRef = db.collection('users').doc(user.id);
        const userDoc = await userRef.get();

        if (!userDoc.exists) {
          await userRef.set({
            email: user.email,
            name: user.name,
            avatar: user.image,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });

          // Create default workspace for new Google user
          const workspaceRef = db.collection('workspaces').doc();
          await workspaceRef.set({
            name: `${user.name}'s Workspace`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });

          await workspaceRef.collection('members').doc(user.id).set({
            userId: user.id,
            role: 'ADMIN',
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }

      // Create/Refresh Firebase custom token if we have a user ID
      if (token.id && typeof token.id === 'string') {
        const adminAuth = getAdminAuth();
        if (adminAuth) {
          try {
            const firebaseToken = await adminAuth.createCustomToken(token.id);
            token.firebaseToken = firebaseToken;
          } catch (error) {
            console.error('Error creating Firebase custom token:', error);
          }
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id;
        (session.user as any).firebaseToken = token.firebaseToken;
      }
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET || 'secret',
};
