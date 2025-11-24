'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { vehiclesApi, inspectionsApi } from '@/lib/api';
import { ArrowLeft, Search, Car, Calendar, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  license_plate: string;
  color: string;
  fuel_type: string;
  transmission: string;
  status: 'available' | 'rented' | 'maintenance';
  rental_start?: string;
  customer_name?: string;
  expected_return?: string;
  rental_odometer?: number;
}

function ReturnSelectPageContent() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 検索フィルタリング用のmemo
  const filteredVehicles = useMemo(() => {
    if (!searchQuery.trim()) {
      return vehicles;
    }
    return vehicles.filter(
      (vehicle) =>
        vehicle.license_plate.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vehicle.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vehicle.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        vehicle.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, vehicles]);

  useEffect(() => {
    const loadRentedVehicles = async () => {
      try {
        // 貸出中の車両を取得
        const rentedVehicles = await vehiclesApi.getAll({ status: 'RENTED' });

        // 各車両の最新貸出記録を取得
        const vehiclesWithRentalInfo = await Promise.all(
          (rentedVehicles as unknown[]).map(async (vehicle: any) => {
            try {
              const inspections = await inspectionsApi.getAll({
                vehicleId: vehicle.id,
                type: 'RENTAL',
              });
              const latestRental = inspections[0];

              if (latestRental) {
                return {
                  id: vehicle.id,
                  make: vehicle.make,
                  model: vehicle.model,
                  year: vehicle.year,
                  license_plate: vehicle.licensePlate || vehicle.license_plate || '',
                  color: vehicle.color,
                  fuel_type: vehicle.fuelType || vehicle.fuel_type || '',
                  transmission: vehicle.transmission,
                  status: 'rented' as 'available' | 'rented' | 'maintenance',
                  rental_start: latestRental?.completedAt || new Date().toISOString(),
                  customer_name: latestRental?.customerName || '不明',
                  expected_return: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 仮の返却予定日
                  rental_odometer: latestRental?.odometer || 0,
                };
              }
              return null;
            } catch (error) {
              console.error(`Failed to load rental info for vehicle ${vehicle.id}:`, error);
              return null;
            }
          })
        );

        // nullを除外
        const validVehicles = vehiclesWithRentalInfo.filter((v) => v !== null);

        setVehicles(validVehicles);
      } catch (error) {
        console.error('Failed to load vehicles:', error);
        setError(error instanceof Error ? error.message : '貸出中車両の読み込みに失敗しました');
        setVehicles([]);
      }
      setIsLoading(false);
    };

    loadRentedVehicles();
  }, []);

  const handleVehicleSelect = (vehicle: Vehicle) => {
    // 返却チェックシートデータの初期化
    const returnInspectionData = {
      vehicleId: vehicle.id,
      vehicle: vehicle,
      rentalData: {
        customer_name: vehicle.customer_name,
        rental_start: vehicle.rental_start,
        rental_odometer: vehicle.rental_odometer,
        expected_return: vehicle.expected_return,
      },
      startedAt: new Date().toISOString(),
    };

    sessionStorage.setItem('returnInspectionData', JSON.stringify(returnInspectionData));
    router.push(`/return/odometer?vehicleId=${vehicle.id}`);
  };

  const handleBack = () => {
    router.push('/');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isOverdue = (expectedReturn: string) => {
    return new Date(expectedReturn) < new Date();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">読み込み中...</p>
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
              <Button variant="ghost" size="icon" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold">返却チェックシート - 車両選択</h1>
                <p className="text-sm text-muted-foreground">返却する車両を選択してください</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600">{error}</p>
            <Button onClick={() => window.location.reload()} className="mt-2" variant="outline">
              再読み込み
            </Button>
          </div>
        )}

        {/* Search and Filter */}
        <div className="mb-8">
          <div className="max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                placeholder="ナンバー、車種、お客様名で検索..."
              />
            </div>
          </div>
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Car className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle className="mb-2">レンタル中</CardTitle>
              <p className="text-3xl font-bold text-blue-600">{vehicles.length}</p>
              <p className="text-sm text-muted-foreground">台</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-6 w-6 text-orange-600" />
              </div>
              <CardTitle className="mb-2">返却予定</CardTitle>
              <p className="text-3xl font-bold text-orange-600">
                {vehicles.filter((v) => isOverdue(v.expected_return!)).length}
              </p>
              <p className="text-sm text-muted-foreground">台（延滞）</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle className="mb-2">お客様数</CardTitle>
              <p className="text-3xl font-bold text-green-600">
                {new Set(vehicles.map((v) => v.customer_name)).size}
              </p>
              <p className="text-sm text-muted-foreground">名</p>
            </CardContent>
          </Card>
        </div>

        {/* Vehicle List */}
        {filteredVehicles.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <CardTitle className="mb-2">
                {searchQuery ? '該当する車両が見つかりません' : '返却対象の車両がありません'}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {searchQuery
                  ? '検索条件を変更してお試しください'
                  : '現在レンタル中の車両がありません'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredVehicles.map((vehicle) => (
              <div key={vehicle.id} className="relative">
                {/* Overdue Badge */}
                {isOverdue(vehicle.expected_return!) && (
                  <Badge className="absolute top-4 right-4 z-10 bg-destructive text-destructive-foreground">
                    延滞
                  </Badge>
                )}

                <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
                  {/* Vehicle Image Placeholder */}
                  <div className="h-48 bg-gradient-to-br from-muted/50 to-muted flex items-center justify-center">
                    <Car className="h-16 w-16 text-muted-foreground" />
                  </div>

                  {/* Vehicle Info */}
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <CardTitle className="text-lg">
                        {vehicle.make} {vehicle.model}
                      </CardTitle>
                      <Badge variant="secondary">レンタル中</Badge>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">ナンバー:</span> {vehicle.license_plate}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">お客様:</span> {vehicle.customer_name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">貸出日:</span>{' '}
                        {formatDate(vehicle.rental_start!)}
                      </p>
                      <p
                        className={`text-sm ${isOverdue(vehicle.expected_return!) ? 'text-destructive font-medium' : 'text-muted-foreground'}`}
                      >
                        <span className="font-medium">返却予定:</span>{' '}
                        {formatDate(vehicle.expected_return!)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">貸出時走行距離:</span>{' '}
                        {vehicle.rental_odometer?.toLocaleString()}km
                      </p>
                    </div>

                    <Button onClick={() => handleVehicleSelect(vehicle)} className="w-full">
                      返却チェックシート開始
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        )}

        {/* Info Section */}
        <Card className="mt-12 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-primary">返却チェックシートについて</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium mb-2">チェック内容</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 走行距離の確認と記録</li>
                  <li>• ガソリン残量の確認</li>
                  <li>• 車両の損傷状況の確認</li>
                  <li>• 車内装備品のチェック</li>
                  <li>• お客様との確認・署名</li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-2">注意事項</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• 貸出時との比較を必ず実施</li>
                  <li>• 新しい損傷は写真で記録</li>
                  <li>• 追加料金が発生する場合は事前説明</li>
                  <li>• 返却証明書の発行</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default function ReturnSelectPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      }
    >
      <ReturnSelectPageContent />
    </Suspense>
  );
}
