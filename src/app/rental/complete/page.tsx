'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { inspectionsApi, vehiclesApi, damagesApi } from '@/lib/api';
import { CheckCircle, Download, Car, User, Clock, ArrowRight } from 'lucide-react';
import { generateRentalPDF, downloadPDF } from '@/lib/pdf-generator';
import { ExtendedSession } from '@/types/session';

interface InspectionData {
  vehicleId?: string;
  vehicle?: {
    id?: string;
    make?: string;
    model?: string;
    license_plate?: string;
    nickname?: string;
    color?: string;
  };
  customerInfo?: {
    name?: string;
    email?: string;
    phone?: string;
    staffName?: string;
  };
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  staffName?: string;
  odometer?: number;
  fuelLevel?: string;
  isFuelFull?: boolean;
  signature?: string;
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
  completedAt?: string;
}

function RentalCompletePageContent() {
  const router = useRouter();
  const { data: session } = useSession();
  const [inspectionData, setInspectionData] = useState<InspectionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // セッションストレージから完了したチェックシートデータを取得
    const savedData = sessionStorage.getItem('rentalInspectionData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setInspectionData(data);

      // チェックシート完了のフラグを設定
      const finalData = {
        ...data,
        status: 'completed',
        completedAt: data.completedAt || new Date().toISOString(),
        rentalStartedAt: new Date().toISOString(),
      };

      sessionStorage.setItem('rentalInspectionData', JSON.stringify(finalData));
      setIsLoading(false);
    } else {
      router.push('/rental/select');
    }
  }, [router]);

  const handleNewRental = () => {
    // セッションストレージをクリアして新しい貸出チェックシートを開始
    sessionStorage.removeItem('rentalInspectionData');
    router.push('/rental/select');
  };

  const handleReturnToHome = async () => {
    setIsLoading(true);

    try {
      // NextAuth セッションからstoreIdを取得
      const storeData = (session as ExtendedSession)?.storeData;
      const storeId = storeData?.id;

      if (!storeId) {
        throw new Error('店舗情報が見つかりません。ログインし直してください。');
      }

      // 検査記録を保存
      const vehicleId = inspectionData?.vehicle?.id || inspectionData?.vehicleId;

      if (!vehicleId) {
        throw new Error('車両情報が見つかりません');
      }

      const inspectionPayload = {
        type: 'RENTAL' as const,
        vehicleId: vehicleId,
        storeId: storeId,
        customerName: inspectionData?.customerName || '',
        customerEmail: inspectionData?.customerEmail || '',
        customerPhone: inspectionData?.customerPhone || '',
        staffName: inspectionData?.staffName || '',
        odometer: inspectionData?.odometer || 0,
        fuelLevel: (inspectionData?.fuelLevel || 'FULL') as
          | 'EMPTY'
          | 'QUARTER'
          | 'HALF'
          | 'THREE_QUARTER'
          | 'FULL',
        isFuelFull: true,
        signature: inspectionData?.signature,
        notes: '',
        checklistData: inspectionData?.checklist || {},
      };

      const inspection = await inspectionsApi.create(inspectionPayload);

      // 車両ステータスを「RENTED」に変更
      await vehiclesApi.updateStatus(vehicleId, 'RENTED');

      // 損傷データも保存
      if (inspectionData?.damages && inspectionData.damages.length > 0) {
        for (const damage of inspectionData.damages) {
          await damagesApi.create({
            vehicleId: vehicleId,
            inspectionId: inspection.id,
            positionX: damage.x,
            positionY: damage.y,
            type: damage.type as 'SCRATCH' | 'DENT' | 'PAINT' | 'OTHER',
            size: damage.size as 'SMALL' | 'MEDIUM' | 'LARGE',
            description: damage.description,
            isExisting: false,
          });
        }
      }

      // セッションストレージをクリア
      sessionStorage.removeItem('rentalInspectionData');

      router.push('/');
    } catch (error) {
      console.error('Save error:', error);
      alert(
        `Save error: ${error instanceof Error ? error.message : 'データの保存でエラーが発生しました。'}`
      );
      setIsLoading(false);
    }
  };

  const handleStartReturn = () => {
    router.push(`/return/select?vehicleId=${inspectionData?.vehicleId}`);
  };

  const downloadReport = () => {
    if (!inspectionData) return;

    try {
      // PDFを生成
      const pdfData = {
        type: 'RENTAL' as const,
        vehicle: {
          make: inspectionData.vehicle?.make || '',
          model: inspectionData.vehicle?.model || '',
          licensePlate: inspectionData.vehicle?.license_plate || '',
          color: inspectionData.vehicle?.color || '',
        },
        customer: {
          name: inspectionData.customerInfo?.name || '',
          email: inspectionData.customerInfo?.email || '',
          phone: inspectionData.customerInfo?.phone || '',
        },
        staff: {
          name: inspectionData.customerInfo?.staffName || '',
        },
        odometer: inspectionData.odometer || 0,
        isFuelFull: inspectionData.isFuelFull || false,
        damages: inspectionData.damages || [],
        checklist: inspectionData.checklist || {},
        signature: inspectionData.signature || '',
        completedAt: new Date().toISOString(),
        store: {
          name: (session as ExtendedSession)?.storeData?.name || '店舗名',
          address: (session as ExtendedSession)?.storeData?.address || '店舗住所',
          phone: (session as ExtendedSession)?.storeData?.phone || '店舗電話番号',
        },
      };

      const pdf = generateRentalPDF(pdfData);
      const licensePlate = inspectionData.vehicle?.license_plate || 'unknown';
      const filename = `rental-report-${licensePlate}-${new Date().toISOString().split('T')[0]}.pdf`;
      downloadPDF(pdf, filename);
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('PDFの生成に失敗しました。');
    }
  };

  if (isLoading || !inspectionData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }

  const getSummaryData = () => {
    return {
      vehicle: inspectionData.vehicle,
      odometer: inspectionData.odometer,
      isFuelFull: inspectionData.isFuelFull,
      damagesCount: inspectionData.damages?.length || 0,
      existingDamagesCount: inspectionData.existingDamages?.length || 0,
      checklistIssues: inspectionData.checklist
        ? Object.entries(inspectionData.checklist).filter(([, value]) => value === false).length
        : 0,
      customerName: inspectionData.customerInfo?.name,
      staffName: inspectionData.customerInfo?.staffName,
      completedAt: inspectionData.completedAt,
    };
  };

  const summary = getSummaryData();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">貸出チェックシート完了</h1>
                <p className="text-sm text-gray-600">
                  {summary.vehicle?.make} {summary.vehicle?.model} ({summary.vehicle?.license_plate}
                  )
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
            貸出チェックシートが完了しました
          </h2>
          <p className="text-lg text-gray-600">お客様への車両の引き渡しが可能です</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Vehicle Info */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center mb-4">
              <Car className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">車両情報</h3>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                <span className="font-medium">
                  {summary.vehicle?.make} {summary.vehicle?.model}
                </span>
              </p>
              <p className="text-sm text-gray-600">
                ナンバー: <span className="font-medium">{summary.vehicle?.license_plate}</span>
              </p>
              <p className="text-sm text-gray-600">
                走行距離:{' '}
                <span className="font-medium">{summary.odometer?.toLocaleString()}km</span>
              </p>
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center mb-4">
              <User className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">お客様情報</h3>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                氏名: <span className="font-medium">{summary.customerName}</span>
              </p>
              <p className="text-sm text-gray-600">
                担当: <span className="font-medium">{summary.staffName}</span>
              </p>
            </div>
          </div>

          {/* Completion Info */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center mb-4">
              <Clock className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">完了情報</h3>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">完了日時:</p>
              <p className="text-sm font-medium text-gray-900">
                {summary.completedAt ? new Date(summary.completedAt).toLocaleString('ja-JP') : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Inspection Results */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">チェック結果サマリー</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {/* Fuel Status */}
            <div className="text-center">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${
                  summary.isFuelFull ? 'bg-green-100' : 'bg-orange-100'
                }`}
              >
                <span
                  className={`text-2xl ${summary.isFuelFull ? 'text-green-600' : 'text-orange-600'}`}
                >
                  ⛽
                </span>
              </div>
              <p className="text-sm text-gray-600">ガソリン</p>
              <p
                className={`font-medium ${summary.isFuelFull ? 'text-green-600' : 'text-orange-600'}`}
              >
                {summary.isFuelFull ? '満タン' : '要補給'}
              </p>
            </div>

            {/* New Damages */}
            <div className="text-center">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${
                  summary.damagesCount === 0 ? 'bg-green-100' : 'bg-red-100'
                }`}
              >
                <span
                  className={`text-xl font-bold ${summary.damagesCount === 0 ? 'text-green-600' : 'text-red-600'}`}
                >
                  {summary.damagesCount}
                </span>
              </div>
              <p className="text-sm text-gray-600">新しいキズ</p>
              <p
                className={`font-medium ${summary.damagesCount === 0 ? 'text-green-600' : 'text-red-600'}`}
              >
                {summary.damagesCount}件
              </p>
            </div>

            {/* Existing Damages */}
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-gray-600">
                  {summary.existingDamagesCount}
                </span>
              </div>
              <p className="text-sm text-gray-600">既存のキズ</p>
              <p className="font-medium text-gray-600">{summary.existingDamagesCount}件</p>
            </div>

            {/* Checklist Issues */}
            <div className="text-center">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${
                  summary.checklistIssues === 0 ? 'bg-green-100' : 'bg-red-100'
                }`}
              >
                <span
                  className={`text-xl font-bold ${summary.checklistIssues === 0 ? 'text-green-600' : 'text-red-600'}`}
                >
                  {summary.checklistIssues}
                </span>
              </div>
              <p className="text-sm text-gray-600">要確認項目</p>
              <p
                className={`font-medium ${summary.checklistIssues === 0 ? 'text-green-600' : 'text-red-600'}`}
              >
                {summary.checklistIssues}件
              </p>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">次のステップ</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                1
              </div>
              <p className="text-blue-800">お客様へのチェック結果の説明と車両の引き渡し</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                2
              </div>
              <p className="text-blue-800">貸出契約書の記入と署名</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                3
              </div>
              <p className="text-blue-800">車両の運転説明（カーナビ、ETC等）</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={downloadReport}
            className="flex items-center justify-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            <Download className="h-5 w-5" />
            <span>PDF証明書</span>
          </button>

          <button
            onClick={handleStartReturn}
            className="flex items-center justify-center space-x-2 bg-orange-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-700 transition-colors"
          >
            <ArrowRight className="h-5 w-5" />
            <span>返却開始</span>
          </button>

          <button
            onClick={handleNewRental}
            className="flex items-center justify-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            <Car className="h-5 w-5" />
            <span>新規貸出</span>
          </button>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-8">
          <button
            onClick={handleReturnToHome}
            className="text-gray-600 hover:text-gray-800 underline"
          >
            ホームに戻る
          </button>
        </div>
      </main>
    </div>
  );
}

export default function RentalCompletePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <RentalCompletePageContent />
    </Suspense>
  );
}
