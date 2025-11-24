import api from '@/lib/api-client';

export interface ChecklistItem {
  id: string;
  name: string;
  label: string;
  description: string;
  icon: string;
  category?: string;
  order: number;
  storeId?: string;
}

export const checklistApi = {
  // チェックリスト項目取得
  getAll: (): Promise<{ success: boolean; data: ChecklistItem[]; error?: string }> =>
    api.get<{ success: boolean; data: ChecklistItem[]; error?: string }>('/api/checklist'),
};
