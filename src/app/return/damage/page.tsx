'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { inspectionsApi, damagesApi } from '@/lib/api';
import VehicleDiagram from '@/components/VehicleDiagram';
import DamageModal from '@/components/DamageModal';
import { ArrowLeft, ArrowRight, AlertTriangle, Eye, Plus, Minus, GitCompare } from 'lucide-react';

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  license_plate: string;
  color: string;
  fuel_type: string;
  transmission: string;
  status: string;
}

interface RentalData {
  customer_name: string;
  staff_name?: string;
  rental_start: string;
  rental_odometer: number;
  expected_return: string;
}

interface ReturnInspectionData {
  vehicleId: string;
  vehicle: Vehicle;
  rentalData: RentalData;
  returnOdometer?: number;
  returnFuel?: {
    isFull: boolean;
    level?: string;
    additionalCharges?: number;
    notes?: string;
  };
  returnDamages?: Damage[];
  rentalDamages?: Damage[];
  damageComparison?: {
    rentalCount: number;
    newCount: number;
    totalCount: number;
  };
  startedAt: string;
}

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
  isFromRental?: boolean;
}

function ReturnDamagePageContent() {
  const router = useRouter();
  const [returnInspectionData, setReturnInspectionData] = useState<ReturnInspectionData | null>(
    null
  );
  const [rentalDamages, setRentalDamages] = useState<Damage[]>([]);
  // const [returnDamages, setReturnDamages] = useState<Damage[]>([]);
  const [newDamages, setNewDamages] = useState<Damage[]>([]);
  const [selectedDamage, setSelectedDamage] = useState<Damage | null>(null);
  const [showDamageModal, setShowDamageModal] = useState(false);
  const [newDamagePosition, setNewDamagePosition] = useState<{ x: number; y: number } | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'rental' | 'new'>('all');

  useEffect(() => {
    // セッションストレージから返却チェックシートデータを取得
    const initializeData = async () => {
      const savedData = sessionStorage.getItem('returnInspectionData');
      if (savedData) {
        const data = JSON.parse(savedData);
        setReturnInspectionData(data);

        // 貸出時のキズデータを取得
        try {
          // まず最新の貸出検査記録を取得
          const inspections = await inspectionsApi.getAll({
            vehicleId: data.vehicleId,
            type: 'RENTAL',
          });
          if (inspections.length > 0) {
            const latestInspection = inspections[0];

            // その検査に関連するキズを取得
            const damagesData = await damagesApi.getAll({
              inspectionId: latestInspection.id,
            });
            const formattedDamages = (
              damagesData as {
                id: string;
                positionX: number;
                positionY: number;
                type: string;
                size: string;
                description: string;
                isExisting: boolean;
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
              isExisting: damage.isExisting,
              isFromRental: true,
            }));
            setRentalDamages(formattedDamages);
          } else {
            setRentalDamages([]);
          }
        } catch (error) {
          console.error('貸出時キズの取得に失敗:', error);
          setRentalDamages([]);
        }

        // 既存の返却時キズがあれば設定
        if (data.returnDamages) {
          setNewDamages(data.returnDamages);
        }
      } else {
        router.push('/return/select');
      }
    };

    initializeData();
  }, [router]);

  const handleNewDamageAdd = (position: { x: number; y: number }) => {
    setNewDamagePosition(position);
    setSelectedDamage(null);
    setShowDamageModal(true);
  };

  const handleDamageClick = (damage: Damage) => {
    // 貸出時のキズは編集不可
    if (damage.isFromRental) {
      return;
    }

    setSelectedDamage(damage);
    setNewDamagePosition(null);
    setShowDamageModal(true);
  };

  const handleDamageRemove = (damageId: string) => {
    setNewDamages((prev) => prev.filter((d) => d.id !== damageId));
    if (selectedDamage?.id === damageId) {
      setSelectedDamage(null);
      setShowDamageModal(false);
    }
  };

  const handleDamageSave = (damage: Damage) => {
    // 新しいキズとしてマーク
    const damageWithNewFlag = {
      ...damage,
      isNew: true,
    };

    if (selectedDamage) {
      // Update existing damage
      setNewDamages((prev) => prev.map((d) => (d.id === damage.id ? damageWithNewFlag : d)));
    } else {
      // Add new damage
      setNewDamages((prev) => [...prev, damageWithNewFlag]);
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

  const getDisplayDamages = () => {
    switch (viewMode) {
      case 'rental':
        return rentalDamages;
      case 'new':
        return newDamages;
      case 'all':
      default:
        return [...rentalDamages, ...newDamages];
    }
  };

  const handleNext = () => {
    // セッションストレージのデータを更新
    const updatedData = {
      ...returnInspectionData,
      returnDamages: newDamages,
      rentalDamages: rentalDamages,
      damageComparison: {
        rentalCount: rentalDamages.length,
        newCount: newDamages.length,
        totalCount: rentalDamages.length + newDamages.length,
      },
    };

    sessionStorage.setItem('returnInspectionData', JSON.stringify(updatedData));

    router.push(`/return/checklist?vehicleId=${returnInspectionData?.vehicleId}`);
  };

  const handleBack = () => {
    router.push(`/return/fuel?vehicleId=${returnInspectionData?.vehicleId}`);
  };

  if (!returnInspectionData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }

  const displayDamages = getDisplayDamages();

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
                  返却チェックシート - キズ比較確認
                </h1>
                <p className="text-sm text-gray-600">
                  {returnInspectionData.vehicle?.make} {returnInspectionData.vehicle?.model} (
                  {returnInspectionData.vehicle?.license_plate})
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

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <GitCompare className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">比較確認</h3>
            <p className="text-2xl font-bold text-blue-600">
              {rentalDamages.length + newDamages.length}
            </p>
            <p className="text-xs text-gray-600">総キズ数</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Eye className="h-6 w-6 text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">貸出時</h3>
            <p className="text-2xl font-bold text-gray-600">{rentalDamages.length}</p>
            <p className="text-xs text-gray-600">件のキズ</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 ${
                newDamages.length > 0 ? 'bg-red-100' : 'bg-green-100'
              }`}
            >
              <Plus
                className={`h-6 w-6 ${newDamages.length > 0 ? 'text-red-600' : 'text-green-600'}`}
              />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">新規</h3>
            <p
              className={`text-2xl font-bold ${newDamages.length > 0 ? 'text-red-600' : 'text-green-600'}`}
            >
              {newDamages.length}
            </p>
            <p className="text-xs text-gray-600">件のキズ</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Minus className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">修復済み</h3>
            <p className="text-2xl font-bold text-green-600">0</p>
            <p className="text-xs text-gray-600">件のキズ</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Vehicle Diagram */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">車両キズ比較図</h2>

                {/* View Toggle */}
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('all')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      viewMode === 'all'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    すべて
                  </button>
                  <button
                    onClick={() => setViewMode('rental')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      viewMode === 'rental'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    貸出時
                  </button>
                  <button
                    onClick={() => setViewMode('new')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      viewMode === 'new'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    新規のみ
                  </button>
                </div>
              </div>

              <div className="text-center mb-4">
                <p className="text-gray-600">
                  車両図上で新しいキズがある箇所をクリックしてマークしてください
                </p>
              </div>

              <VehicleDiagram
                damages={displayDamages}
                onDamageAdd={handleNewDamageAdd}
                onDamageClick={handleDamageClick}
                showExistingDamages={true}
                className="mb-6"
              />

              {/* Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-blue-900">確認のポイント</h4>
                    <ul className="text-sm text-blue-700 mt-1 space-y-1">
                      <li>• 灰色のマークは貸出時から存在するキズです</li>
                      <li>• 赤色のマークは返却時に新たに発見されたキズです</li>
                      <li>• 新しいキズには必ず写真を撮影してください</li>
                      <li>• お客様と一緒に確認を行ってください</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Damage Comparison Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">キズ比較リスト</h3>

              {/* Rental Damages */}
              {rentalDamages.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <Eye className="h-4 w-4 mr-2" />
                    貸出時のキズ ({rentalDamages.length}件)
                  </h4>
                  <div className="space-y-2">
                    {rentalDamages.map((damage, index) => (
                      <div
                        key={damage.id}
                        className="border border-gray-200 rounded-lg p-3 bg-gray-50"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-700 text-sm">
                              貸出時キズ #{index + 1}
                            </p>
                            <p className="text-xs text-gray-600">
                              {getDamageTypeLabel(damage.type)} ({getDamageSizeLabel(damage.size)})
                            </p>
                            <p className="text-xs text-gray-500 mt-1 truncate">
                              {damage.description}
                            </p>
                          </div>
                          <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                            確認済み
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* New Damages */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                  <Plus className="h-4 w-4 mr-2" />
                  新しいキズ ({newDamages.length}件)
                </h4>
                {newDamages.length === 0 ? (
                  <div className="text-center py-8">
                    <Plus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 text-sm">新しいキズが登録されていません</p>
                    <p className="text-xs text-gray-500 mt-2">
                      車両図上でキズがある位置をクリックしてください
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {newDamages.map((damage, index) => (
                      <div
                        key={damage.id}
                        className="border border-red-200 rounded-lg p-3 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                        onClick={() => handleDamageClick(damage)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-red-900 text-sm">
                              新規キズ #{index + 1}
                            </p>
                            <p className="text-xs text-red-700">
                              {getDamageTypeLabel(damage.type)} ({getDamageSizeLabel(damage.size)})
                            </p>
                            <p className="text-xs text-red-600 mt-1">
                              写真: {damage.photos.length}枚
                            </p>
                          </div>
                          <div className="flex space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDamageClick(damage);
                              }}
                              className="p-1 text-red-400 hover:text-red-600 transition-colors"
                              title="編集"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDamageRemove(damage.id);
                              }}
                              className="p-1 text-red-400 hover:text-red-600 transition-colors"
                              title="削除"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Warning for New Damages */}
              {newDamages.length > 0 && (
                <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-yellow-900">
                        新しいキズが検出されました
                      </h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        {newDamages.length}
                        件の新しいキズが見つかりました。お客様への説明と追加料金の確認が必要です。
                      </p>
                    </div>
                  </div>
                </div>
              )}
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

export default function ReturnDamagePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <ReturnDamagePageContent />
    </Suspense>
  );
}
