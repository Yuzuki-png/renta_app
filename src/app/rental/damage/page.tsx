'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { damagesApi } from '@/lib/api';
import VehicleDiagram from '@/components/VehicleDiagram';
import DamageModal from '@/components/DamageModal';
import { ArrowLeft, ArrowRight, AlertTriangle, Edit2, Trash2 } from 'lucide-react';

interface Damage {
  id: string;
  position: { x: number; y: number };
  type: 'scratch' | 'dent' | 'paint' | 'other';
  size: 'small' | 'medium' | 'large';
  description: string;
  photos: unknown[];
  photoUrls: string[];
  isExisting?: boolean;
  isNew?: boolean;
}

interface InspectionData {
  vehicleId?: string;
  vehicle?: {
    make?: string;
    model?: string;
    license_plate?: string;
  };
  odometer?: number;
  fuelLevel?: string;
}

function RentalDamagePageContent() {
  const router = useRouter();
  const [damages, setDamages] = useState<Damage[]>([]);
  const [selectedDamage, setSelectedDamage] = useState<Damage | null>(null);
  const [showDamageModal, setShowDamageModal] = useState(false);
  const [newDamagePosition, setNewDamagePosition] = useState<{ x: number; y: number } | null>(null);
  const [inspectionData, setInspectionData] = useState<InspectionData | null>(null);
  const [existingDamages, setExistingDamages] = useState<Damage[]>([]);

  useEffect(() => {
    const loadData = async () => {
      // セッションストレージからチェックシートデータを取得
      const savedData = sessionStorage.getItem('rentalInspectionData');
      if (savedData) {
        const data = JSON.parse(savedData);
        setInspectionData(data);

        // 既存のキズ情報を車両IDから取得
        try {
          const existingDamagesData = await damagesApi.getAll({
            vehicleId: data.vehicleId,
            isExisting: true,
          });
          const formattedDamages = (
            existingDamagesData as {
              id: string;
              positionX: number;
              positionY: number;
              type: string;
              size: string;
              description: string;
              photos?: { url: string }[];
            }[]
          ).map((damage) => ({
            id: damage.id,
            position: { x: damage.positionX, y: damage.positionY },
            type: damage.type.toLowerCase() as 'scratch' | 'dent' | 'paint' | 'other',
            size: damage.size.toLowerCase() as 'small' | 'medium' | 'large',
            description: damage.description,
            photos: [],
            photoUrls: damage.photos?.map((p) => p.url) || [],
            isExisting: true,
          }));
          setExistingDamages(formattedDamages);
        } catch (error) {
          console.error('既存キズの取得に失敗:', error);
          setExistingDamages([]);
        }
      } else {
        router.push('/rental/select');
      }
    };

    loadData();
  }, [router]);

  const handleDamageAdd = (position: { x: number; y: number }) => {
    setNewDamagePosition(position);
    setSelectedDamage(null);
    setShowDamageModal(true);
  };

  const handleDamageClick = (damage: Damage) => {
    setSelectedDamage(damage);
    setNewDamagePosition(null);
    setShowDamageModal(true);
  };

  const handleDamageRemove = (damageId: string) => {
    setDamages((prev) => prev.filter((d) => d.id !== damageId));
    if (selectedDamage?.id === damageId) {
      setSelectedDamage(null);
      setShowDamageModal(false);
    }
  };

  const handleDamageSave = (damage: Damage) => {
    if (selectedDamage) {
      // Update existing damage
      setDamages((prev) => prev.map((d) => (d.id === damage.id ? damage : d)));
    } else {
      // Add new damage
      setDamages((prev) => [...prev, damage]);
    }
    setShowDamageModal(false);
    setSelectedDamage(null);
    setNewDamagePosition(null);
  };

  const handleModalCancel = () => {
    setShowDamageModal(false);
    setSelectedDamage(null);
    setNewDamagePosition(null);
  };

  const getDamageTypeLabel = (type: string) => {
    const types = {
      scratch: 'キズ',
      dent: '凹み',
      paint: '塗装剥がれ',
      other: 'その他',
    };
    return types[type as keyof typeof types] || type;
  };

  const getDamageSizeLabel = (size: string) => {
    const sizes = {
      small: '小',
      medium: '中',
      large: '大',
    };
    return sizes[size as keyof typeof sizes] || size;
  };

  const handleNext = () => {
    // セッションストレージのデータを更新
    const updatedData = {
      ...inspectionData,
      damages: damages,
    };

    sessionStorage.setItem('rentalInspectionData', JSON.stringify(updatedData));

    router.push(`/rental/checklist?vehicleId=${inspectionData?.vehicleId}`);
  };

  const handleBack = () => {
    router.push(`/rental/fuel?vehicleId=${inspectionData?.vehicleId}`);
  };

  if (!inspectionData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBack}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  貸出チェックシート - キズ確認
                </h1>
                <p className="text-sm text-gray-600">
                  {inspectionData.vehicle?.make} {inspectionData.vehicle?.model} (
                  {inspectionData.vehicle?.license_plate})
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <span className="ml-2 text-sm font-medium text-green-600">車両選択</span>
            </div>
            <div className="w-16 h-1 bg-green-600 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <span className="ml-2 text-sm font-medium text-green-600">走行距離</span>
            </div>
            <div className="w-16 h-1 bg-green-600 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <span className="ml-2 text-sm font-medium text-green-600">ガソリン</span>
            </div>
            <div className="w-16 h-1 bg-green-600 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                4
              </div>
              <span className="ml-2 text-sm font-medium text-blue-600">キズ確認</span>
            </div>
            <div className="w-16 h-1 bg-gray-200 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                5
              </div>
              <span className="ml-2 text-sm text-gray-600">チェックリスト</span>
            </div>
            <div className="w-16 h-1 bg-gray-200 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                6
              </div>
              <span className="ml-2 text-sm text-gray-600">署名</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Vehicle Diagram */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  車両のキズを確認してください
                </h2>
                <p className="text-gray-600">
                  車両図上でキズがある箇所をクリックしてマークしてください
                </p>
              </div>

              <VehicleDiagram
                damages={[...existingDamages, ...damages]}
                onDamageAdd={handleDamageAdd}
                onDamageClick={(damage) => {
                  if (!damage.isExisting) {
                    handleDamageClick(damage);
                  }
                }}
                className="mb-6"
              />

              {/* Legend */}
              <div className="border-t pt-4">
                <h3 className="text-sm font-medium text-gray-700 mb-3">凡例</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span>キズ</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                    <span>凹み</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                    <span>塗装剥がれ</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                    <span>その他</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-gray-300 border-2 border-gray-400"></div>
                    <span>既存キズ</span>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-blue-900">操作方法</h4>
                    <ul className="text-sm text-blue-700 mt-1 space-y-1">
                      <li>• 車両図上のキズがある位置をクリックしてマークを追加</li>
                      <li>• 追加したマークをクリックして詳細情報を入力</li>
                      <li>• 写真を撮影してキズの状態を記録</li>
                      <li>• キズがない場合はそのまま次へ進んでください</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Damage List Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">キズ一覧</h3>

              {existingDamages.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">既存のキズ</h4>
                  <div className="space-y-2">
                    {existingDamages.map((damage, index) => (
                      <div
                        key={damage.id}
                        className="border border-gray-200 rounded-lg p-3 bg-gray-50"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-700 text-sm">
                              既存キズ #{index + 1}
                            </p>
                            <p className="text-xs text-gray-600">
                              {getDamageTypeLabel(damage.type)} ({getDamageSizeLabel(damage.size)})
                            </p>
                          </div>
                          <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                            登録済み
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">新しいキズ</h4>
                {damages.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 text-sm">新しいキズが登録されていません</p>
                    <p className="text-xs text-gray-500 mt-2">
                      車両図上でキズがある位置をクリックしてください
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {damages.map((damage, index) => (
                      <div
                        key={damage.id}
                        className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900 text-sm">キズ #{index + 1}</p>
                            <p className="text-xs text-gray-600">
                              {getDamageTypeLabel(damage.type)} ({getDamageSizeLabel(damage.size)})
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              写真: {damage.photos.length}枚
                            </p>
                          </div>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => handleDamageClick(damage)}
                              className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                              title="編集"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDamageRemove(damage.id)}
                              className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                              title="削除"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handleBack}
            className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>戻る</span>
          </button>
          <button
            onClick={handleNext}
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <span>次へ（チェックリスト）</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </main>

      {/* Damage Modal */}
      <DamageModal
        isOpen={showDamageModal}
        damage={selectedDamage}
        onSave={handleDamageSave}
        onCancel={handleModalCancel}
        position={newDamagePosition || undefined}
      />
    </div>
  );
}

export default function RentalDamagePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <RentalDamagePageContent />
    </Suspense>
  );
}
