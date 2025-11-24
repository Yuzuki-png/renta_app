import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'メールアドレスは必須です')
    .email('正しいメールアドレスを入力してください'),
  password: z
    .string()
    .min(1, 'パスワードは必須です')
    .min(6, 'パスワードは6文字以上で入力してください'),
});

export const signUpSchema = z
  .object({
    storeName: z
      .string()
      .min(1, '店舗名は必須です')
      .min(2, '店舗名は2文字以上で入力してください')
      .max(100, '店舗名は100文字以内で入力してください'),
    email: z
      .string()
      .min(1, 'メールアドレスは必須です')
      .email('正しいメールアドレスを入力してください'),
    password: z
      .string()
      .min(1, 'パスワードは必須です')
      .min(8, 'パスワードは8文字以上で入力してください')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'パスワードは大文字、小文字、数字を含む必要があります'
      ),
    confirmPassword: z.string().min(1, 'パスワード確認は必須です'),
    postalCode: z
      .string()
      .min(1, '郵便番号は必須です')
      .regex(/^\d{3}-\d{4}$/, '郵便番号は000-0000の形式で入力してください'),
    address: z
      .string()
      .min(1, '住所は必須です')
      .min(5, '住所は5文字以上で入力してください')
      .max(200, '住所は200文字以内で入力してください'),
    phone: z
      .string()
      .min(1, '電話番号は必須です')
      .regex(
        /^(\d{2,4}-\d{2,4}-\d{4}|\d{10,11})$/,
        '電話番号は正しい形式で入力してください（例：03-1234-5678）'
      ),
    businessHours: z.string().optional(),
    closedDays: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'パスワードが一致しません',
    path: ['confirmPassword'],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
