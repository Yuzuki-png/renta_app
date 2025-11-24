import { z } from 'zod';

export const StoreCreateSchema = z.object({
  name: z.string().min(1, '店舗名は必須です').max(100, '店舗名は100文字以内で入力してください'),
  postalCode: z
    .string()
    .min(1, '郵便番号は必須です')
    .regex(/^\d{3}-\d{4}$/, '郵便番号の形式が正しくありません（例：123-4567）'),
  address: z.string().min(1, '住所は必須です').max(255, '住所は255文字以内で入力してください'),
  phone: z.string().min(1, '電話番号は必須です').max(20, '電話番号は20文字以内で入力してください'),
  email: z
    .string()
    .email('有効なメールアドレスを入力してください')
    .max(255, 'メールアドレスは255文字以内で入力してください'),
  password: z
    .string()
    .min(8, 'パスワードは8文字以上で入力してください')
    .max(255, 'パスワードは255文字以内で入力してください'),
  businessHours: z.string().max(100, '営業時間は100文字以内で入力してください').optional(),
  closedDays: z.string().max(100, '定休日は100文字以内で入力してください').optional(),
  isActive: z.boolean().default(true),
});

export const StoreUpdateSchema = StoreCreateSchema.partial().omit({ password: true });

export const StorePasswordUpdateSchema = z
  .object({
    currentPassword: z.string().min(1, '現在のパスワードは必須です'),
    newPassword: z
      .string()
      .min(8, 'パスワードは8文字以上で入力してください')
      .max(255, 'パスワードは255文字以内で入力してください'),
    confirmPassword: z.string().min(1, 'パスワード確認は必須です'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'パスワードが一致しません',
    path: ['confirmPassword'],
  });

export const StoreQuerySchema = z.object({
  isActive: z
    .string()
    .transform((val) => val === 'true')
    .optional(),
  search: z.string().optional(),
});

export type StoreCreateInput = z.infer<typeof StoreCreateSchema>;
export type StoreUpdateInput = z.infer<typeof StoreUpdateSchema>;
export type StorePasswordUpdateInput = z.infer<typeof StorePasswordUpdateSchema>;
export type StoreQueryParams = z.infer<typeof StoreQuerySchema>;
