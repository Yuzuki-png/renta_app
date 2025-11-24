'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import SignaturePad from '@/components/SignaturePad';
import { ArrowLeft, ArrowRight, User, Pen } from 'lucide-react';

interface InspectionData {
  vehicleId?: string;
  vehicle?: {
    make?: string;
    model?: string;
    license_plate?: string;
  };
  odometer?: number;
  isFuelFull?: boolean;
  fuelReason?: string;
  damages?: Array<{
    x: number;
    y: number;
    type: string;
    size: string;
    description: string;
  }>;
  existingDamages?: Array<{
    x: number;
    y: number;
    type: string;
    size: string;
    description: string;
  }>;
  checklist?: Record<string, boolean>;
  checklistNotes?: string;
}

function RentalSignaturePageContent() {
  const router = useRouter();
  const [inspectionData, setInspectionData] = useState<InspectionData | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [signature, setSignature] = useState<string | null>(null);
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    const loadData = () => {
      // セッションストレージからチェックシートデータを取得
      const savedData = sessionStorage.getItem('rentalInspectionData');
      if (savedData) {
        const data = JSON.parse(savedData);
        setInspectionData(data);
      } else {
        router.push('/rental/select');
      }
    };

    loadData();
  }, [router]);

  const handleNameChange = (value: string) => {
    setCustomerName(value);

    // Clear error when user starts typing
    if (errors.name) {
      setErrors((prev) => ({
        ...prev,
        name: '',
      }));
    }
  };

  const handleSignatureSave = (signatureDataUrl: string) => {
    setSignature(signatureDataUrl);
    setShowSignaturePad(false);
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!customerName.trim()) {
      newErrors.name = 'お客様のお名前を入力してください';
    }

    if (!signature) {
      newErrors.signature = 'お客様の署名をお願いします';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateForm()) return;

    // セッションストレージのデータを更新
    const updatedData = {
      ...inspectionData,
      customerName: customerName,
      signature: signature,
      completedAt: new Date().toISOString(),
    };

    sessionStorage.setItem('rentalInspectionData', JSON.stringify(updatedData));

    router.push(`/rental/complete?vehicleId=${inspectionData?.vehicleId}`);
  };

  const handleBack = () => {
    router.push(`/rental/checklist?vehicleId=${inspectionData?.vehicleId}`);
  };

  const getSummaryData = () => {
    if (!inspectionData) return null;

    return {
      vehicle: inspectionData.vehicle,
      odometer: inspectionData.odometer,
      isFuelFull: inspectionData.isFuelFull,
      fuelReason: inspectionData.fuelReason,
      damagesCount: inspectionData.damages?.length || 0,
      existingDamagesCount: inspectionData.existingDamages?.length || 0,
      checklistIssues: inspectionData.checklist
        ? Object.entries(inspectionData.checklist).filter(([, value]) => value === false).length
        : 0,
    };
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

  const summary = getSummaryData();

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
                  貸出チェックシート - 署名・確認
                </h1>
                <p className="text-sm text-gray-600">
                  {summary?.vehicle?.make} {summary?.vehicle?.model} (
                  {summary?.vehicle?.license_plate})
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
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <span className="ml-2 text-sm font-medium text-green-600">チェックリスト</span>
            </div>
            <div className="w-16 h-1 bg-green-600 rounded"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                6
              </div>
              <span className="ml-2 text-sm font-medium text-blue-600">署名</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Summary */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">チェック結果サマリー</h2>

            <div className="space-y-4">
              {/* Vehicle Info */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-700 mb-2">車両情報</h3>
                <p className="text-lg font-semibold text-gray-900">
                  {summary?.vehicle?.make} {summary?.vehicle?.model}
                </p>
                <p className="text-sm text-gray-600">{summary?.vehicle?.license_plate}</p>
              </div>

              {/* Odometer */}
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-gray-600">走行距離</span>
                <span className="font-medium">{summary?.odometer?.toLocaleString()}km</span>
              </div>

              {/* Fuel Status */}
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-gray-600">ガソリン</span>
                <span
                  className={`font-medium ${summary?.isFuelFull ? 'text-green-600' : 'text-orange-600'}`}
                >
                  {summary?.isFuelFull ? '満タン' : '不足あり'}
                </span>
              </div>

              {/* Damages */}
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-gray-600">新しいキズ</span>
                <span
                  className={`font-medium ${summary?.damagesCount === 0 ? 'text-green-600' : 'text-orange-600'}`}
                >
                  {summary?.damagesCount}件
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-gray-600">既存のキズ</span>
                <span className="font-medium text-gray-600">{summary?.existingDamagesCount}件</span>
              </div>

              {/* Checklist Issues */}
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-sm text-gray-600">チェックリスト問題</span>
                <span
                  className={`font-medium ${summary?.checklistIssues === 0 ? 'text-green-600' : 'text-red-600'}`}
                >
                  {summary?.checklistIssues}件
                </span>
              </div>

              {/* Special Notes */}
              {!summary?.isFuelFull && summary?.fuelReason && (
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <p className="text-sm font-medium text-orange-800">ガソリン不足の理由</p>
                  <p className="text-sm text-orange-700 mt-1">{summary.fuelReason}</p>
                </div>
              )}

              {inspectionData.checklistNotes && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm font-medium text-blue-800">チェックリスト備考</p>
                  <p className="text-sm text-blue-700 mt-1">{inspectionData.checklistNotes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Customer Info & Signature */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Pen className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">お客様署名</h2>
              <p className="text-gray-600">貸出内容をご確認の上、署名をお願いします</p>
            </div>

            <div className="space-y-6">
              {/* Customer Name */}
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-4">
                  お客様氏名 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-6 w-6 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className={`w-full pl-12 pr-4 py-4 text-lg border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="例: 田中太郎"
                  />
                </div>
                {errors.name && <p className="mt-2 text-sm text-red-600">{errors.name}</p>}
              </div>

              {/* Signature */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  お客様の署名 <span className="text-red-500">*</span>
                </label>

                {signature ? (
                  <div className="relative">
                    <Image
                      src={signature}
                      alt="お客様の署名"
                      width={400}
                      height={128}
                      className="w-full h-32 border border-gray-300 rounded-lg bg-gray-50 object-contain"
                    />
                    <button
                      onClick={() => setShowSignaturePad(true)}
                      className="absolute top-2 right-2 bg-blue-600 text-white p-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                    >
                      再署名
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowSignaturePad(true)}
                    className={`w-full h-32 border-2 border-dashed rounded-lg flex items-center justify-center transition-colors ${
                      errors.signature
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-300 bg-gray-50 hover:border-gray-400'
                    }`}
                  >
                    <div className="text-center">
                      <Pen className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">署名をお願いします</p>
                    </div>
                  </button>
                )}

                {errors.signature && (
                  <p className="mt-1 text-sm text-red-600">{errors.signature}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-between">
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
            <span>完了</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </main>

      {/* Signature Modal */}
      <SignaturePad
        isOpen={showSignaturePad}
        onSave={handleSignatureSave}
        onCancel={() => setShowSignaturePad(false)}
        title="お客様の署名をお願いします"
      />
    </div>
  );
}

export default function RentalSignaturePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <RentalSignaturePageContent />
    </Suspense>
  );
}
