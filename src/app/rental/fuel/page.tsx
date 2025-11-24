'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Fuel, AlertTriangle } from 'lucide-react';

interface InspectionData {
  vehicleId?: string;
  vehicle?: {
    make?: string;
    model?: string;
    license_plate?: string;
  };
  odometer?: number;
}

function RentalFuelPageContent() {
  const router = useRouter();
  const [isFuelFull, setIsFuelFull] = useState<boolean | null>(null);
  const [fuelReason, setFuelReason] = useState('');
  const [inspectionData, setInspectionData] = useState<InspectionData | null>(null);

  useEffect(() => {
    const loadData = () => {
      // セッションストレージからチェックシートデータを取得
      const savedData = sessionStorage.getItem('rentalInspectionData');
      if (savedData) {
        setInspectionData(JSON.parse(savedData));
      } else {
        router.push('/rental/select');
      }
    };

    loadData();
  }, [router]);

  const handleFuelStatusChange = (status: boolean) => {
    setIsFuelFull(status);
    if (status) {
      setFuelReason(''); // 満タンの場合は理由をクリア
    }
  };

  const validateInput = () => {
    if (isFuelFull === null) {
      alert('ガソリンの状態を選択してください。');
      return false;
    }

    if (isFuelFull === false && !fuelReason.trim()) {
      alert('ガソリンが満タンでない理由を入力してください。');
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateInput()) return;

    // セッションストレージのデータを更新
    const updatedData = {
      ...inspectionData,
      isFuelFull,
      fuelReason: isFuelFull ? '' : fuelReason,
    };

    sessionStorage.setItem('rentalInspectionData', JSON.stringify(updatedData));

    router.push(`/rental/damage?vehicleId=${inspectionData?.vehicleId}`);
  };

  const handleBack = () => {
    router.push(
      `/rental/odometer?vehicleId=${inspectionData?.vehicleId}&vehicle=${encodeURIComponent(JSON.stringify(inspectionData?.vehicle))}`
    );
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
                  貸出チェックシート - ガソリン確認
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
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <span className="ml-2 text-sm font-medium text-blue-600">ガソリン</span>
            </div>
            <div className="w-16 h-1 bg-gray-200 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                4
              </div>
              <span className="ml-2 text-sm text-gray-600">キズ確認</span>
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

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Fuel className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              ガソリンの状態を確認してください
            </h2>
            <p className="text-gray-600">
              車両のガソリンが満タンかどうかを確認し、選択してください
            </p>
          </div>

          {/* Current Status Display */}
          <div className="bg-gray-50 rounded-lg p-4 mb-8">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">現在の走行距離</p>
              <p className="text-2xl font-bold text-gray-900">
                {inspectionData.odometer?.toLocaleString()}km
              </p>
            </div>
          </div>

          {/* Fuel Status Selection */}
          <div className="mb-8">
            <label className="block text-lg font-medium text-gray-700 mb-4">
              ガソリンの状態 <span className="text-red-500">*</span>
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full Tank Option */}
              <button
                onClick={() => handleFuelStatusChange(true)}
                className={`
                  p-6 rounded-xl border-2 transition-all duration-200 text-left
                  ${
                    isFuelFull === true
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }
                `}
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`
                    w-12 h-12 rounded-full flex items-center justify-center
                    ${isFuelFull === true ? 'bg-green-100' : 'bg-gray-100'}
                  `}
                  >
                    <Fuel
                      className={`h-6 w-6 ${isFuelFull === true ? 'text-green-600' : 'text-gray-600'}`}
                    />
                  </div>
                  <div>
                    <h3
                      className={`text-lg font-semibold ${isFuelFull === true ? 'text-green-900' : 'text-gray-900'}`}
                    >
                      満タン
                    </h3>
                    <p
                      className={`text-sm ${isFuelFull === true ? 'text-green-700' : 'text-gray-600'}`}
                    >
                      ガソリンは満タンです
                    </p>
                  </div>
                  {isFuelFull === true && (
                    <div className="ml-auto">
                      <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              </button>

              {/* Not Full Option */}
              <button
                onClick={() => handleFuelStatusChange(false)}
                className={`
                  p-6 rounded-xl border-2 transition-all duration-200 text-left
                  ${
                    isFuelFull === false
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }
                `}
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`
                    w-12 h-12 rounded-full flex items-center justify-center
                    ${isFuelFull === false ? 'bg-orange-100' : 'bg-gray-100'}
                  `}
                  >
                    <AlertTriangle
                      className={`h-6 w-6 ${isFuelFull === false ? 'text-orange-600' : 'text-gray-600'}`}
                    />
                  </div>
                  <div>
                    <h3
                      className={`text-lg font-semibold ${isFuelFull === false ? 'text-orange-900' : 'text-gray-900'}`}
                    >
                      満タンではない
                    </h3>
                    <p
                      className={`text-sm ${isFuelFull === false ? 'text-orange-700' : 'text-gray-600'}`}
                    >
                      ガソリンが不足しています
                    </p>
                  </div>
                  {isFuelFull === false && (
                    <div className="ml-auto">
                      <div className="w-6 h-6 bg-orange-600 rounded-full flex items-center justify-center">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Reason Input (only when not full) */}
          {isFuelFull === false && (
            <div className="mb-8">
              <label className="block text-lg font-medium text-gray-700 mb-4">
                理由・詳細 <span className="text-red-500">*</span>
              </label>
              <textarea
                value={fuelReason}
                onChange={(e) => setFuelReason(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                rows={4}
                placeholder="例: 約1/4不足、ガソリンスタンドで給油が必要"
              />
            </div>
          )}

          {/* Info Note */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-blue-900">注意事項</h4>
                <p className="text-sm text-blue-700 mt-1">
                  ガソリンが満タンでない場合は、お客様に事前にお知らせください。
                  返却時に同じ量での返却をお願いするか、給油代金を請求する場合があります。
                </p>
              </div>
            </div>
          </div>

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
              <span>次へ（キズ確認）</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function RentalFuelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <RentalFuelPageContent />
    </Suspense>
  );
}
