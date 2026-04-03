'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { signInWithCustomToken } from 'firebase/auth';
import { auth, getFirebaseAnalytics } from '@/lib/firebase';

export default function FirebaseAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();

  useEffect(() => {
    // Initialize Analytics
    getFirebaseAnalytics();

    if (session?.user?.firebaseToken) {
      signInWithCustomToken(auth, session.user.firebaseToken).catch((error) => {
        console.error('Error signing in with Firebase custom token:', error);
      });
    }
  }, [session]);

  return <>{children}</>;
}
