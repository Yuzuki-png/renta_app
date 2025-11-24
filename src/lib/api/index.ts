// APIクライアントの統合エクスポート
export { default as api } from '@/lib/api-client';

// 各リソースのAPIエクスポート
export { damagesApi, type Damage } from './damages';
export { vehiclesApi, type Vehicle } from './vehicles';
export { inspectionsApi, type Inspection } from './inspections';
export { storesApi, type Store } from './stores';
export { checklistApi, type ChecklistItem } from './checklist';

// 便利な型定義
export interface ApiError {
  message: string;
  status?: number;
  data?: unknown;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

// API エンドポイント定数
export const API_ENDPOINTS = {
  DAMAGES: '/api/damages',
  VEHICLES: '/api/vehicles',
  INSPECTIONS: '/api/inspections',
  STORES: '/api/stores',
  AUTH: '/api/auth',
  CHECKLIST: '/api/checklist',
  EMAIL: '/api/email',
} as const;
