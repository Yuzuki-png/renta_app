'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import CameraCapture from '@/components/CameraCapture';
import { ArrowLeft, ArrowRight, Camera, Gauge, X } from 'lucide-react';

interface Vehicle {
  id: string;
  make: string;
  model: string;
  license_plate: string;
  color: string | null;
  current_odometer: number | null;
  initial_odometer: number;
  status: string;
}

function RentalOdometerPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [odometer, setOdometer] = useState('');
  const [odometerPhoto, setOdometerPhoto] = useState<File | null>(null);
  const [odometerPhotoUrl, setOdometerPhotoUrl] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadVehicleData = () => {
      const vehicleData = searchParams.get('vehicle');
      if (vehicleData) {
        try {
          const parsedVehicle = JSON.parse(decodeURIComponent(vehicleData));
          setVehicle(parsedVehicle);
          // 現在の走行距離を初期値として設定
          setOdometer(
            (parsedVehicle.current_odometer || parsedVehicle.initial_odometer).toString()
          );
        } catch (error) {
          console.error('Failed to parse vehicle data:', error);
          router.push('/rental/select');
        }
      } else {
        router.push('/rental/select');
      }
    };

    loadVehicleData();
  }, [searchParams, router]);

  const handleOdometerChange = (value: string) => {
    // 数字のみ許可
    const numericValue = value.replace(/[^0-9]/g, '');
    setOdometer(numericValue);
    setError('');
  };

  const handlePhotoCapture = (file: File) => {
    setOdometerPhoto(file);
    setOdometerPhotoUrl(URL.createObjectURL(file));
    setShowCamera(false);
  };

  const removePhoto = () => {
    if (odometerPhotoUrl) {
      URL.revokeObjectURL(odometerPhotoUrl);
    }
    setOdometerPhoto(null);
    setOdometerPhotoUrl(null);
  };

  const validateInput = () => {
    if (!odometer) {
      setError('走行距離を入力してください。');
      return false;
    }

    const currentOdometer = parseInt(odometer);
    const previousOdometer = vehicle?.current_odometer || vehicle?.initial_odometer || 0;

    if (currentOdometer < previousOdometer) {
      setError(`走行距離は前回の${previousOdometer.toLocaleString()}km以上である必要があります。`);
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateInput()) return;

    const inspectionData = {
      vehicleId: vehicle?.id,
      vehicle: vehicle,
      odometer: parseInt(odometer),
      odometerPhoto: odometerPhoto,
      odometerPhotoUrl: odometerPhotoUrl,
    };

    // データをセッションストレージに保存
    sessionStorage.setItem('rentalInspectionData', JSON.stringify(inspectionData));

    router.push(`/rental/fuel?vehicleId=${vehicle?.id}`);
  };

  const handleBack = () => {
    router.push('/rental/select');
  };

  if (!vehicle) {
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
                  貸出チェックシート - 走行距離入力
                </h1>
                <p className="text-sm text-gray-600">
                  {vehicle.make} {vehicle.model} ({vehicle.license_plate})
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
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <span className="ml-2 text-sm font-medium text-blue-600">走行距離</span>
            </div>
            <div className="w-16 h-1 bg-gray-200 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <span className="ml-2 text-sm text-gray-600">ガソリン</span>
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
              <Gauge className="h-8 w-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              現在の走行距離を入力してください
            </h2>
            <p className="text-gray-600">
              車両のメーターを確認し、正確な走行距離を入力してください
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Current Vehicle Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-8">
            <h3 className="text-lg font-medium text-gray-900 mb-2">車両情報</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">車種:</span>
                <span className="ml-2 font-medium">
                  {vehicle.make} {vehicle.model}
                </span>
              </div>
              <div>
                <span className="text-gray-600">ナンバー:</span>
                <span className="ml-2 font-medium font-mono">{vehicle.license_plate}</span>
              </div>
              <div>
                <span className="text-gray-600">前回走行距離:</span>
                <span className="ml-2 font-medium">
                  {(vehicle.current_odometer || vehicle.initial_odometer).toLocaleString()}km
                </span>
              </div>
            </div>
          </div>

          {/* Odometer Input */}
          <div className="mb-8">
            <label className="block text-lg font-medium text-gray-700 mb-4">
              現在の走行距離 (km) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={odometer}
                onChange={(e) => handleOdometerChange(e.target.value)}
                className="w-full text-3xl font-mono text-center py-4 px-6 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="例: 45000"
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                <span className="text-gray-400 text-xl">km</span>
              </div>
            </div>
          </div>

          {/* Photo Section */}
          <div className="mb-8">
            <label className="block text-lg font-medium text-gray-700 mb-4">
              メーター写真 <span className="text-gray-400 text-sm">(任意)</span>
            </label>

            {!odometerPhotoUrl ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">車両のメーターを撮影してください</p>
                <button
                  onClick={() => setShowCamera(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto"
                >
                  <Camera className="h-5 w-5" />
                  <span>写真を撮影</span>
                </button>
              </div>
            ) : (
              <div className="relative">
                <Image
                  src={odometerPhotoUrl}
                  alt="走行距離メーターの写真"
                  width={400}
                  height={300}
                  className="w-full max-w-md mx-auto rounded-lg shadow-lg object-cover"
                />
                <button
                  onClick={removePhoto}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="mt-4 text-center">
                  <button
                    onClick={() => setShowCamera(true)}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700 transition-colors"
                  >
                    撮り直し
                  </button>
                </div>
              </div>
            )}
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
              <span>次へ（ガソリン確認）</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </main>

      {/* Camera Modal */}
      <CameraCapture
        isOpen={showCamera}
        onCapture={handlePhotoCapture}
        onCancel={() => setShowCamera(false)}
        title="メーター写真を撮影"
      />
    </div>
  );
}

export default function RentalOdometerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <RentalOdometerPageContent />
    </Suspense>
  );
}
