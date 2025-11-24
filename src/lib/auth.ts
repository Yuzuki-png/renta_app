import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('メールアドレスとパスワードが必要です');
        }

        try {
          // 店舗情報をメールアドレスで検索
          const store = await prisma.store.findUnique({
            where: {
              email: credentials.email,
            },
          });

          if (!store) {
            throw new Error('メールアドレスまたはパスワードが間違っています');
          }

          // アカウントが有効かチェック
          if (!store.isActive) {
            throw new Error('アカウントが無効です。管理者にお問い合わせください');
          }

          // パスワード照合
          const isPasswordValid = await bcrypt.compare(credentials.password, store.password);
          if (!isPasswordValid) {
            throw new Error('メールアドレスまたはパスワードが間違っています');
          }

          // 認証成功 - ユーザー情報を返す
          return {
            id: store.id,
            email: store.email,
            name: store.name,
            image: null,
            storeData: {
              id: store.id,
              name: store.name,
              postalCode: store.postalCode,
              address: store.address,
              phone: store.phone,
              email: store.email,
              businessHours: store.businessHours,
              closedDays: store.closedDays,
              isActive: store.isActive,
            },
          };
        } catch (error) {
          console.error('Authentication error:', error);
          throw error;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // ログイン時にユーザー情報をトークンに保存
      if (user && 'storeData' in user) {
        token.storeData = user.storeData;
      }
      return token;
    },
    async session({ session, token }) {
      // セッションに店舗情報を含める
      if (token.storeData) {
        (session as { storeData?: unknown }).storeData = token.storeData;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24時間
  },
  jwt: {
    maxAge: 24 * 60 * 60, // 24時間
  },
  secret: process.env.NEXTAUTH_SECRET,
};
