import { prisma } from '@/lib/prisma';
import { NotFoundError, ConflictError, UnauthorizedError } from '@/lib/api-error';
import type {
  StoreCreateInput,
  StoreUpdateInput,
  StorePasswordUpdateInput,
  StoreQueryParams,
} from '@/lib/validations/store';
import { Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';

export async function getAllStores(params: StoreQueryParams) {
  const where: Prisma.StoreWhereInput = {};

  if (params.isActive !== undefined) where.isActive = params.isActive;
  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: 'insensitive' } },
      { email: { contains: params.search, mode: 'insensitive' } },
      { address: { contains: params.search, mode: 'insensitive' } },
    ];
  }

  return prisma.store.findMany({
    where,
    select: {
      id: true,
      name: true,
      postalCode: true,
      address: true,
      phone: true,
      email: true,
      businessHours: true,
      closedDays: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          vehicles: true,
          inspections: true,
          checklistItems: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getStoreById(id: string) {
  const store = await prisma.store.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      postalCode: true,
      address: true,
      phone: true,
      email: true,
      businessHours: true,
      closedDays: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      vehicles: {
        select: {
          id: true,
          nickname: true,
          licensePlate: true,
          status: true,
        },
        orderBy: {
          nickname: 'asc',
        },
      },
      checklistItems: {
        where: { isActive: true },
        orderBy: {
          order: 'asc',
        },
      },
      _count: {
        select: {
          vehicles: true,
          inspections: true,
          checklistItems: true,
        },
      },
    },
  });

  if (!store) {
    throw new NotFoundError('店舗');
  }

  return store;
}

export async function createStore(data: StoreCreateInput) {
  // メールアドレスの重複チェック
  const existingStore = await prisma.store.findUnique({
    where: { email: data.email },
  });
  if (existingStore) {
    throw new ConflictError('このメールアドレスは既に登録されています');
  }

  // パスワードのハッシュ化
  const hashedPassword = await bcrypt.hash(data.password, 12);

  const createData = {
    ...data,
    password: hashedPassword,
  };

  const store = await prisma.store.create({
    data: createData,
    select: {
      id: true,
      name: true,
      postalCode: true,
      address: true,
      phone: true,
      email: true,
      businessHours: true,
      closedDays: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return store;
}

export async function updateStore(id: string, data: StoreUpdateInput) {
  // 店舗の存在確認
  await getStoreById(id);

  // メールアドレスの重複チェック（変更する場合）
  if (data.email) {
    const existingStore = await prisma.store.findFirst({
      where: {
        email: data.email,
        NOT: { id },
      },
    });
    if (existingStore) {
      throw new ConflictError('このメールアドレスは既に登録されています');
    }
  }

  return prisma.store.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      postalCode: true,
      address: true,
      phone: true,
      email: true,
      businessHours: true,
      closedDays: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function updateStorePassword(id: string, data: StorePasswordUpdateInput) {
  // 店舗の存在確認と現在のパスワード取得
  const store = await prisma.store.findUnique({
    where: { id },
    select: {
      id: true,
      password: true,
    },
  });

  if (!store) {
    throw new NotFoundError('店舗');
  }

  // 現在のパスワード確認
  const isCurrentPasswordValid = await bcrypt.compare(data.currentPassword, store.password);
  if (!isCurrentPasswordValid) {
    throw new UnauthorizedError('現在のパスワードが正しくありません');
  }

  // 新しいパスワードのハッシュ化
  const hashedNewPassword = await bcrypt.hash(data.newPassword, 12);

  return prisma.store.update({
    where: { id },
    data: {
      password: hashedNewPassword,
    },
    select: {
      id: true,
      email: true,
      updatedAt: true,
    },
  });
}

export async function deleteStore(id: string) {
  // 店舗の存在確認
  await getStoreById(id);

  // 関連する車両があるかチェック
  const vehicleCount = await prisma.vehicle.count({
    where: { storeId: id },
  });
  if (vehicleCount > 0) {
    throw new ConflictError('車両が登録されているため、この店舗は削除できません');
  }

  return prisma.store.delete({
    where: { id },
  });
}

export async function toggleStoreActive(id: string) {
  const store = await prisma.store.findUnique({
    where: { id },
    select: { id: true, isActive: true },
  });

  if (!store) {
    throw new NotFoundError('店舗');
  }

  return prisma.store.update({
    where: { id },
    data: {
      isActive: !store.isActive,
    },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      updatedAt: true,
    },
  });
}

export async function authenticateStore(email: string, password: string) {
  const store = await prisma.store.findUnique({
    where: { email },
  });

  if (!store) {
    throw new UnauthorizedError('メールアドレスまたはパスワードが間違っています');
  }

  if (!store.isActive) {
    throw new UnauthorizedError('アカウントが無効です。管理者にお問い合わせください');
  }

  const isPasswordValid = await bcrypt.compare(password, store.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError('メールアドレスまたはパスワードが間違っています');
  }

  return {
    id: store.id,
    email: store.email,
    name: store.name,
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
}
