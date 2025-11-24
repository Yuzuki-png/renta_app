import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

interface ExtendedSession {
  storeData?: {
    id: string;
  };
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    const extendedSession = session as ExtendedSession;

    if (!extendedSession?.storeData?.id) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const storeId = extendedSession.storeData.id;
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    // 全店舗共通の項目 + 店舗固有の項目を取得
    const whereClause = {
      isActive: true,
      OR: [
        { storeId: null }, // 全店舗共通
        { storeId: storeId }, // 店舗固有
      ],
      ...(category && { category }),
    };

    const checklistItems = await prisma.checklistItem.findMany({
      where: whereClause,
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        label: true,
        description: true,
        icon: true,
        category: true,
        order: true,
        storeId: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: checklistItems,
    });
  } catch (error) {
    console.error('チェックリスト項目取得エラー:', error);

    return NextResponse.json(
      { success: false, error: 'チェックリスト項目の取得に失敗しました' },
      { status: 500 }
    );
  }
}
