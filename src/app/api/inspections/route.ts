import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { InspectionType } from '@prisma/client';

// GET /api/inspections - 検査記録一覧取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');
    const type = searchParams.get('type') as InspectionType | null;
    const storeId = searchParams.get('storeId');

    const where: {
      vehicleId?: string;
      type?: InspectionType;
      storeId?: string;
    } = {};
    if (vehicleId) where.vehicleId = vehicleId;
    if (type) where.type = type;
    if (storeId) where.storeId = storeId;

    const inspections = await prisma.inspection.findMany({
      where,
      include: {
        vehicle: true,
        store: true,
        damages: {
          include: {
            photos: true,
          },
        },
      },
      orderBy: {
        completedAt: 'desc',
      },
    });

    return NextResponse.json(inspections);
  } catch (error) {
    console.error('Error fetching inspections:', error);
    return NextResponse.json({ error: 'Failed to fetch inspections' }, { status: 500 });
  }
}

// POST /api/inspections - 検査記録作成
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const inspection = await prisma.inspection.create({
      data: {
        type: body.type,
        vehicleId: body.vehicleId,
        storeId: body.storeId,
        customerName: body.customerName,
        customerEmail: body.customerEmail,
        customerPhone: body.customerPhone,
        staffName: body.staffName,
        odometer: body.odometer,
        fuelLevel: body.fuelLevel,
        isFuelFull: body.isFuelFull,
        signature: body.signature,
        notes: body.notes,
        checklistData: body.checklistData,
        completedAt: new Date(),
      },
      include: {
        vehicle: true,
        store: true,
      },
    });

    // 車両の現在走行距離を更新
    await prisma.vehicle.update({
      where: { id: body.vehicleId },
      data: { currentOdometer: body.odometer },
    });

    return NextResponse.json(inspection, { status: 201 });
  } catch (error) {
    console.error('Error creating inspection:', error);
    return NextResponse.json({ error: 'Failed to create inspection' }, { status: 500 });
  }
}
