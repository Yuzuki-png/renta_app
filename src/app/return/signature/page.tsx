'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import SignaturePad from '@/components/SignaturePad';
import { ArrowLeft, ArrowRight, User, Pen, AlertTriangle, Calculator } from 'lucide-react';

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
  returnChecklist?: Record<string, boolean>;
  returnChecklistNotes?: string;
  returnCustomerName?: string;
  returnSignature?: string;
  returnCompletedAt?: string;
  status?: string;
  startedAt: string;
}

function ReturnSignaturePageContent() {
  const router = useRouter();
  const [returnInspectionData, setReturnInspectionData] = useState<ReturnInspectionData | null>(
    null
  );
  const [customerName, setCustomerName] = useState('');
  const [signature, setSignature] = useState<string | null>(null);
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    // セッションストレージから返却チェックシートデータを取得
    const initializeData = () => {
      const savedData = sessionStorage.getItem('returnInspectionData');
      if (savedData) {
        const data = JSON.parse(savedData);
        setReturnInspectionData(data);

        // レンタルデータからお客様情報を設定
        if (data.rentalData) {
          setCustomerName(data.rentalData.customer_name || '');
        }
      } else {
        router.push('/return/select');
      }
    };

    initializeData();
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
      ...returnInspectionData,
      returnCustomerName: customerName,
      returnSignature: signature,
      returnCompletedAt: new Date().toISOString(),
      status: 'completed',
    };

    sessionStorage.setItem('returnInspectionData', JSON.stringify(updatedData));

    router.push(`/return/complete?vehicleId=${returnInspectionData?.vehicleId}`);
  };

  const handleBack = () => {
    router.push(`/return/checklist?vehicleId=${returnInspectionData?.vehicleId}`);
  };

  const getSummaryData = () => {
    if (!returnInspectionData) return null;

    const rentalOdometer = returnInspectionData.rentalData?.rental_odometer || 0;
    const returnOdometer = returnInspectionData.returnOdometer || 0;
    const distanceDriven = returnOdometer - rentalOdometer;

    return {
      vehicle: returnInspectionData.vehicle,
      customerName: returnInspectionData.rentalData?.customer_name,
      rentalOdometer: rentalOdometer,
      returnOdometer: returnOdometer,
      distanceDriven: distanceDriven,
      fuelCharges: returnInspectionData.returnFuel?.additionalCharges || 0,
      isFuelFull: returnInspectionData.returnFuel?.isFull,
      newDamagesCount: returnInspectionData.returnDamages?.length || 0,
      rentalDamagesCount: returnInspectionData.rentalDamages?.length || 0,
      checklistIssues: returnInspectionData.returnChecklist
        ? Object.values(returnInspectionData.returnChecklist).filter((v: boolean) => v === false)
            .length
        : 0,
      completedAt: returnInspectionData.returnCompletedAt || new Date().toISOString(),
    };
  };

  const calculateTotalCharges = () => {
    const summary = getSummaryData();
    if (!summary) return 0;

    let total = 0;

    // ガソリン代
    total += summary.fuelCharges;

    // 新しいキズの修理代（仮計算）
    if (summary.newDamagesCount > 0) {
      total += summary.newDamagesCount * 15000; // 1件あたり15,000円と仮定
    }

    // チェックリスト問題の清掃代（仮計算）
    if (summary.checklistIssues > 0) {
      total += summary.checklistIssues * 3000; // 1件あたり3,000円と仮定
    }

    return total;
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

  const summary = getSummaryData();
  const totalCharges = calculateTotalCharges();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b print:hidden">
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
                  返却チェックシート - 署名・確認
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
        <div className="mb-8 print:hidden">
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
          {/* Return Inspection Summary */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              返却チェックシート結果サマリー
            </h2>

            <div className="space-y-4">
              {/* Vehicle Info */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-700 mb-2">車両情報</h3>
                <p className="text-lg font-semibold text-gray-900">
                  {summary?.vehicle?.make} {summary?.vehicle?.model}
                </p>
                <p className="text-sm text-gray-600">
                  {summary?.vehicle?.license_plate} • {summary?.vehicle?.color}
                </p>
              </div>

              {/* Usage Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">貸出時走行距離</p>
                  <p className="font-semibold text-blue-900">
                    {summary?.rentalOdometer?.toLocaleString()}km
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700">返却時走行距離</p>
                  <p className="font-semibold text-green-900">
                    {summary?.returnOdometer?.toLocaleString()}km
                  </p>
                </div>
              </div>

              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-700">利用走行距離</p>
                <p className="font-semibold text-purple-900">
                  {summary?.distanceDriven?.toLocaleString()}km
                </p>
              </div>

              {/* Inspection Results */}
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-gray-600">ガソリン</span>
                  <span
                    className={`font-medium ${summary?.isFuelFull ? 'text-green-600' : 'text-orange-600'}`}
                  >
                    {summary?.isFuelFull ? '満タン' : '要補給'}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-gray-600">新しいキズ</span>
                  <span
                    className={`font-medium ${summary?.newDamagesCount === 0 ? 'text-green-600' : 'text-red-600'}`}
                  >
                    {summary?.newDamagesCount}件
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-gray-600">既存のキズ</span>
                  <span className="font-medium text-gray-600">{summary?.rentalDamagesCount}件</span>
                </div>

                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-sm text-gray-600">チェックリスト問題</span>
                  <span
                    className={`font-medium ${summary?.checklistIssues === 0 ? 'text-green-600' : 'text-red-600'}`}
                  >
                    {summary?.checklistIssues}件
                  </span>
                </div>
              </div>

              {/* Additional Charges */}
              {totalCharges > 0 && (
                <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="flex items-center mb-3">
                    <Calculator className="h-5 w-5 text-orange-600 mr-2" />
                    <h4 className="font-medium text-orange-900">追加料金</h4>
                  </div>
                  <div className="space-y-2 text-sm">
                    {(summary?.fuelCharges || 0) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-orange-700">ガソリン代</span>
                        <span className="font-medium text-orange-900">
                          ¥{summary?.fuelCharges?.toLocaleString()}
                        </span>
                      </div>
                    )}
                    {(summary?.newDamagesCount || 0) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-orange-700">
                          キズ修理代 ({summary?.newDamagesCount}件)
                        </span>
                        <span className="font-medium text-orange-900">
                          ¥{((summary?.newDamagesCount || 0) * 15000).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {(summary?.checklistIssues || 0) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-orange-700">
                          清掃代 ({summary?.checklistIssues}件)
                        </span>
                        <span className="font-medium text-orange-900">
                          ¥{((summary?.checklistIssues || 0) * 3000).toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-semibold">
                        <span className="text-orange-900">合計</span>
                        <span className="text-orange-900">¥{totalCharges.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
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
              <p className="text-gray-600">返却内容をご確認の上、署名をお願いします</p>
            </div>

            <div className="space-y-8">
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
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={signature}
                      alt="Customer signature"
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
                      <p className="text-sm text-gray-600">返却内容の確認と署名をお願いします</p>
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

        {/* Important Notice */}
        {totalCharges > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 mt-8">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-6 w-6 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="text-lg font-medium text-yellow-900">追加料金のご確認</h4>
                <p className="text-yellow-700 mt-2">
                  返却チェックシートの結果、追加料金が発生いたします。内容をご確認いただき、
                  ご了承いただけましたら署名をお願いいたします。
                </p>
                <div className="mt-3 p-3 bg-yellow-100 rounded-lg">
                  <p className="text-yellow-900 font-semibold">
                    追加料金合計: ¥{totalCharges.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between mt-8 print:hidden">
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
        title="返却内容の確認と署名をお願いします"
      />
    </div>
  );
}

export default function ReturnSignaturePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <ReturnSignaturePageContent />
    </Suspense>
  );
}
