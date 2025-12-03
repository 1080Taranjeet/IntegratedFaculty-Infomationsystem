// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import User from '@/app/lib/db/models/User';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/app/lib/db/mongoose';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const { email, password } = loginSchema.parse(credentials);

        await connectDB();
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) return null;

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return null;

        if (!user.isApproved) throw new Error('PENDING_APPROVAL');

        return { id: user._id.toString(), email: user.email, role: user.role, isApproved: user.isApproved };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }: { token: any; user?: { id: string; role: string; isApproved: boolean } }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.isApproved = user.isApproved;
      }
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.isApproved = token.isApproved;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
  },
  session: {
    strategy: 'jwt' as const,
  },
  secret: process.env.NEXTAUTH_SECRET,
};

// ✅ Named exports for App Router
export const GET = NextAuth(authOptions);
export const POST = NextAuth(authOptions);
