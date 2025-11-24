'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Fuel, AlertTriangle, Calculator } from 'lucide-react';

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
  startedAt: string;
}

function ReturnFuelPageContent() {
  const router = useRouter();
  const [returnInspectionData, setReturnInspectionData] = useState<ReturnInspectionData | null>(
    null
  );
  const [isFuelFull, setIsFuelFull] = useState<boolean | null>(null);
  const [fuelLevel, setFuelLevel] = useState('');
  const [additionalCharges, setAdditionalCharges] = useState(0);
  const [fuelNotes, setFuelNotes] = useState('');

  // ガソリン料金計算の設定
  const FUEL_PRICE_PER_LITER = 170; // 円/L
  const FUEL_TANK_CAPACITY = 50; // L（一般的な乗用車）

  useEffect(() => {
    // セッションストレージから返却チェックシートデータを取得
    const initializeData = () => {
      const savedData = sessionStorage.getItem('returnInspectionData');
      if (savedData) {
        setReturnInspectionData(JSON.parse(savedData));
      } else {
        router.push('/return/select');
      }
    };

    initializeData();
  }, [router]);

  const handleFuelStatusChange = (status: boolean) => {
    setIsFuelFull(status);

    // 満タンの場合は追加料金をリセット
    if (status) {
      setAdditionalCharges(0);
      setFuelLevel('');
      setFuelNotes('');
    }
  };

  const handleFuelLevelChange = (level: string) => {
    setFuelLevel(level);

    // 燃料レベルに基づいて追加料金を計算
    if (level && !isFuelFull) {
      const levelPercent = parseInt(level);
      const missingFuel = FUEL_TANK_CAPACITY * ((100 - levelPercent) / 100);
      const charges = Math.ceil(missingFuel * FUEL_PRICE_PER_LITER);
      setAdditionalCharges(charges);
    }
  };

  const validateForm = () => {
    return isFuelFull !== null;
  };

  const handleNext = () => {
    if (!validateForm()) return;

    // セッションストレージのデータを更新
    const updatedData = {
      ...returnInspectionData,
      returnFuel: {
        isFull: isFuelFull,
        level: fuelLevel,
        additionalCharges: additionalCharges,
        notes: fuelNotes,
      },
    };

    sessionStorage.setItem('returnInspectionData', JSON.stringify(updatedData));

    router.push(`/return/damage?vehicleId=${returnInspectionData?.vehicleId}`);
  };

  const handleBack = () => {
    router.push(`/return/odometer?vehicleId=${returnInspectionData?.vehicleId}`);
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

  const fuelLevels = [
    { value: '100', label: '満タン (100%)', color: 'bg-green-100 text-green-800' },
    { value: '75', label: '3/4 (75%)', color: 'bg-yellow-100 text-yellow-800' },
    { value: '50', label: '1/2 (50%)', color: 'bg-orange-100 text-orange-800' },
    { value: '25', label: '1/4 (25%)', color: 'bg-red-100 text-red-800' },
    { value: '10', label: 'ほぼ空 (10%)', color: 'bg-red-100 text-red-800' },
  ];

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
                  返却チェックシート - ガソリン確認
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <span className="ml-2 text-sm font-medium text-green-600">走行距離</span>
            </div>
            <div className="w-16 h-1 bg-green-600 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <span className="ml-2 text-sm font-medium text-blue-600">ガソリン</span>
            </div>
            <div className="w-16 h-1 bg-gray-200 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <span className="ml-2 text-sm text-gray-600">キズ確認</span>
            </div>
            <div className="w-16 h-1 bg-gray-200 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                4
              </div>
              <span className="ml-2 text-sm text-gray-600">署名</span>
            </div>
          </div>
        </div>

        {/* Customer Information */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">お客様情報</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">お客様名</p>
              <p className="font-semibold text-gray-900">
                {returnInspectionData.rentalData?.customer_name}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">利用距離</p>
              <p className="font-semibold text-gray-900">
                {returnInspectionData.returnOdometer &&
                returnInspectionData.rentalData?.rental_odometer
                  ? `${(returnInspectionData.returnOdometer - returnInspectionData.rentalData.rental_odometer).toLocaleString()}km`
                  : '計算中...'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Fuel Status Check */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Fuel className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                ガソリン残量を確認してください
              </h2>
              <p className="text-gray-600">
                車両のガソリン残量を確認し、適切な選択肢を選んでください
              </p>
            </div>

            {/* Fuel Status Selection */}
            <div className="space-y-4 mb-6">
              <button
                onClick={() => handleFuelStatusChange(true)}
                className={`w-full p-4 border-2 rounded-xl transition-all duration-200 ${
                  isFuelFull === true
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isFuelFull === true ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                  >
                    <span className="text-white text-xl">⛽</span>
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">満タンで返却</h3>
                    <p className="text-sm text-gray-600">
                      ガソリンが満タンの状態で返却されています
                    </p>
                  </div>
                  {isFuelFull === true && (
                    <div className="ml-auto">
                      <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm">✓</span>
                      </div>
                    </div>
                  )}
                </div>
              </button>

              <button
                onClick={() => handleFuelStatusChange(false)}
                className={`w-full p-4 border-2 rounded-xl transition-all duration-200 ${
                  isFuelFull === false
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isFuelFull === false ? 'bg-orange-600' : 'bg-gray-300'
                    }`}
                  >
                    <span className="text-white text-xl">⚠️</span>
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">ガソリン不足</h3>
                    <p className="text-sm text-gray-600">
                      ガソリンが満タンではありません（追加料金が発生します）
                    </p>
                  </div>
                  {isFuelFull === false && (
                    <div className="ml-auto">
                      <div className="w-6 h-6 bg-orange-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm">✓</span>
                      </div>
                    </div>
                  )}
                </div>
              </button>
            </div>

            {/* Fuel Level Selection (if not full) */}
            {isFuelFull === false && (
              <div className="space-y-4">
                <h3 className="font-medium text-gray-900">現在のガソリン残量を選択してください</h3>
                <div className="space-y-2">
                  {fuelLevels.slice(1).map((level) => (
                    <button
                      key={level.value}
                      onClick={() => handleFuelLevelChange(level.value)}
                      className={`w-full p-3 border rounded-lg transition-all duration-200 text-left ${
                        fuelLevel === level.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`px-2 py-1 rounded-full text-xs font-medium ${level.color}`}
                          >
                            {level.value}%
                          </div>
                          <span className="font-medium text-gray-900">{level.label}</span>
                        </div>
                        {fuelLevel === level.value && (
                          <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Charge Calculation & Information */}
          <div className="space-y-6">
            {/* Charge Calculation */}
            {isFuelFull === false && fuelLevel && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center mb-4">
                  <Calculator className="h-6 w-6 text-orange-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">追加料金計算</h3>
                </div>

                <div className="space-y-4">
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-orange-700">現在の残量</p>
                        <p className="font-semibold text-orange-900">{fuelLevel}%</p>
                      </div>
                      <div>
                        <p className="text-orange-700">不足分</p>
                        <p className="font-semibold text-orange-900">
                          {100 - parseInt(fuelLevel)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-orange-700">ガソリン単価</p>
                        <p className="font-semibold text-orange-900">{FUEL_PRICE_PER_LITER}円/L</p>
                      </div>
                      <div>
                        <p className="text-orange-700">燃料タンク容量</p>
                        <p className="font-semibold text-orange-900">{FUEL_TANK_CAPACITY}L</p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-medium text-gray-900">追加料金</span>
                      <span className="text-2xl font-bold text-orange-600">
                        {additionalCharges.toLocaleString()}円
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">※ ガソリン代 + 給油手数料を含む</p>
                  </div>
                </div>
              </div>
            )}

            {/* Success Message for Full Tank */}
            {isFuelFull === true && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">✅</span>
                  </div>
                  <h3 className="text-lg font-semibold text-green-900 mb-2">
                    ありがとうございます！
                  </h3>
                  <p className="text-green-700">
                    満タンで返却いただいたため、追加料金は発生しません。
                  </p>
                </div>
              </div>
            )}

            {/* Notes Section */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">備考</h3>
              <textarea
                value={fuelNotes}
                onChange={(e) => setFuelNotes(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                rows={4}
                placeholder="ガソリンに関する特記事項があれば入力してください..."
              />
            </div>

            {/* Information */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-blue-900">ガソリン料金について</h4>
                  <ul className="text-sm text-blue-700 mt-2 space-y-1">
                    <li>• 満タン返却が基本となります</li>
                    <li>• 不足分は市価に給油手数料を加算</li>
                    <li>• 料金はレシートと共にご説明します</li>
                    <li>• クレジットカード決済も可能です</li>
                  </ul>
                </div>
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
            disabled={isFuelFull === null}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              isFuelFull !== null
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <span>次へ（キズ確認）</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </main>
    </div>
  );
}

export default function ReturnFuelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <ReturnFuelPageContent />
    </Suspense>
  );
}
