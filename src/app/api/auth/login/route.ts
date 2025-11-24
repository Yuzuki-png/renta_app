import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'メールアドレスとパスワードが必要です' }, { status: 400 });
    }

    // 店舗情報をメールアドレスで検索
    const store = await prisma.store.findUnique({
      where: {
        email: email,
      },
    });

    if (!store) {
      return NextResponse.json(
        { error: 'メールアドレスまたはパスワードが間違っています' },
        { status: 401 }
      );
    }

    // パスワードの確認（現在は平文比較、本番環境ではハッシュ化必須）
    if (store.password !== password) {
      return NextResponse.json(
        { error: 'メールアドレスまたはパスワードが間違っています' },
        { status: 401 }
      );
    }

    // アカウントが有効かチェック
    if (!store.isActive) {
      return NextResponse.json(
        { error: 'アカウントが無効です。管理者にお問い合わせください' },
        { status: 403 }
      );
    }

    // 認証成功 - 店舗情報を返す（パスワードは除外）
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...storeData } = store;

    return NextResponse.json({
      success: true,
      store: storeData,
      message: 'ログインに成功しました',
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'サーバーエラーが発生しました' }, { status: 500 });
  }
}
