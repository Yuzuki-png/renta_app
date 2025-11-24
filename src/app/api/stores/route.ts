import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

// GET /api/stores - 店舗一覧取得 or 特定店舗取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get('id');

    if (storeId) {
      // 特定の店舗を取得
      const store = await prisma.store.findUnique({
        where: { id: storeId },
        include: {
          _count: {
            select: {
              vehicles: true,
              inspections: true,
            },
          },
        },
      });

      if (!store) {
        return NextResponse.json({ error: 'Store not found' }, { status: 404 });
      }

      return NextResponse.json(store);
    } else {
      // 全店舗を取得
      const stores = await prisma.store.findMany({
        include: {
          _count: {
            select: {
              vehicles: true,
              inspections: true,
            },
          },
        },
      });

      return NextResponse.json(stores);
    }
  } catch (error) {
    console.error('Error fetching stores:', error);
    return NextResponse.json({ error: 'Failed to fetch stores' }, { status: 500 });
  }
}

// POST /api/stores - 店舗作成
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // パスワードをハッシュ化
    const hashedPassword = await bcrypt.hash(body.password, 12);

    const store = await prisma.store.create({
      data: {
        name: body.name,
        postalCode: body.postalCode,
        address: body.address,
        phone: body.phone,
        email: body.email,
        password: hashedPassword,
        businessHours: body.businessHours,
        closedDays: body.closedDays,
      },
    });

    return NextResponse.json(store, { status: 201 });
  } catch (error) {
    console.error('Error creating store:', error);
    return NextResponse.json({ error: 'Failed to create store' }, { status: 500 });
  }
}
