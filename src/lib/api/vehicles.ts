import api from '@/lib/api-client';
import type {
  VehicleCreateInput,
  VehicleUpdateInput,
  VehicleQueryParams,
} from '@/lib/validations/vehicle';

export interface Vehicle {
  id: string;
  storeId: string;
  nickname: string;
  make: string;
  model: string;
  licensePlate: string;
  color: string;
  year?: number;
  fuelType: string;
  transmission: string;
  inspectionDate: string;
  insuranceDate: string;
  initialOdometer: number;
  currentOdometer: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  store: {
    id: string;
    name: string;
    phone?: string;
    address?: string;
  };
  damages?: unknown[];
  photos?: unknown[];
  inspections?: unknown[];
  _count?: {
    damages: number;
    inspections: number;
  };
}

export const vehiclesApi = {
  // 車両一覧取得
  getAll: (params?: VehicleQueryParams): Promise<Vehicle[]> => {
    const searchParams = new URLSearchParams();
    if (params?.storeId) searchParams.set('storeId', params.storeId);
    if (params?.status) searchParams.set('status', params.status);
    if (params?.search) searchParams.set('search', params.search);

    const url = `/api/vehicles${searchParams.toString() ? `?${searchParams}` : ''}`;
    return api.get<Vehicle[]>(url);
  },

  // 車両詳細取得
  getById: (id: string): Promise<Vehicle> => api.get<Vehicle>(`/api/vehicles/${id}`),

  // 車両作成
  create: (data: VehicleCreateInput): Promise<Vehicle> => api.post<Vehicle>('/api/vehicles', data),

  // 車両更新
  update: (id: string, data: VehicleUpdateInput): Promise<Vehicle> =>
    api.put<Vehicle>(`/api/vehicles/${id}`, data),

  // 車両削除
  delete: (id: string): Promise<{ success: boolean }> =>
    api.delete<{ success: boolean }>(`/api/vehicles/${id}`),

  // 車両ステータス更新
  updateStatus: (id: string, status: string): Promise<Vehicle> =>
    api.patch<Vehicle>(`/api/vehicles/${id}/status`, { status }),

  // 店舗別車両取得
  getByStore: (storeId: string): Promise<Vehicle[]> =>
    api.get<Vehicle[]>(`/api/vehicles?storeId=${storeId}`),
};
