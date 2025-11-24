import { z } from 'zod';
import { VehicleStatus } from '@prisma/client';

export const VehicleCreateSchema = z
  .object({
    storeId: z.string().min(1, '店舗IDは必須です'),
    nickname: z
      .string()
      .min(1, '車両の愛称は必須です')
      .max(50, '愛称は50文字以内で入力してください'),
    make: z
      .string()
      .min(1, 'メーカーは必須です')
      .max(30, 'メーカー名は30文字以内で入力してください'),
    model: z.string().min(1, '車種は必須です').max(30, '車種名は30文字以内で入力してください'),
    licensePlate: z
      .string()
      .min(1, 'ナンバープレートは必須です')
      .max(20, 'ナンバープレートは20文字以内で入力してください'),
    color: z.string().min(1, '車体色は必須です').max(20, '車体色は20文字以内で入力してください'),
    year: z
      .number()
      .min(1900, '年式は1900年以降で入力してください')
      .max(new Date().getFullYear() + 1, '年式が無効です')
      .optional(),
    fuelType: z
      .string()
      .min(1, '燃料タイプは必須です')
      .max(20, '燃料タイプは20文字以内で入力してください'),
    transmission: z
      .string()
      .min(1, 'トランスミッションは必須です')
      .max(20, 'トランスミッションは20文字以内で入力してください'),
    inspectionDate: z.string().datetime('有効な検査日を入力してください'),
    insuranceDate: z.string().datetime('有効な保険期限を入力してください'),
    initialOdometer: z.number().min(0, '初期走行距離は0以上で入力してください'),
    currentOdometer: z.number().min(0, '現在走行距離は0以上で入力してください'),
    status: z.nativeEnum(VehicleStatus).default('AVAILABLE'),
  })
  .refine((data) => data.currentOdometer >= data.initialOdometer, {
    message: '現在走行距離は初期走行距離以上である必要があります',
    path: ['currentOdometer'],
  });

export const VehicleUpdateSchema = VehicleCreateSchema.partial().omit({ storeId: true });

export const VehicleQuerySchema = z.object({
  storeId: z.string().optional(),
  status: z.nativeEnum(VehicleStatus).optional(),
  search: z.string().optional(),
});

export type VehicleCreateInput = z.infer<typeof VehicleCreateSchema>;
export type VehicleUpdateInput = z.infer<typeof VehicleUpdateSchema>;
export type VehicleQueryParams = z.infer<typeof VehicleQuerySchema>;
