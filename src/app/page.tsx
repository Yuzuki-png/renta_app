'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { vehiclesApi } from '@/lib/api';
import Dashboard from '@/components/Dashboard';

interface Store {
  id: string;
  name: string;
  postalCode: string;
  address: string;
  phone: string;
  email: string;
  businessHours?: string;
  closedDays?: string;
}

interface VehicleStats {
  available: number;
  rented: number;
  maintenance: number;
  total: number;
}

interface ExtendedSession {
  storeData?: {
    id: string;
    name: string;
    postalCode: string;
    address: string;
    phone: string;
    email: string;
    businessHours?: string;
    closedDays?: string;
  };
}

interface Vehicle {
  status: string;
}

export default function HomePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [store, setStore] = useState<Store | null>(null);
  const [vehicleStats, setVehicleStats] = useState<VehicleStats | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // 初期設定が完了しているかチェック
        const setupCompleted = localStorage.getItem('setup_completed');
        if (setupCompleted === 'true') {
          // 初期設定完了後は必ずログイン画面に誘導
          router.push('/login');
          return;
        }

        // 初期設定未完了またはセッション認証が必要な場合
        if (status === 'loading') return; // セッション読み込み中

        if (status === 'unauthenticated') {
          // セットアップが完了していない場合はセットアップへ、そうでなければログインへ
          if (!setupCompleted) {
            router.push('/setup');
          } else {
            router.push('/login');
          }
          return;
        }

        const extendedSession = session as ExtendedSession;
        if (!extendedSession?.storeData) {
          router.push('/login');
          return;
        }

        const storeData = extendedSession.storeData;

        if (!storeData) {
          router.push('/login');
          return;
        }
        setStore({
          id: storeData.id,
          name: storeData.name,
          postalCode: storeData.postalCode,
          address: storeData.address,
          phone: storeData.phone,
          email: storeData.email,
          businessHours: storeData.businessHours,
          closedDays: storeData.closedDays,
        });

        // 車両統計を取得（現在の店舗の車両のみ）
        const vehicles = await vehiclesApi.getAll({ storeId: storeData.id });

        // ステータス別に集計
        const stats = vehicles.reduce(
          (acc: VehicleStats, vehicle: Vehicle) => {
            const status = vehicle.status.toLowerCase();
            switch (status) {
              case 'available':
                acc.available++;
                break;
              case 'rented':
                acc.rented++;
                break;
              case 'maintenance':
                acc.maintenance++;
                break;
            }
            acc.total++;
            return acc;
          },
          { available: 0, rented: 0, maintenance: 0, total: 0 }
        );

        setVehicleStats(stats);
      } catch (error) {
        console.error('データの読み込みエラー:', error);
        const setupCompleted = localStorage.getItem('setup_completed');
        if (!setupCompleted) {
          router.push('/setup');
        } else {
          router.push('/login');
        }
      }
    };

    loadData();
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!store || !vehicleStats) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">データが見つかりません</h2>
          <p className="text-muted-foreground mb-4">初期設定を行ってください</p>
          <button
            onClick={() => router.push('/setup')}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg"
          >
            初期設定へ
          </button>
        </div>
      </div>
    );
  }

  return <Dashboard storeData={store} vehicleStats={vehicleStats} />;
}
