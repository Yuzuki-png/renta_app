import { prisma } from '@/lib/prisma';
import { NotFoundError } from '@/lib/api-error';
import type {
  InspectionCreateInput,
  InspectionUpdateInput,
  InspectionQueryParams,
} from '@/lib/validations/inspection';
import { Prisma } from '@prisma/client';

export async function getAllInspections(params: InspectionQueryParams) {
  const where: Prisma.InspectionWhereInput = {};

  if (params.vehicleId) where.vehicleId = params.vehicleId;
  if (params.storeId) where.storeId = params.storeId;
  if (params.type) where.type = params.type;
  if (params.customerName) {
    where.customerName = { contains: params.customerName, mode: 'insensitive' };
  }
  if (params.dateFrom || params.dateTo) {
    where.completedAt = {};
    if (params.dateFrom) where.completedAt.gte = new Date(params.dateFrom);
    if (params.dateTo) where.completedAt.lte = new Date(params.dateTo);
  }

  return prisma.inspection.findMany({
    where,
    include: {
      vehicle: {
        select: {
          id: true,
          nickname: true,
          licensePlate: true,
          make: true,
          model: true,
        },
      },
      store: {
        select: {
          id: true,
          name: true,
        },
      },
      damages: {
        select: {
          id: true,
          type: true,
          size: true,
          description: true,
          isExisting: true,
        },
      },
      _count: {
        select: {
          damages: true,
        },
      },
    },
    orderBy: {
      completedAt: 'desc',
    },
  });
}

export async function getInspectionById(id: string) {
  const inspection = await prisma.inspection.findUnique({
    where: { id },
    include: {
      vehicle: {
        include: {
          store: {
            select: {
              id: true,
              name: true,
              phone: true,
              address: true,
            },
          },
        },
      },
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
          createdAt: 'asc',
        },
      },
    },
  });

  if (!inspection) {
    throw new NotFoundError('点検記録');
  }

  return inspection;
}

export async function createInspection(data: InspectionCreateInput) {
  // 車両の存在確認
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: data.vehicleId },
  });
  if (!vehicle) {
    throw new NotFoundError('車両');
  }

  // 店舗の存在確認
  const store = await prisma.store.findUnique({
    where: { id: data.storeId },
  });
  if (!store) {
    throw new NotFoundError('店舗');
  }

  const createData = {
    ...data,
    completedAt: new Date(),
  };

  return prisma.inspection.create({
    data: createData,
    include: {
      vehicle: {
        select: {
          id: true,
          nickname: true,
          licensePlate: true,
        },
      },
      store: {
        select: {
          id: true,
          name: true,
        },
      },
      damages: true,
    },
  });
}

export async function updateInspection(id: string, data: InspectionUpdateInput) {
  // 点検記録の存在確認
  await getInspectionById(id);

  return prisma.inspection.update({
    where: { id },
    data,
    include: {
      vehicle: {
        select: {
          id: true,
          nickname: true,
          licensePlate: true,
        },
      },
      store: {
        select: {
          id: true,
          name: true,
        },
      },
      damages: true,
    },
  });
}

export async function deleteInspection(id: string) {
  // 点検記録の存在確認
  await getInspectionById(id);

  return prisma.inspection.delete({
    where: { id },
  });
}

export async function getInspectionsByVehicle(vehicleId: string) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id: vehicleId },
  });
  if (!vehicle) {
    throw new NotFoundError('車両');
  }

  return prisma.inspection.findMany({
    where: { vehicleId },
    include: {
      store: {
        select: {
          id: true,
          name: true,
        },
      },
      damages: {
        select: {
          id: true,
          type: true,
          size: true,
          description: true,
          isExisting: true,
        },
      },
    },
    orderBy: {
      completedAt: 'desc',
    },
  });
}

export async function getInspectionsByStore(storeId: string) {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
  });
  if (!store) {
    throw new NotFoundError('店舗');
  }

  return prisma.inspection.findMany({
    where: { storeId },
    include: {
      vehicle: {
        select: {
          id: true,
          nickname: true,
          licensePlate: true,
        },
      },
      damages: {
        select: {
          id: true,
          type: true,
          size: true,
          description: true,
          isExisting: true,
        },
      },
    },
    orderBy: {
      completedAt: 'desc',
    },
  });
}
