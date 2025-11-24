'use client';

// 動的ルーティングを強制
export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { checklistApi } from '@/lib/api';
import { ArrowLeft, ArrowRight, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface ChecklistItem {
  id: string;
  name: string;
  label: string;
  description: string;
  icon: string;
  category?: string;
  order: number;
  storeId?: string;
}

type ChecklistData = { [key: string]: boolean };

function RentalChecklistPageContent() {
  const router = useRouter();
  const [checklist, setChecklist] = useState<ChecklistData>({});
  const [notes, setNotes] = useState('');
  const [inspectionData, setInspectionData] = useState<{
    vehicleId?: string;
    vehicle?: {
      make?: string;
      model?: string;
      license_plate?: string;
    };
  } | null>(null);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeData = async () => {
      try {
        setIsLoading(true);

        // セッションストレージからチェックシートデータを取得
        const savedData = sessionStorage.getItem('rentalInspectionData');
        if (!savedData) {
          router.push('/rental/select');
          return;
        }

        setInspectionData(JSON.parse(savedData));

        // チェックリスト項目をAPIから取得
        let checklistData;
        try {
          const result = await checklistApi.getAll();

          if (!result.success) {
            throw new Error(result.error || 'API Error');
          }

          checklistData = result.data;

          // データが空の場合、フォールバックを使用
          if (!checklistData || checklistData.length === 0) {
            throw new Error('Empty data from API');
          }
        } catch (apiError) {
          console.error('チェックリスト項目の取得に失敗しました:', apiError);
          throw new Error('チェックリスト項目を読み込めません。システム管理者に連絡してください。');
        }

        setChecklistItems(checklistData);

        // 初期チェックリスト状態を設定（全てtrueで初期化）
        const initialChecklist: ChecklistData = {};
        checklistData.forEach((item: ChecklistItem) => {
          initialChecklist[item.name] = true;
        });
        setChecklist(initialChecklist);
      } catch (error) {
        console.error('初期化エラー:', error);
        setError(error instanceof Error ? error.message : 'データの読み込みに失敗しました');
      } finally {
        setIsLoading(false);
      }
    };

    initializeData();
  }, [router]);

  const handleChecklistChange = (itemName: string, value: boolean) => {
    setChecklist((prev) => ({
      ...prev,
      [itemName]: value,
    }));
  };

  const getCompletionRate = () => {
    const totalItems = Object.keys(checklist).length;
    if (totalItems === 0) return 0;
    const okItems = Object.values(checklist).filter((value) => value === true).length;
    return Math.round((okItems / totalItems) * 100);
  };

  const getIssueCount = () => {
    return Object.values(checklist).filter((value) => value === false).length;
  };

  const handleNext = () => {
    // セッションストレージのデータを更新
    const updatedData = {
      ...inspectionData,
      checklist: checklist,
      checklistNotes: notes,
    };

    sessionStorage.setItem('rentalInspectionData', JSON.stringify(updatedData));

    router.push(`/rental/signature?vehicleId=${inspectionData?.vehicleId}`);
  };

  const handleBack = () => {
    router.push(`/rental/damage?vehicleId=${inspectionData?.vehicleId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            再読み込み
          </button>
        </div>
      </div>
    );
  }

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

  const completionRate = getCompletionRate();
  const issueCount = getIssueCount();

  // console.log('Render state:', {
  //   checklistItemsLength: checklistItems.length,
  //   checklistKeys: Object.keys(checklist),
  //   completionRate,
  //   issueCount,
  //   isLoading,
  //   error
  // });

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
                  貸出チェックシート - チェックリスト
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            <h2 className="text-2xl font-bold text-gray-900 mb-2">車両チェックシート</h2>
            <p className="text-gray-600">各項目について車両の状態を確認してください</p>
          </div>

          {/* Progress Ring */}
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

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600">
                {Object.values(checklist).filter((v) => v === true).length}
              </div>
              <div className="text-sm text-green-700">正常</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-600">{issueCount}</div>
              <div className="text-sm text-red-700">要確認</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-600">{checklistItems.length}</div>
              <div className="text-sm text-gray-700">総項目</div>
            </div>
          </div>
        </div>

        {/* Checklist Items */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">チェック項目</h3>

          <div className="space-y-4">
            {checklistItems.length > 0 ? (
              checklistItems.map((item) => {
                return (
                  <div
                    key={item.id}
                    className={`
                    border-2 rounded-xl p-4 transition-all duration-200
                    ${
                      checklist[item.name]
                        ? 'border-green-200 bg-green-50'
                        : 'border-red-200 bg-red-50'
                    }
                  `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center text-sm">
                          {item.icon}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{item.label}</h4>
                          <p className="text-sm text-gray-600">{item.description}</p>
                          {item.storeId && (
                            <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full mt-1 inline-block">
                              店舗専用項目
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleChecklistChange(item.name, true)}
                          className={`
                          flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors
                          ${
                            checklist[item.name]
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }
                        `}
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>OK</span>
                        </button>
                        <button
                          onClick={() => handleChecklistChange(item.name, false)}
                          className={`
                          flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors
                          ${
                            !checklist[item.name]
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
                );
              })
            ) : (
              <div>No checklist items found</div>
            )}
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
            placeholder="チェック時に気づいた点や特記事項があれば記入してください..."
          />
        </div>

        {/* Warning for Issues */}
        {issueCount > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-yellow-900">確認が必要な項目があります</h4>
                <p className="text-sm text-yellow-700 mt-1">
                  {issueCount}
                  件の項目で問題が報告されています。お客様への説明と必要に応じて対応をお願いします。
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between">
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

export default function RentalChecklistPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <RentalChecklistPageContent />
    </Suspense>
  );
}
