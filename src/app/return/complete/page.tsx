'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { inspectionsApi, vehiclesApi, damagesApi } from '@/lib/api';
import {
  CheckCircle,
  Download,
  Receipt,
  Car,
  User,
  Calendar,
  ArrowRight,
  Home,
} from 'lucide-react';
import { generateReturnPDF, downloadPDF } from '@/lib/pdf-generator';
import { ExtendedSession } from '@/types/session';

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

interface ReturnFuel {
  isFull: boolean;
  level?: string;
  additionalCharges?: number;
  notes?: string;
}

interface ReturnInspectionData {
  vehicleId: string;
  vehicle: Vehicle;
  rentalData: RentalData;
  returnOdometer?: number;
  returnFuel?: ReturnFuel;
  returnDamages?: Damage[];
  rentalDamages?: Damage[];
  returnChecklist?: Record<string, boolean>;
  returnChecklistNotes?: string;
  returnSignature?: string;
  returnCompletedAt?: string;
  customerInfo?: {
    staffName?: string;
    email?: string;
    phone?: string;
  };
  damages?: Damage[];
  checklist?: Record<string, boolean>;
  customerName?: string;
  fuelLevel?: boolean;
  isFuelFull?: boolean;
  signature?: string;
  odometer?: number;
  startedAt: string;
}

