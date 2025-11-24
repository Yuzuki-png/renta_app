import { z } from 'zod';
import { DamageType, DamageSize } from '@prisma/client';

export const DamageCreateSchema = z.object({
  vehicleId: z.string().min(1, '車両IDは必須です'),
  inspectionId: z.string().optional(),
  positionX: z.number().min(0).max(100, 'X座標は0-100の範囲で指定してください'),
  positionY: z.number().min(0).max(100, 'Y座標は0-100の範囲で指定してください'),
  type: z.nativeEnum(DamageType, {
    message: '有効な損傷タイプを選択してください',
  }),
  size: z.nativeEnum(DamageSize, {
    message: '有効な損傷サイズを選択してください',
  }),
  description: z
    .string()
    .min(1, '損傷の説明は必須です')
    .max(500, '説明は500文字以内で入力してください'),
  isExisting: z.boolean().default(false),
});

export const DamageUpdateSchema = DamageCreateSchema.partial().omit({ vehicleId: true });

export const DamageQuerySchema = z.object({
  vehicleId: z.string().optional(),
  inspectionId: z.string().optional(),
  isExisting: z
    .string()
    .transform((val) => val === 'true')
    .optional(),
});

export type DamageCreateInput = z.infer<typeof DamageCreateSchema>;
export type DamageUpdateInput = z.infer<typeof DamageUpdateSchema>;
export type DamageQueryParams = z.infer<typeof DamageQuerySchema>;
