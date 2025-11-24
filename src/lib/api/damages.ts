import api from '@/lib/api-client';
import type {
  DamageCreateInput,
  DamageUpdateInput,
  DamageQueryParams,
} from '@/lib/validations/damage';

export interface Damage {
  id: string;
  vehicleId: string;
  inspectionId?: string;
  positionX: number;
  positionY: number;
  type: string;
  size: string;
  description: string;
  isExisting: boolean;
  createdAt: string;
  updatedAt: string;
  photos: unknown[];
  vehicle: {
    id: string;
    nickname: string;
    licensePlate: string;
    make?: string;
    model?: string;
  };
  inspection?: {
    id: string;
    type: string;
    customerName: string;
    staffName?: string;
    completedAt: string;
  };
}

export const damagesApi = {
  // 損傷記録一覧取得
  getAll: (params?: DamageQueryParams): Promise<Damage[]> => {
    const searchParams = new URLSearchParams();
    if (params?.vehicleId) searchParams.set('vehicleId', params.vehicleId);
    if (params?.inspectionId) searchParams.set('inspectionId', params.inspectionId);
    if (params?.isExisting !== undefined)
      searchParams.set('isExisting', params.isExisting.toString());

    const url = `/api/damages${searchParams.toString() ? `?${searchParams}` : ''}`;
    return api.get<Damage[]>(url);
  },

  // 損傷記録詳細取得
  getById: (id: string): Promise<Damage> => api.get<Damage>(`/api/damages/${id}`),

  // 損傷記録作成
  create: (data: DamageCreateInput): Promise<Damage> => api.post<Damage>('/api/damages', data),

  // 損傷記録更新
  update: (id: string, data: DamageUpdateInput): Promise<Damage> =>
    api.put<Damage>(`/api/damages/${id}`, data),

  // 損傷記録削除
  delete: (id: string): Promise<{ success: boolean }> =>
    api.delete<{ success: boolean }>(`/api/damages/${id}`),

  // 車両別損傷記録取得
  getByVehicle: (vehicleId: string): Promise<Damage[]> =>
    api.get<Damage[]>(`/api/damages?vehicleId=${vehicleId}`),
};
