'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { vehiclesApi, storesApi } from '@/lib/api';
import {
  CheckCircle,
  Store,
  Car,
  MapPin,
  Phone,
  Mail,
  Clock,
  Calendar,
  ArrowLeft,
  Home,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface StoreData {
  name: string;
  postal_code: string;
  address: string;
  phone: string;
  email: string;
  business_hours: string;
  closed_days: string;
}

interface VehicleData {
  id: string;
  nickname: string;
  make: string;
  model: string;
  licensePlate: string;
  license_plate: string;
  color: string;
  year?: number | string;
  inspectionDate: string;
  inspection_date: string;
  insuranceDate: string;
  insurance_date: string;
  initialOdometer: number;
  initial_odometer: number;
}

export default function SetupConfirmationPage() {
  const router = useRouter();
  const [storeData, setStoreData] = useState<StoreData | null>(null);
  const [vehiclesData, setVehiclesData] = useState<VehicleData[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  useEffect(() => {
    const loadSetupData = async () => {
      setLoading(true);
      try {
        const storeId = sessionStorage.getItem('setup_store_id');

        if (!storeId) {
          // フォールバック: ローカルストレージから店舗データを取得
          const localStoreData = localStorage.getItem('setup_store_data');
          if (localStoreData) {
            try {
              const storeData = JSON.parse(localStoreData);
              setStoreData({
                name: storeData.name,
                postal_code: storeData.postalCode,
                address: storeData.address,
                phone: storeData.phone,
                email: storeData.email,
                business_hours: storeData.businessHours || '',
                closed_days: storeData.closedDays || '',
              });

              // 車両データを取得（店舗IDがある場合のみ）
              if (storeData.id) {
                try {
                  const vehicles = await vehiclesApi.getByStore(storeData.id);
                  setVehiclesData(
                    vehicles.map((v) => ({
                      id: v.id,
                      nickname: v.nickname,
                      make: v.make,
                      model: v.model,
                      licensePlate: v.licensePlate,
                      license_plate: v.licensePlate,
                      color: v.color,
                      year: v.year,
                      inspectionDate: v.inspectionDate,
                      inspection_date: v.inspectionDate,
                      insuranceDate: v.insuranceDate,
                      insurance_date: v.insuranceDate,
                      initialOdometer: v.initialOdometer,
                      initial_odometer: v.initialOdometer,
                    }))
                  );
                } catch (vehicleError) {
                  console.error('Vehicle fetch error:', vehicleError);
                  setVehiclesData([]);
                }
              } else {
                setVehiclesData([]);
              }

              setLoading(false);
              return;
            } catch (e) {
              console.error('Failed to parse localStorage store data:', e);
            }
          }
          router.push('/setup');
          return;
        }

        // 店舗情報を取得
        const store = await storesApi.getById(storeId);

        // 車両情報を取得
        try {
          const vehicles = await vehiclesApi.getByStore(storeId);
          setVehiclesData(
            vehicles.map((v) => ({
              id: v.id,
              nickname: v.nickname,
              make: v.make,
              model: v.model,
              licensePlate: v.licensePlate,
              license_plate: v.licensePlate,
              color: v.color,
              year: v.year,
              inspectionDate: v.inspectionDate,
              inspection_date: v.inspectionDate,
              insuranceDate: v.insuranceDate,
              insurance_date: v.insuranceDate,
              initialOdometer: v.initialOdometer,
              initial_odometer: v.initialOdometer,
            }))
          );
        } catch (error) {
          console.error('Failed to fetch vehicles:', error);
          setVehiclesData([]);
        }

        setStoreData({
          name: store.name,
          postal_code: store.postalCode,
          address: store.address,
          phone: store.phone,
          email: store.email,
          business_hours: store.businessHours || '',
          closed_days: store.closedDays || '',
        });
      } catch (error) {
        console.error('データの読み込みに失敗しました:', error);
        setVehiclesData([]);
        setStoreData({
          name: '',
          postal_code: '',
          address: '',
          phone: '',
          email: '',
          business_hours: '',
          closed_days: '',
        });
      } finally {
        setLoading(false);
      }
    };

    loadSetupData();
  }, [router]);

  const handleComplete = async () => {
    setLoading(true);

    try {
      // 初期設定完了フラグを設定
      localStorage.setItem('setup_completed', 'true');

      // セッションストレージをクリア
      sessionStorage.removeItem('setup_store_id');

      setShowSuccessDialog(true);
    } catch (error) {
      console.error('Setup completion error:', error);
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/setup/vehicles');
  };

  const handleBackToLogin = () => {
    router.push('/login');
  };

  const handleAddVehicle = () => {
    router.push('/setup/vehicles');
  };

  if (loading || !storeData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">設定データを読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <h1 className="text-2xl font-bold">初期設定完了</h1>
                <p className="text-muted-foreground">ステップ 3/3: 設定内容確認</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>店舗情報</span>
            <span>車両登録</span>
            <span>確認</span>
          </div>
          <Progress value={100} className="w-full" />
        </div>

        {/* Success Message */}
        <Alert className="mb-8 border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <div className="space-y-1">
              <p className="font-medium">✅ 店舗情報の登録が完了しました</p>
              <p className="font-medium">✅ {vehiclesData.length}台の車両を登録しました</p>
            </div>
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Store Information Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Store className="h-5 w-5 mr-2" />
                店舗情報
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Store className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">店舗名</p>
                    <p className="font-medium">{storeData.name}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">住所</p>
                    <p className="font-medium">
                      〒{storeData.postal_code.replace(/(\d{3})(\d{4})/, '$1-$2')}
                    </p>
                    <p className="font-medium">{storeData.address}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">電話番号</p>
                    <p className="font-medium">{storeData.phone}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">メールアドレス</p>
                    <p className="font-medium">{storeData.email}</p>
                  </div>
                </div>

                {storeData.business_hours && (
                  <div className="flex items-center space-x-3">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">営業時間</p>
                      <p className="font-medium">{storeData.business_hours}</p>
                    </div>
                  </div>
                )}

                {storeData.closed_days && (
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">定休日</p>
                      <p className="font-medium">{storeData.closed_days}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Vehicles Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Car className="h-5 w-5 mr-2" />
                  登録車両
                </div>
                <Badge variant="secondary">{vehiclesData.length}台</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {vehiclesData.map((vehicle, index) => (
                  <div key={vehicle.id}>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">{vehicle.nickname}</h3>
                        <Badge variant="outline">{vehicle.make}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>
                          {vehicle.make} {vehicle.model}
                        </p>
                        <p>{vehicle.license_plate}</p>
                        <p>
                          {vehicle.color} • {vehicle.year && `${vehicle.year}年`}
                        </p>
                        <p>走行距離: {vehicle.initial_odometer.toLocaleString()}km</p>
                        <p>車検: {new Date(vehicle.inspection_date).toLocaleDateString('ja-JP')}</p>
                        <p>保険: {new Date(vehicle.insurance_date).toLocaleDateString('ja-JP')}</p>
                      </div>
                    </div>
                    {index < vehiclesData.length - 1 && <Separator className="mt-4" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Completion Message */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-center">🎉 初期設定が完了しました！</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                これで貸出・返却の管理を開始できます。
                <br />
                車両情報はいつでも編集・追加可能です。
              </p>

              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-medium mb-2">次にできること:</h3>
                <ul className="text-sm text-muted-foreground space-y-1 text-left max-w-md mx-auto">
                  <li>• レンタル開始時の車両点検</li>
                  <li>• 返却時の車両点検と比較</li>
                  <li>• 車両情報の管理・編集</li>
                  <li>• 貸出履歴の確認</li>
                  <li>• 点検チェックリストのカスタマイズ</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              戻る
            </Button>
            <Button variant="ghost" onClick={handleBackToLogin} disabled={loading}>
              ログイン画面に戻る
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="ghost" onClick={handleAddVehicle}>
              <Plus className="h-4 w-4 mr-2" />
              車両を追加する
            </Button>
            <Button onClick={handleComplete} disabled={loading} size="lg">
              {loading ? '設定を保存中...' : '設定完了'}
              <Home className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </main>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <span>初期設定完了</span>
            </DialogTitle>
            <DialogDescription>
              初期設定が完了しました！レンタカー管理システムをご利用いただけます。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => router.push('/login')}>ログイン画面に移動</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
