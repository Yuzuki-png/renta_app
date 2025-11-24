import api from '@/lib/api-client';
import type {
  InspectionCreateInput,
  InspectionUpdateInput,
  InspectionQueryParams,
} from '@/lib/validations/inspection';

export interface Inspection {
  id: string;
  type: string;
  vehicleId: string;
  storeId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  staffName: string;
  odometer: number;
  fuelLevel: string;
  isFuelFull: boolean;
  signature?: string;
  notes?: string;
  checklistData: Record<string, boolean | string>;
  completedAt: string;
  createdAt: string;
  vehicle: {
    id: string;
    nickname: string;
    licensePlate: string;
    make?: string;
    model?: string;
    store?: {
      id: string;
      name: string;
      phone?: string;
      address?: string;
    };
  };
  store: {
    id: string;
    name: string;
    phone?: string;
    address?: string;
  };
  damages: unknown[];
  _count?: {
    damages: number;
  };
}

export const inspectionsApi = {
  // 点検記録一覧取得
  getAll: (params?: InspectionQueryParams): Promise<Inspection[]> => {
    const searchParams = new URLSearchParams();
    if (params?.vehicleId) searchParams.set('vehicleId', params.vehicleId);
    if (params?.storeId) searchParams.set('storeId', params.storeId);
    if (params?.type) searchParams.set('type', params.type);
    if (params?.customerName) searchParams.set('customerName', params.customerName);
    if (params?.dateFrom) searchParams.set('dateFrom', params.dateFrom);
    if (params?.dateTo) searchParams.set('dateTo', params.dateTo);

    const url = `/api/inspections${searchParams.toString() ? `?${searchParams}` : ''}`;
    return api.get<Inspection[]>(url);
  },

  // 点検記録詳細取得
  getById: (id: string): Promise<Inspection> => api.get<Inspection>(`/api/inspections/${id}`),

  // 点検記録作成
  create: (data: InspectionCreateInput): Promise<Inspection> =>
    api.post<Inspection>('/api/inspections', data),

  // 点検記録更新
  update: (id: string, data: InspectionUpdateInput): Promise<Inspection> =>
    api.put<Inspection>(`/api/inspections/${id}`, data),

  // 点検記録削除
  delete: (id: string): Promise<{ success: boolean }> =>
    api.delete<{ success: boolean }>(`/api/inspections/${id}`),

  // 車両別点検記録取得
  getByVehicle: (vehicleId: string): Promise<Inspection[]> =>
    api.get<Inspection[]>(`/api/inspections?vehicleId=${vehicleId}`),

  // 店舗別点検記録取得
  getByStore: (storeId: string): Promise<Inspection[]> =>
    api.get<Inspection[]>(`/api/inspections?storeId=${storeId}`),
};
