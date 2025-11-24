import { z } from 'zod';
import { InspectionType, FuelLevel } from '@prisma/client';

export const InspectionCreateSchema = z.object({
  type: z.nativeEnum(InspectionType, {
    message: '有効な点検タイプを選択してください',
  }),
  vehicleId: z.string().min(1, '車両IDは必須です'),
  storeId: z.string().min(1, '店舗IDは必須です'),
  customerName: z
    .string()
    .min(1, '顧客名は必須です')
    .max(100, '顧客名は100文字以内で入力してください'),
  customerEmail: z
    .string()
    .email('有効なメールアドレスを入力してください')
    .max(255, 'メールアドレスは255文字以内で入力してください')
    .optional(),
  customerPhone: z.string().max(20, '電話番号は20文字以内で入力してください').optional(),
  staffName: z
    .string()
    .min(1, 'スタッフ名は必須です')
    .max(100, 'スタッフ名は100文字以内で入力してください'),
  odometer: z.number().min(0, '走行距離は0以上で入力してください'),
  fuelLevel: z.nativeEnum(FuelLevel, {
    message: '有効な燃料レベルを選択してください',
  }),
  isFuelFull: z.boolean().default(false),
  signature: z.string().max(10000, '署名データが大きすぎます').optional(),
  notes: z.string().max(1000, 'メモは1000文字以内で入力してください').optional(),
  checklistData: z.record(z.string(), z.union([z.boolean(), z.string()])).default({}),
});

export const InspectionUpdateSchema = InspectionCreateSchema.partial().omit({
  vehicleId: true,
  storeId: true,
});

export const InspectionQuerySchema = z.object({
  vehicleId: z.string().optional(),
  storeId: z.string().optional(),
  type: z.nativeEnum(InspectionType).optional(),
  customerName: z.string().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
});

export type InspectionCreateInput = z.infer<typeof InspectionCreateSchema>;
export type InspectionUpdateInput = z.infer<typeof InspectionUpdateSchema>;
export type InspectionQueryParams = z.infer<typeof InspectionQuerySchema>;
