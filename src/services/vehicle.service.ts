import { prisma } from '@/lib/prisma';
import { NotFoundError, ConflictError } from '@/lib/api-error';
import type {
  VehicleCreateInput,
  VehicleUpdateInput,
  VehicleQueryParams,
} from '@/lib/validations/vehicle';
import { Prisma, VehicleStatus } from '@prisma/client';

export async function getAllVehicles(params: VehicleQueryParams) {
  const where: Prisma.VehicleWhereInput = {};

  if (params.storeId) where.storeId = params.storeId;
  if (params.status) where.status = params.status;
  if (params.search) {
    where.OR = [
      { nickname: { contains: params.search, mode: 'insensitive' } },
      { make: { contains: params.search, mode: 'insensitive' } },
      { model: { contains: params.search, mode: 'insensitive' } },
      { licensePlate: { contains: params.search, mode: 'insensitive' } },
    ];
  }

  return prisma.vehicle.findMany({
    where,
    include: {
      store: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          damages: true,
          inspections: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getVehicleById(id: string) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      store: {
        select: {
          id: true,
          name: true,
          phone: true,
          address: true,
        },
      },
      damages: {
        include: {
          photos: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      },
      photos: {
        orderBy: {
          createdAt: 'desc',
        },
      },
      inspections: {
        select: {
          id: true,
          type: true,
          customerName: true,
          odometer: true,
          completedAt: true,
        },
        orderBy: {
          completedAt: 'desc',
        },
        take: 10,
      },
    },
  });

  if (!vehicle) {
    throw new NotFoundError('車両');
  }

  return vehicle;
}

export async function createVehicle(data: VehicleCreateInput) {
  // 店舗の存在確認
  const store = await prisma.store.findUnique({
    where: { id: data.storeId },
  });
  if (!store) {
    throw new NotFoundError('店舗');
  }

  // ナンバープレートの重複チェック
  const existingVehicle = await prisma.vehicle.findUnique({
    where: { licensePlate: data.licensePlate },
  });
  if (existingVehicle) {
    throw new ConflictError('このナンバープレートは既に登録されています');
  }

  // 日付文字列をDateオブジェクトに変換
  const createData = {
    ...data,
    inspectionDate: new Date(data.inspectionDate),
    insuranceDate: new Date(data.insuranceDate),
  };

  return prisma.vehicle.create({
    data: createData,
    include: {
      store: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

export async function updateVehicle(id: string, data: VehicleUpdateInput) {
  // 車両の存在確認
  await getVehicleById(id);

  // ナンバープレートの重複チェック（変更する場合）
  if (data.licensePlate) {
    const existingVehicle = await prisma.vehicle.findFirst({
      where: {
        licensePlate: data.licensePlate,
        NOT: { id },
      },
    });
    if (existingVehicle) {
      throw new ConflictError('このナンバープレートは既に登録されています');
    }
  }

  // 日付文字列をDateオブジェクトに変換
  const updateData: Record<string, unknown> = { ...data };
  if (data.inspectionDate) {
    updateData.inspectionDate = new Date(data.inspectionDate);
  }
  if (data.insuranceDate) {
    updateData.insuranceDate = new Date(data.insuranceDate);
  }

  return prisma.vehicle.update({
    where: { id },
    data: updateData,
    include: {
      store: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

export async function deleteVehicle(id: string) {
  // 車両の存在確認
  await getVehicleById(id);

  // 関連する点検記録があるかチェック
  const inspectionCount = await prisma.inspection.count({
    where: { vehicleId: id },
  });
  if (inspectionCount > 0) {
    throw new ConflictError('点検記録が存在するため、この車両は削除できません');
  }

  return prisma.vehicle.delete({
    where: { id },
  });
}

export async function updateVehicleStatus(id: string, status: VehicleStatus) {
  // 車両の存在確認
  await getVehicleById(id);

  return prisma.vehicle.update({
    where: { id },
    data: { status },
    include: {
      store: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
}

export async function getVehiclesByStore(storeId: string) {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
  });
  if (!store) {
    throw new NotFoundError('店舗');
  }

  return prisma.vehicle.findMany({
    where: { storeId },
    include: {
      _count: {
        select: {
          damages: true,
          inspections: true,
        },
      },
    },
    orderBy: {
      nickname: 'asc',
    },
  });
}
