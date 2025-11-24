import { prisma } from '@/lib/prisma';
import { NotFoundError } from '@/lib/api-error';
import type {
  DamageCreateInput,
  DamageUpdateInput,
  DamageQueryParams,
} from '@/lib/validations/damage';

export async function getAllDamages(params: DamageQueryParams) {
  const where: {
    vehicleId?: string;
    inspectionId?: string;
    isExisting?: boolean;
  } = {};

  if (params.vehicleId) where.vehicleId = params.vehicleId;
  if (params.inspectionId) where.inspectionId = params.inspectionId;
  if (params.isExisting !== undefined) where.isExisting = params.isExisting;

  return prisma.damage.findMany({
    where,
    include: {
      photos: true,
      vehicle: {
        select: {
          id: true,
          nickname: true,
          licensePlate: true,
        },
      },
      inspection: {
        select: {
          id: true,
          type: true,
          customerName: true,
          completedAt: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getDamageById(id: string) {
  const damage = await prisma.damage.findUnique({
    where: { id },
    include: {
      photos: true,
      vehicle: {
        select: {
          id: true,
          nickname: true,
          licensePlate: true,
          make: true,
          model: true,
        },
      },
      inspection: {
        select: {
          id: true,
          type: true,
          customerName: true,
          staffName: true,
          completedAt: true,
        },
      },
    },
  });

  if (!damage) {
    throw new NotFoundError('損傷記録');
  }

  return damage;
}

export async function createDamage(data: DamageCreateInput) {
  // 車両の存在確認
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: data.vehicleId },
  });
  if (!vehicle) {
    throw new NotFoundError('車両');
  }

  // 点検記録の存在確認（指定されている場合）
  if (data.inspectionId) {
    const inspection = await prisma.inspection.findUnique({
      where: { id: data.inspectionId },
    });
    if (!inspection) {
      throw new NotFoundError('点検記録');
    }
  }

  return prisma.damage.create({
    data,
    include: {
      photos: true,
      vehicle: {
        select: {
          id: true,
          nickname: true,
          licensePlate: true,
        },
      },
      inspection: {
        select: {
          id: true,
          type: true,
          customerName: true,
          completedAt: true,
        },
      },
    },
  });
}

export async function updateDamage(id: string, data: DamageUpdateInput) {
  // 損傷記録の存在確認
  await getDamageById(id);

  return prisma.damage.update({
    where: { id },
    data,
    include: {
      photos: true,
      vehicle: {
        select: {
          id: true,
          nickname: true,
          licensePlate: true,
        },
      },
      inspection: {
        select: {
          id: true,
          type: true,
          customerName: true,
          completedAt: true,
        },
      },
    },
  });
}

export async function deleteDamage(id: string) {
  // 損傷記録の存在確認
  await getDamageById(id);

  return prisma.damage.delete({
    where: { id },
  });
}

export async function getDamagesByVehicle(vehicleId: string) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
  });
  if (!vehicle) {
    throw new NotFoundError('車両');
  }

  return prisma.damage.findMany({
    where: { vehicleId },
    include: {
      photos: true,
      inspection: {
        select: {
          id: true,
          type: true,
          customerName: true,
          completedAt: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}
