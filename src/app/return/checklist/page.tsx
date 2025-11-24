'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ClipboardList,
} from 'lucide-react';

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
  returnChecklist?: ChecklistData;
  returnChecklistNotes?: string;
  returnSignature?: string;
  startedAt: string;
}

interface ChecklistItem {
  id: keyof ChecklistData;
  label: string;
  description: string;
  icon: React.ReactNode;
  category: 'interior' | 'exterior' | 'equipment';
}

interface ChecklistData {
  interior_clean: boolean;
  seats_condition: boolean;
  dashboard_condition: boolean;
  air_freshener: boolean;
  trash_removed: boolean;
  personal_items_removed: boolean;
  floor_mats_clean: boolean;
  windows_clean: boolean;
  lights_working: boolean;
  tires_condition: boolean;
  mirrors_condition: boolean;
  body_wash: boolean;
  spare_tire_present: boolean;
  tools_present: boolean;
  manual_present: boolean;
  navigation_reset: boolean;
  etc_card: boolean;
  emergency_kit: boolean;
}

function ReturnChecklistPageContent() {
  const router = useRouter();
  const [returnInspectionData, setReturnInspectionData] = useState<ReturnInspectionData | null>(
    null
  );
  const [checklist, setChecklist] = useState<ChecklistData>({
    interior_clean: true,
    seats_condition: true,
    dashboard_condition: true,
    air_freshener: true,
    trash_removed: true,
    personal_items_removed: true,
    floor_mats_clean: true,
    windows_clean: true,
    lights_working: true,
    tires_condition: true,
    mirrors_condition: true,
    body_wash: true,
    spare_tire_present: true,
    tools_present: true,
    manual_present: true,
    navigation_reset: true,
    etc_card: true,
    emergency_kit: true,
  });
  const [notes, setNotes] = useState('');
  const [activeCategory, setActiveCategory] = useState<
    'all' | 'interior' | 'exterior' | 'equipment'
  >('all');

  const checklistItems: ChecklistItem[] = [
    // Interior Items
    {
      id: 'interior_clean',
      label: '車内清掃',
      description: '車内が清潔に保たれているか（ゴミ、汚れ等）',
      icon: <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">🧹</div>,
      category: 'interior',
    },
    {
      id: 'seats_condition',
      label: 'シート状態',
      description: 'シートに汚れ、破れ、臭い等がないか',
      icon: <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">💺</div>,
      category: 'interior',
    },
    {
      id: 'dashboard_condition',
      label: 'ダッシュボード',
      description: 'ダッシュボードに傷、汚れがないか',
      icon: <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">📊</div>,
      category: 'interior',
    },
    {
      id: 'air_freshener',
      label: '芳香剤・消臭',
      description: '車内の臭いが適切に管理されているか',
      icon: <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">🌸</div>,
      category: 'interior',
    },
    {
      id: 'trash_removed',
      label: 'ゴミの除去',
      description: '車内のゴミが完全に除去されているか',
      icon: <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">🗑️</div>,
      category: 'interior',
    },
    {
      id: 'personal_items_removed',
      label: '私物の除去',
      description: 'お客様の私物が残されていないか',
      icon: <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">👜</div>,
      category: 'interior',
    },
    {
      id: 'floor_mats_clean',
      label: 'フロアマット',
      description: 'フロアマットが清潔で正しく配置されているか',
      icon: <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">🪑</div>,
      category: 'interior',
    },
    {
      id: 'windows_clean',
      label: '窓ガラス',
      description: '内外の窓ガラスが清潔で視界が良好か',
      icon: <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">🪟</div>,
      category: 'interior',
    },

    // Exterior Items
    {
      id: 'lights_working',
      label: 'ライト類',
      description: 'ヘッドライト、テールライト、ウインカー等が正常に動作するか',
      icon: <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">💡</div>,
      category: 'exterior',
    },
    {
      id: 'tires_condition',
      label: 'タイヤ状態',
      description: 'タイヤの摩耗、損傷、空気圧に問題がないか',
      icon: <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">🛞</div>,
      category: 'exterior',
    },
    {
      id: 'mirrors_condition',
      label: 'ミラー状態',
      description: 'サイドミラー、ルームミラーに損傷がなく調整されているか',
      icon: <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">🪞</div>,
      category: 'exterior',
    },
    {
      id: 'body_wash',
      label: '洗車状態',
      description: '車体が洗車されており外観が良好か',
      icon: <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">🚗</div>,
      category: 'exterior',
    },

    // Equipment Items
    {
      id: 'spare_tire_present',
      label: 'スペアタイヤ',
      description: 'スペアタイヤが適切に配置されているか',
      icon: (
        <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center">🛞</div>
      ),
      category: 'equipment',
    },
    {
      id: 'tools_present',
      label: '工具類',
      description: 'ジャッキ、レンチ等の工具が揃っているか',
      icon: (
        <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center">🔧</div>
      ),
      category: 'equipment',
    },
    {
      id: 'manual_present',
      label: '取扱説明書',
      description: '車両の取扱説明書が車内にあるか',
      icon: (
        <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center">📖</div>
      ),
      category: 'equipment',
    },
    {
      id: 'navigation_reset',
      label: 'ナビ初期化',
      description: 'カーナビゲーションの履歴がリセットされているか',
      icon: (
        <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center">📱</div>
      ),
      category: 'equipment',
    },
    {
      id: 'etc_card',
      label: 'ETCカード',
      description: 'ETCカードが返却されているか（挿入されていないか）',
      icon: (
        <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center">💳</div>
      ),
      category: 'equipment',
    },
    {
      id: 'emergency_kit',
      label: '緊急用品',
      description: '三角表示板、非常信号灯等の緊急用品が揃っているか',
      icon: (
        <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center">⚠️</div>
      ),
      category: 'equipment',
    },
  ];

  useEffect(() => {
    // セッションストレージから返却チェックシートデータを取得
    const initializeData = () => {
      const savedData = sessionStorage.getItem('returnInspectionData');
      if (savedData) {
        const data = JSON.parse(savedData) as ReturnInspectionData;
        setReturnInspectionData(data);
      } else {
        router.push('/return/select');
      }
    };

    initializeData();
  }, [router]);

  const handleChecklistChange = (itemId: keyof ChecklistData, value: boolean) => {
    setChecklist((prev) => ({
      ...prev,
      [itemId]: value,
    }));
  };

  const getFilteredItems = () => {
    if (activeCategory === 'all') {
      return checklistItems;
    }
    return checklistItems.filter((item) => item.category === activeCategory);
  };

  const getCategoryStats = (category: 'interior' | 'exterior' | 'equipment') => {
    const categoryItems = checklistItems.filter((item) => item.category === category);
    const okItems = categoryItems.filter((item) => checklist[item.id] === true).length;
    return {
      total: categoryItems.length,
      ok: okItems,
      ng: categoryItems.length - okItems,
    };
  };

  const getCompletionRate = () => {
    const totalItems = Object.keys(checklist).length;
    const okItems = Object.values(checklist).filter((value) => value === true).length;
    return Math.round((okItems / totalItems) * 100);
  };

  const getIssueCount = () => {
    return Object.values(checklist).filter((value) => value === false).length;
  };

  const handleNext = () => {
    // セッションストレージのデータを更新
    const updatedData = {
      ...returnInspectionData,
      returnChecklist: checklist,
      returnChecklistNotes: notes,
    };

    sessionStorage.setItem('returnInspectionData', JSON.stringify(updatedData));

    router.push(`/return/signature?vehicleId=${returnInspectionData?.vehicleId}`);
  };

  const handleBack = () => {
    router.push(`/return/damage?vehicleId=${returnInspectionData?.vehicleId}`);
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

  const completionRate = getCompletionRate();
  const issueCount = getIssueCount();
  const interiorStats = getCategoryStats('interior');
  const exteriorStats = getCategoryStats('exterior');
  const equipmentStats = getCategoryStats('equipment');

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
                  返却チェックシート - チェックリスト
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <span className="ml-2 text-sm font-medium text-green-600">キズ確認</span>
            </div>
            <div className="w-16 h-1 bg-green-600 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                5
              </div>
              <span className="ml-2 text-sm font-medium text-blue-600">チェックリスト</span>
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

        {/* Status Summary */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ClipboardList className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">車両返却チェックリスト</h2>
            <p className="text-gray-600">各項目について車両の状態を確認してください</p>
          </div>

          {/* Overall Progress */}
          <div className="flex justify-center mb-6">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke={
                    completionRate === 100 ? '#10b981' : issueCount > 0 ? '#f59e0b' : '#3b82f6'
                  }
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(completionRate / 100) * 314} 314`}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{completionRate}%</div>
                  <div className="text-xs text-gray-600">完了</div>
                </div>
              </div>
            </div>
          </div>

          {/* Category Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{checklistItems.length}</div>
              <div className="text-sm text-gray-700">総項目数</div>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {interiorStats.ok}/{interiorStats.total}
              </div>
              <div className="text-sm text-blue-700">車内</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-600">
                {exteriorStats.ok}/{exteriorStats.total}
              </div>
              <div className="text-sm text-green-700">外装</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">
                {equipmentStats.ok}/{equipmentStats.total}
              </div>
              <div className="text-sm text-purple-700">装備品</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Category Filter */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">カテゴリー</h3>

              <div className="space-y-2">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`w-full p-3 rounded-lg transition-colors text-left ${
                    activeCategory === 'all'
                      ? 'bg-blue-50 border-2 border-blue-500'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">すべて</span>
                    <span className="text-sm text-gray-600">{checklistItems.length}</span>
                  </div>
                </button>

                <button
                  onClick={() => setActiveCategory('interior')}
                  className={`w-full p-3 rounded-lg transition-colors text-left ${
                    activeCategory === 'interior'
                      ? 'bg-blue-50 border-2 border-blue-500'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">車内</span>
                    <span className="text-sm text-gray-600">{interiorStats.total}</span>
                  </div>
                </button>

                <button
                  onClick={() => setActiveCategory('exterior')}
                  className={`w-full p-3 rounded-lg transition-colors text-left ${
                    activeCategory === 'exterior'
                      ? 'bg-green-50 border-2 border-green-500'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">外装</span>
                    <span className="text-sm text-gray-600">{exteriorStats.total}</span>
                  </div>
                </button>

                <button
                  onClick={() => setActiveCategory('equipment')}
                  className={`w-full p-3 rounded-lg transition-colors text-left ${
                    activeCategory === 'equipment'
                      ? 'bg-purple-50 border-2 border-purple-500'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">装備品</span>
                    <span className="text-sm text-gray-600">{equipmentStats.total}</span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Checklist Items */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">チェック項目</h3>

              <div className="space-y-4">
                {getFilteredItems().map((item) => (
                  <div
                    key={item.id}
                    className={`
                      border-2 rounded-xl p-4 transition-all duration-200
                      ${
                        checklist[item.id]
                          ? 'border-green-200 bg-green-50'
                          : 'border-red-200 bg-red-50'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {item.icon}
                        <div>
                          <h4 className="font-medium text-gray-900">{item.label}</h4>
                          <p className="text-sm text-gray-600">{item.description}</p>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleChecklistChange(item.id, true)}
                          className={`
                            flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors
                            ${
                              checklist[item.id]
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }
                          `}
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>OK</span>
                        </button>
                        <button
                          onClick={() => handleChecklistChange(item.id, false)}
                          className={`
                            flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors
                            ${
                              !checklist[item.id]
                                ? 'bg-red-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }
                          `}
                        >
                          <XCircle className="h-4 w-4" />
                          <span>NG</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes Section */}
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">備考・特記事項</h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                rows={4}
                placeholder="返却時のチェックで気づいた点や特記事項があれば記入してください..."
              />
            </div>

            {/* Warning for Issues */}
            {issueCount > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-yellow-900">
                      確認が必要な項目があります
                    </h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      {issueCount}
                      件の項目で問題が報告されています。お客様への説明と必要に応じて追加料金の確認をお願いします。
                    </p>
                  </div>
                </div>
              </div>
            )}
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
            <span>次へ（顧客署名）</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </main>
    </div>
  );
}

export default function ReturnChecklistPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <ReturnChecklistPageContent />
    </Suspense>
  );
}
