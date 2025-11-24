'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import CameraCapture from '@/components/CameraCapture';
import { ArrowLeft, ArrowRight, Camera, AlertTriangle, TrendingUp } from 'lucide-react';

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
  odometerPhoto?: File | null;
  odometerPhotoUrl?: string | null;
  startedAt: string;
}

function ReturnOdometerPageContent() {
  const router = useRouter();
  const [returnInspectionData, setReturnInspectionData] = useState<ReturnInspectionData | null>(
    null
  );
  const [currentOdometer, setCurrentOdometer] = useState('');
  const [odometerPhoto, setOdometerPhoto] = useState<File | null>(null);
  const [odometerPhotoUrl, setOdometerPhotoUrl] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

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

  const handleOdometerChange = (value: string) => {
    // 数字のみ許可
    const numericValue = value.replace(/[^0-9]/g, '');
    setCurrentOdometer(numericValue);

    // エラーをクリア
    if (errors.odometer) {
      setErrors((prev) => ({ ...prev, odometer: '' }));
    }
  };

  const handlePhotoCapture = (file: File) => {
    setOdometerPhoto(file);
    setOdometerPhotoUrl(URL.createObjectURL(file));
    setShowCamera(false);

    // エラーをクリア
    if (errors.photo) {
      setErrors((prev) => ({ ...prev, photo: '' }));
    }
  };

  const removePhoto = () => {
    if (odometerPhotoUrl) {
      URL.revokeObjectURL(odometerPhotoUrl);
    }
    setOdometerPhoto(null);
    setOdometerPhotoUrl(null);
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!currentOdometer.trim()) {
      newErrors.odometer = '現在の走行距離を入力してください';
    } else {
      const odometerValue = parseInt(currentOdometer);
      const rentalOdometer = returnInspectionData?.rentalData?.rental_odometer || 0;

      if (odometerValue < rentalOdometer) {
        newErrors.odometer = `走行距離は貸出時（${rentalOdometer.toLocaleString()}km）以上である必要があります`;
      }

      if (odometerValue > rentalOdometer + 10000) {
        newErrors.odometer = '走行距離が異常に多いです。確認してください';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateForm()) return;

    // セッションストレージのデータを更新
    const updatedData = {
      ...returnInspectionData,
      returnOdometer: parseInt(currentOdometer),
      odometerPhoto: odometerPhoto,
      odometerPhotoUrl: odometerPhotoUrl,
    };

    sessionStorage.setItem('returnInspectionData', JSON.stringify(updatedData));

    router.push(`/return/fuel?vehicleId=${returnInspectionData?.vehicleId}`);
  };

  const handleBack = () => {
    router.push('/return/select');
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

  const rentalOdometer = returnInspectionData.rentalData?.rental_odometer || 0;
  const currentOdometerValue = parseInt(currentOdometer) || 0;
  const distanceDriven =
    currentOdometerValue > rentalOdometer ? currentOdometerValue - rentalOdometer : 0;
  const averageDailyDistance = 50; // 平均的な1日の走行距離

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
                  返却チェックシート - 走行距離確認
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
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                1
              </div>
              <span className="ml-2 text-sm font-medium text-blue-600">走行距離</span>
            </div>
            <div className="w-16 h-1 bg-gray-200 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <span className="ml-2 text-sm text-gray-600">ガソリン</span>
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

        {/* Rental Information */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">貸出情報</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-blue-800 mb-2">お客様名</h3>
              <p className="text-lg font-semibold text-blue-900">
                {returnInspectionData.rentalData?.customer_name}
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-green-800 mb-2">貸出日時</h3>
              <p className="text-sm font-semibold text-green-900">
                {new Date(returnInspectionData.rentalData?.rental_start).toLocaleString('ja-JP')}
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-purple-800 mb-2">貸出時走行距離</h3>
              <p className="text-lg font-semibold text-purple-900">
                {rentalOdometer.toLocaleString()}km
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Odometer Input */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">現在の走行距離入力</h2>

            <div className="space-y-6">
              {/* Odometer Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  現在の走行距離 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={currentOdometer}
                    onChange={(e) => handleOdometerChange(e.target.value)}
                    className={`w-full px-4 py-3 text-2xl font-bold border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-center ${
                      errors.odometer ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="000000"
                  />
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <span className="text-gray-500 font-medium">km</span>
                  </div>
                </div>
                {errors.odometer && <p className="mt-1 text-sm text-red-600">{errors.odometer}</p>}
              </div>

              {/* Distance Analysis */}
              {currentOdometer && parseInt(currentOdometer) >= rentalOdometer && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">走行距離分析</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">利用距離</span>
                      <span className="text-sm font-medium text-gray-900">
                        {distanceDriven.toLocaleString()}km
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">1日平均</span>
                      <span
                        className={`text-sm font-medium ${
                          distanceDriven / 7 > averageDailyDistance
                            ? 'text-orange-600'
                            : 'text-green-600'
                        }`}
                      >
                        {Math.round(distanceDriven / 7)}km/日
                      </span>
                    </div>
                  </div>

                  {distanceDriven / 7 > averageDailyDistance && (
                    <div className="mt-3 flex items-start space-x-2">
                      <TrendingUp className="h-4 w-4 text-orange-500 mt-0.5" />
                      <p className="text-xs text-orange-700">
                        平均より多く利用されています（平均{averageDailyDistance}km/日）
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Photo Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  オドメーター写真 <span className="text-gray-400 text-sm">(任意)</span>
                </label>

                {odometerPhotoUrl ? (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={odometerPhotoUrl}
                      alt="走行距離計の写真"
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <button
                      onClick={removePhoto}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                    >
                      <span className="sr-only">削除</span>×
                    </button>
                    <button
                      onClick={() => setShowCamera(true)}
                      className="absolute bottom-2 right-2 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      再撮影
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowCamera(true)}
                    className={`w-full h-48 border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-colors ${
                      errors.photo
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-300 bg-gray-50 hover:border-gray-400'
                    }`}
                  >
                    <Camera className="h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-sm text-gray-600 font-medium">オドメーターを撮影</p>
                    <p className="text-xs text-gray-500 mt-1">
                      数値がはっきり見えるように撮影してください
                    </p>
                  </button>
                )}

                {errors.photo && <p className="mt-1 text-sm text-red-600">{errors.photo}</p>}
              </div>
            </div>
          </div>

          {/* Information Panel */}
          <div className="space-y-6">
            {/* Comparison */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">走行距離比較</h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-blue-900">貸出時</p>
                    <p className="text-xs text-blue-700">
                      {new Date(returnInspectionData.rentalData?.rental_start).toLocaleDateString(
                        'ja-JP'
                      )}
                    </p>
                  </div>
                  <p className="text-xl font-bold text-blue-900">
                    {rentalOdometer.toLocaleString()}km
                  </p>
                </div>

                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-green-900">返却時</p>
                    <p className="text-xs text-green-700">
                      {new Date().toLocaleDateString('ja-JP')}
                    </p>
                  </div>
                  <p className="text-xl font-bold text-green-900">
                    {currentOdometerValue > 0 ? currentOdometerValue.toLocaleString() : '---'}km
                  </p>
                </div>

                {distanceDriven > 0 && (
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-purple-900">利用距離</p>
                      <p className="text-xs text-purple-700">差分</p>
                    </div>
                    <p className="text-xl font-bold text-purple-900">
                      +{distanceDriven.toLocaleString()}km
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-blue-900">注意事項</h4>
                  <ul className="text-sm text-blue-700 mt-2 space-y-1">
                    <li>• オドメーターの数値を正確に入力してください</li>
                    <li>• 写真は数値がはっきり見えるように撮影</li>
                    <li>• 貸出時より少ない値は入力できません</li>
                    <li>• 異常に多い走行距離の場合は確認が必要です</li>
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
            className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <span>次へ（ガソリン確認）</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </main>

      {/* Camera Modal */}
      <CameraCapture
        isOpen={showCamera}
        onCapture={handlePhotoCapture}
        onCancel={() => setShowCamera(false)}
        title="オドメーターを撮影"
      />
    </div>
  );
}

export default function ReturnOdometerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <ReturnOdometerPageContent />
    </Suspense>
  );
}
