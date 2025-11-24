import api from '@/lib/api-client';
import type {
  StoreCreateInput,
  StoreUpdateInput,
  StorePasswordUpdateInput,
  StoreQueryParams,
} from '@/lib/validations/store';

export interface Store {
  id: string;
  name: string;
  postalCode: string;
  address: string;
  phone: string;
  email: string;
  businessHours?: string;
  closedDays?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  vehicles?: {
    id: string;
    nickname: string;
    licensePlate: string;
    status: string;
  }[];
  checklistItems?: unknown[];
  _count?: {
    vehicles: number;
    inspections: number;
    checklistItems: number;
  };
}

export const storesApi = {
  // 店舗一覧取得
  getAll: (params?: StoreQueryParams): Promise<Store[]> => {
    const searchParams = new URLSearchParams();
    if (params?.isActive !== undefined) searchParams.set('isActive', params.isActive.toString());
    if (params?.search) searchParams.set('search', params.search);

    const url = `/api/stores${searchParams.toString() ? `?${searchParams}` : ''}`;
    return api.get<Store[]>(url);
  },

  // 店舗詳細取得
  getById: (id: string): Promise<Store> => api.get<Store>(`/api/stores/${id}`),

  // 店舗作成
  create: (data: StoreCreateInput): Promise<Store> => api.post<Store>('/api/stores', data),

  // 店舗更新
  update: (id: string, data: StoreUpdateInput): Promise<Store> =>
    api.put<Store>(`/api/stores/${id}`, data),

  // 店舗削除
  delete: (id: string): Promise<{ success: boolean }> =>
    api.delete<{ success: boolean }>(`/api/stores/${id}`),

  // パスワード更新
  updatePassword: (
    id: string,
    data: StorePasswordUpdateInput
  ): Promise<{ id: string; email: string; updatedAt: string }> =>
    api.patch(`/api/stores/${id}/password`, data),

  // 店舗有効/無効切り替え
  toggleActive: (id: string): Promise<Store> => api.patch<Store>(`/api/stores/${id}/toggle-active`),
};