function ReturnCompletePageContent() {
  const router = useRouter();
  const { data: session } = useSession();
  const [returnInspectionData, setReturnInspectionData] = useState<ReturnInspectionData | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // セッションストレージから完了した返却チェックシートデータを取得
    const savedData = sessionStorage.getItem('returnInspectionData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setReturnInspectionData(data);
      setIsLoading(false);
    } else {
      router.push('/return/select');
    }
  }, [router]);

  const handleBackToDashboard = async () => {
    setIsLoading(true);

    try {
      // 返却検査記録をデータベースに保存
      const inspectionResult = await inspectionsApi.create({
        type: 'RETURN',
        vehicleId: returnInspectionData?.vehicle?.id || '',
        storeId: (session as ExtendedSession)?.storeData?.id || 'unknown',
        customerName: returnInspectionData?.customerName || '',
        customerEmail: '',
        customerPhone: '',
        staffName: '',
        odometer: returnInspectionData?.returnOdometer || returnInspectionData?.odometer || 0,
        fuelLevel: returnInspectionData?.fuelLevel ? 'FULL' : 'THREE_QUARTER',
        isFuelFull: returnInspectionData?.isFuelFull || false,
        signature: returnInspectionData?.signature || '',
        notes: '',
        checklistData: returnInspectionData?.checklist || {},
      });

      // 車両ステータスを「AVAILABLE」に変更
      await vehiclesApi.updateStatus(returnInspectionData?.vehicle?.id || '', 'AVAILABLE');

      // 新規損傷データも保存（もしある場合）
      if (returnInspectionData?.returnDamages && returnInspectionData.returnDamages.length > 0) {
        for (const damage of returnInspectionData.returnDamages) {
          await damagesApi.create({
            vehicleId: returnInspectionData.vehicle?.id,
            inspectionId: inspectionResult.id,
            positionX: damage.position?.x || 0,
            positionY: damage.position?.y || 0,
            type: (damage.type?.toUpperCase() || 'SCRATCH') as
              | 'SCRATCH'
              | 'DENT'
              | 'PAINT'
              | 'OTHER',
            size: (damage.size?.toUpperCase() || 'SMALL') as 'SMALL' | 'MEDIUM' | 'LARGE',
            description: damage.description || '',
            isExisting: false,
          });
        }
      }

      // セッションストレージをクリア
      sessionStorage.removeItem('returnInspectionData');

      // ダッシュボードに戻る
      router.push('/');
    } catch (error) {
      console.error('Save error:', error);
      alert(error instanceof Error ? error.message : '保存中にエラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewReturn = () => {
    // セッションストレージをクリア
    sessionStorage.removeItem('returnInspectionData');
    router.push('/return/select');
  };

  const handleNewRental = () => {
    // セッションストレージをクリア
    sessionStorage.removeItem('returnInspectionData');
    router.push('/rental/select');
  };

  const downloadReceipt = () => {
    if (!returnInspectionData) return;

    // const summary = getSummaryData();
    // const totalCharges = calculateTotalCharges();

    // 簡単な返却証明書をテキスト形式で作成
    /*
    const receipt = `
車両返却証明書
================

車両情報:
- メーカー: ${summary?.vehicle?.make}
- 車種: ${summary?.vehicle?.model}
- ナンバー: ${summary?.vehicle?.license_plate}
- 色: ${summary?.vehicle?.color}

お客様情報:
- 氏名: ${summary?.customerName}
- 返却日時: ${summary?.completedAt ? new Date(summary.completedAt).toLocaleString('ja-JP') : ''}

利用実績:
- 貸出時走行距離: ${summary?.rentalOdometer?.toLocaleString()}km
- 返却時走行距離: ${summary?.returnOdometer?.toLocaleString()}km
- 利用走行距離: ${summary?.distanceDriven?.toLocaleString()}km

チェック結果:
- ガソリン: ${summary?.isFuelFull ? '満タン' : '要補給'}
- 新しいキズ: ${summary?.newDamagesCount}件
- 既存のキズ: ${summary?.rentalDamagesCount}件
- チェックリスト問題: ${summary?.checklistIssues}件

${totalCharges > 0 ? `
追加料金:
- ガソリン代: ¥${summary?.fuelCharges?.toLocaleString() || '0'}
- キズ修理代: ¥${(summary?.newDamagesCount || 0) > 0 ? ((summary?.newDamagesCount || 0) * 15000).toLocaleString() : '0'}
- 清掃代: ¥${(summary?.checklistIssues || 0) > 0 ? ((summary?.checklistIssues || 0) * 3000).toLocaleString() : '0'}
- 合計: ¥${totalCharges.toLocaleString()}
` : '追加料金: なし'}

担当スタッフ: ${returnInspectionData.returnCustomerInfo?.staffName}

この度はご利用いただき、ありがとうございました。
    `.trim();
    */

    try {
      const summary = getSummaryData();

      // PDFを生成
      const pdfData = {
        type: 'RETURN' as const,
        vehicle: {
          make: summary?.vehicle?.make || '',
          model: summary?.vehicle?.model || '',
          licensePlate: summary?.vehicle?.license_plate || '',
          color: summary?.vehicle?.color || '',
        },
        customer: {
          name: summary?.customerName || '',
          email: returnInspectionData.customerInfo?.email || '',
          phone: returnInspectionData.customerInfo?.phone || '',
        },
        staff: {
          name: summary?.staffName || '',
        },
        odometer: summary?.returnOdometer || 0,
        previousOdometer: summary?.rentalOdometer || 0,
        isFuelFull: summary?.isFuelFull || false,
        damages: returnInspectionData.damages || [],
        checklist: returnInspectionData.checklist || {},
        signature: returnInspectionData.signature || '',
        completedAt: new Date().toISOString(),
        store: {
          name: (session as ExtendedSession)?.storeData?.name || '店舗名',
          address: (session as ExtendedSession)?.storeData?.address || '店舗住所',
          phone: (session as ExtendedSession)?.storeData?.phone || '店舗電話番号',
        },
      };

      const pdf = generateReturnPDF(pdfData);
      const filename = `return-receipt-${summary?.vehicle?.license_plate}-${new Date().toISOString().split('T')[0]}.pdf`;
      downloadPDF(pdf, filename);
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('PDFの生成に失敗しました。');
    }
  };

  const getSummaryData = () => {
    if (!returnInspectionData) return null;

    const rentalOdometer = returnInspectionData.rentalData?.rental_odometer || 0;
    const returnOdometer = returnInspectionData.returnOdometer || 0;
    const distanceDriven = returnOdometer - rentalOdometer;

    return {
      vehicle: returnInspectionData.vehicle,
      customerName: returnInspectionData.rentalData?.customer_name,
      staffName:
        returnInspectionData.customerInfo?.staffName ||
        returnInspectionData.rentalData?.staff_name ||
        '',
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
      completedAt: returnInspectionData.returnCompletedAt,
    };
  };

  const calculateTotalCharges = () => {
    const summary = getSummaryData();
    if (!summary) return 0;

    let total = 0;

    // ガソリン代
    total += summary.fuelCharges;

    // 新しいキズの修理代
    if (summary.newDamagesCount > 0) {
      total += summary.newDamagesCount * 15000;
    }

    // チェックリスト問題の清掃代
    if (summary.checklistIssues > 0) {
      total += summary.checklistIssues * 3000;
    }

    return total;
  };

  if (isLoading || !returnInspectionData) {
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
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">返却チェックシート完了</h1>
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
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            返却チェックシートが完了しました
          </h2>
          <p className="text-lg text-gray-600">
            ありがとうございました。車両の返却手続きが完了いたしました。
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Vehicle Info */}
          <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Car className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">車両情報</h3>
            <p className="text-sm text-gray-600">{summary?.vehicle?.make}</p>
            <p className="text-sm text-gray-600">{summary?.vehicle?.model}</p>
          </div>

          {/* Customer Info */}
          <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <User className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">お客様</h3>
            <p className="text-sm text-gray-600">{summary?.customerName}</p>
          </div>

          {/* Usage Distance */}
          <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-purple-600 font-bold">km</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">利用距離</h3>
            <p className="text-2xl font-bold text-purple-600">
              {summary?.distanceDriven?.toLocaleString()}
            </p>
            <p className="text-xs text-gray-600">km</p>
          </div>

          {/* Completion Time */}
          <div className="bg-white rounded-2xl shadow-xl p-6 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">返却日時</h3>
            <p className="text-sm text-gray-600">
              {summary?.completedAt
                ? new Date(summary.completedAt).toLocaleDateString('ja-JP')
                : ''}
            </p>
          </div>
        </div>

        {/* Inspection Results */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">チェック結果詳細</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">貸出時走行距離</span>
                <span className="font-medium text-gray-900">
                  {summary?.rentalOdometer?.toLocaleString()}km
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">返却時走行距離</span>
                <span className="font-medium text-gray-900">
                  {summary?.returnOdometer?.toLocaleString()}km
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-sm text-purple-700">利用走行距離</span>
                <span className="font-semibold text-purple-900">
                  {summary?.distanceDriven?.toLocaleString()}km
                </span>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">ガソリン状態</span>
                <span
                  className={`font-medium ${summary?.isFuelFull ? 'text-green-600' : 'text-orange-600'}`}
                >
                  {summary?.isFuelFull ? '満タン' : '要補給'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">新しいキズ</span>
                <span
                  className={`font-medium ${summary?.newDamagesCount === 0 ? 'text-green-600' : 'text-red-600'}`}
                >
                  {summary?.newDamagesCount}件
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">チェックリスト問題</span>
                <span
                  className={`font-medium ${summary?.checklistIssues === 0 ? 'text-green-600' : 'text-red-600'}`}
                >
                  {summary?.checklistIssues}件
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Charges */}
        {totalCharges > 0 ? (
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 mb-8">
            <div className="flex items-center mb-4">
              <Receipt className="h-6 w-6 text-orange-600 mr-3" />
              <h3 className="text-lg font-semibold text-orange-900">追加料金</h3>
            </div>

            <div className="space-y-3">
              {(summary?.fuelCharges || 0) > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-orange-700">ガソリン代</span>
                  <span className="font-medium text-orange-900">
                    ¥{summary?.fuelCharges?.toLocaleString()}
                  </span>
                </div>
              )}
              {(summary?.newDamagesCount || 0) > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-orange-700">キズ修理代 ({summary?.newDamagesCount}件)</span>
                  <span className="font-medium text-orange-900">
                    ¥{((summary?.newDamagesCount || 0) * 15000).toLocaleString()}
                  </span>
                </div>
              )}
              {(summary?.checklistIssues || 0) > 0 && (
                <div className="flex justify-between items-center">
                  <span className="text-orange-700">清掃代 ({summary?.checklistIssues}件)</span>
                  <span className="font-medium text-orange-900">
                    ¥{((summary?.checklistIssues || 0) * 3000).toLocaleString()}
                  </span>
                </div>
              )}

              <div className="border-t border-orange-300 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-orange-900">合計</span>
                  <span className="text-2xl font-bold text-orange-900">
                    ¥{totalCharges.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-8 text-center">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-green-900 mb-2">追加料金はありません</h3>
            <p className="text-green-700">
              車両を良好な状態で返却いただき、ありがとうございました。
            </p>
          </div>
        )}

        {/* Thank You Message */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8 text-center">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">ご利用ありがとうございました</h3>
          <div className="text-blue-700 space-y-2">
            <p>この度は当社のレンタカーサービスをご利用いただき、誠にありがとうございました。</p>
            <p>お客様のまたのご利用を心よりお待ちしております。</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4 print:hidden">
          {/* Receipt Download */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">証明書・レシート</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={downloadReceipt}
                className="flex items-center justify-center space-x-2 bg-blue-100 text-blue-700 px-4 py-3 rounded-lg font-medium hover:bg-blue-200 transition-colors"
              >
                <Download className="h-5 w-5" />
                <span>PDF証明書</span>
              </button>

              <button
                onClick={() => window.print()}
                className="flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 px-4 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                <Receipt className="h-5 w-5" />
                <span>印刷</span>
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={handleBackToDashboard}
              className="flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              <Home className="h-5 w-5" />
              <span>ダッシュボードに戻る</span>
            </button>

            <button
              onClick={handleNewReturn}
              className="flex items-center justify-center space-x-2 bg-orange-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-700 transition-colors"
            >
              <ArrowRight className="h-5 w-5" />
              <span>新しい返却チェックシート</span>
            </button>

            <button
              onClick={handleNewRental}
              className="flex items-center justify-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <Car className="h-5 w-5" />
              <span>新しい貸出チェックシート</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ReturnCompletePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <ReturnCompletePageContent />
    </Suspense>
  );
}
