import { z } from 'zod';
import { VehicleStatus } from '@prisma/client';

export const VehicleStatusUpdateSchema = z.object({
  status: z.nativeEnum(VehicleStatus, {
    message: '有効な車両ステータスを選択してください',
  }),
});

export type VehicleStatusUpdateInput = z.infer<typeof VehicleStatusUpdateSchema>;
