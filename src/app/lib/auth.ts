import { getServerSession } from 'next-auth';
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import User from '@/app/lib/db/models/User'; // ✅ Use your actual path
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectDB } from '@/app/lib/db/mongoose';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          const { email, password } = loginSchema.parse(credentials);
          
          await connectDB();
          const user = await User.findOne({ email: email.toLowerCase().trim() });
          
          if (!user) {
            return null;
          }

          const isValid = await bcrypt.compare(password, user.password);
          if (!isValid) {
            return null;
          }

          if (!user.isApproved) {
            throw new Error('PENDING_APPROVAL');
          }

          return {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
            isApproved: user.isApproved,
          };
        } catch (error) {
          if (error instanceof Error && error.message === 'PENDING_APPROVAL') {
            throw error;
          }
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.isApproved = user.isApproved;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.role = token.role as 'admin' | 'teacher';
        session.user.isApproved = token.isApproved as boolean;
        session.user.id = token.sub as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const auth = () => getServerSession(authOptions);
export { signIn, signOut } from 'next-auth/react';