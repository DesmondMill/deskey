import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      firebaseToken?: string;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    firebaseToken?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    firebaseToken?: string;
  }
}
