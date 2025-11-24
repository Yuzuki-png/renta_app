'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Car, BarChart3, LogOut } from 'lucide-react';
import type { ExtendedSession } from '@/types/session';

interface VehicleStats {
  available: number;
  rented: number;
  maintenance: number;
  total: number;
}

interface DashboardProps {
  vehicleStats: VehicleStats;
  storeData: {
    id: string;
    name: string;
    email: string;
  };
}

export default function Dashboard({ vehicleStats, storeData }: DashboardProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [store, setStore] = useState(storeData);

  const handleLogout = async () => {
    // セットアップ完了状態をチェック
    const setupCompleted = localStorage.getItem('setup_completed');

    if (setupCompleted === 'true') {
      // 初期設定完了後の場合、ローカルストレージをクリアしてログイン画面へ
      localStorage.removeItem('setup_completed');
      localStorage.removeItem('store_data');
    }

    await signOut({ callbackUrl: '/login', redirect: true });
  };

  useEffect(() => {
    if (session && (session as ExtendedSession).storeData) {
      const sessionStoreData = (session as ExtendedSession).storeData;
      if (sessionStoreData && sessionStoreData.id !== store.id) {
        setTimeout(() => {
          setStore({
            id: sessionStoreData.id,
            name: sessionStoreData.name,
            email: sessionStoreData.email,
          });
        }, 0);
      }
    }
  }, [session, store.id]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex flex-col space-y-1 items-start">
              <h1 className="text-lg font-semibold">レンタカー点検システム</h1>
              <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                {store.name}
              </span>
            </div>
            <div className="flex space-x-2">
              <button
                className="px-3 py-2 text-sm bg-transparent hover:bg-gray-100 rounded text-gray-600"
                onClick={() => router.push('/vehicle-management')}
              >
                車両管理
              </button>
              <button
                className="px-3 py-2 text-sm bg-transparent hover:bg-gray-100 rounded text-gray-600 flex items-center space-x-2"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                <span>ログアウト</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">ダッシュボード</h2>
          <p className="text-gray-600">車両の点検記録とレンタル状況を管理できます</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Vehicles */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Car className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">総車両数</dt>
                  <dd className="text-lg font-medium text-gray-900">{vehicleStats.total}</dd>
                </dl>
              </div>
            </div>
          </div>

          {/* Available Vehicles */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">利用可能</dt>
                  <dd className="text-lg font-medium text-green-600">{vehicleStats.available}</dd>
                </dl>
              </div>
            </div>
          </div>

          {/* Rented Vehicles */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">レンタル中</dt>
                  <dd className="text-lg font-medium text-blue-600">{vehicleStats.rented}</dd>
                </dl>
              </div>
            </div>
          </div>

          {/* Maintenance Vehicles */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">メンテナンス中</dt>
                  <dd className="text-lg font-medium text-yellow-600">
                    {vehicleStats.maintenance}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Rental Inspection Card */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <Car className="h-8 w-8 text-blue-600 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">貸出点検</h3>
              </div>
              <p className="text-gray-600 mb-4">車両の貸出前点検を実施します</p>
              <button
                onClick={() => router.push('/rental/select')}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                貸出点検を開始
              </button>
            </div>
          </div>

          {/* Return Inspection Card */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <BarChart3 className="h-8 w-8 text-green-600 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">返却点検</h3>
              </div>
              <p className="text-gray-600 mb-4">車両の返却時点検を実施します</p>
              <button
                onClick={() => router.push('/return/select')}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                返却点検を開始
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
