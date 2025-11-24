'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { vehiclesApi } from '@/lib/api';
import VehicleCard from '@/components/VehicleCard';
import { ArrowLeft, ArrowRight, Car } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ExtendedSession } from '@/types/session';

interface Vehicle {
  id: string;
  make: string;
  model: string;
  license_plate: string;
  color: string | null;
  current_odometer: number | null;
  initial_odometer: number;
  status: 'available' | 'rented' | 'maintenance' | 'sold';
}

export default function RentalVehicleSelectPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadVehicles = async () => {
      try {
        setIsLoading(true);
        const storeData = (session as ExtendedSession)?.storeData;
        const storeId = storeData?.id;

        if (!storeId) {
          throw new Error('店舗情報が見つかりません');
        }

        const vehicleData = await vehiclesApi.getAll({ storeId, status: 'AVAILABLE' });
        const availableVehicles = vehicleData
          .filter((v: { status: string }) => v.status === 'AVAILABLE')
          .map(
            (v: {
              id: string;
              make: string;
              model: string;
              licensePlate: string;
              color: string;
              currentOdometer: number;
              initialOdometer: number;
            }) => ({
              id: v.id,
              make: v.make,
              model: v.model,
              license_plate: v.licensePlate,
              color: v.color,
              current_odometer: v.currentOdometer,
              initial_odometer: v.initialOdometer,
              status: 'available' as 'available' | 'rented' | 'maintenance' | 'sold',
            })
          );
        setVehicles(availableVehicles);
      } catch (err) {
        console.error('Error loading vehicles:', err);
        setError(err instanceof Error ? err.message : '車両の読み込みに失敗しました');
        setVehicles([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadVehicles();
  }, [session]);

  const handleVehicleSelect = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
  };

  const handleNext = () => {
    if (selectedVehicle) {
      // 選択した車両IDをクエリパラメータで次の画面に渡す
      router.push(
        `/rental/odometer?vehicleId=${selectedVehicle.id}&vehicle=${encodeURIComponent(JSON.stringify(selectedVehicle))}`
      );
    }
  };

  const handleBack = () => {
    router.push('/');
  };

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
                <h1 className="text-xl font-semibold">貸出チェックシート - 車両選択</h1>
                <p className="text-sm text-muted-foreground">
                  チェックシートを作成する車両を選択してください
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Indicator */}
        <Card className="mb-8 border-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-center space-x-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  1
                </div>
                <span className="ml-2 text-sm font-medium text-primary">車両選択</span>
              </div>
              <Progress value={16.67} className="w-16" />
              <div className="flex items-center">
                <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <span className="ml-2 text-sm text-muted-foreground">走行距離</span>
              </div>
              <Progress value={0} className="w-16" />
              <div className="flex items-center">
                <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  3
                </div>
                <span className="ml-2 text-sm text-muted-foreground">ガソリン</span>
              </div>
              <Progress value={0} className="w-16" />
              <div className="flex items-center">
                <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  4
                </div>
                <span className="ml-2 text-sm text-muted-foreground">キズ確認</span>
              </div>
              <Progress value={0} className="w-16" />
              <div className="flex items-center">
                <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  5
                </div>
                <span className="ml-2 text-sm text-muted-foreground">チェックリスト</span>
              </div>
              <Progress value={0} className="w-16" />
              <div className="flex items-center">
                <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-medium">
                  6
                </div>
                <span className="ml-2 text-sm text-muted-foreground">署名</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mr-3"></div>
            <p className="text-gray-600">車両を読み込み中...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Vehicle Grid */}
        {!isLoading && (
          <div className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onClick={handleVehicleSelect}
                  selected={selectedVehicle?.id === vehicle.id}
                  showStatus={false}
                />
              ))}
            </div>

            {vehicles.length === 0 && !isLoading && (
              <Card>
                <CardContent className="text-center py-12">
                  <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <CardTitle className="mb-2">利用可能な車両がありません</CardTitle>
                  <CardDescription>
                    現在貸出可能な車両がありません。車両を登録してください。
                  </CardDescription>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Selected Vehicle Summary */}
        {selectedVehicle && (
          <Card className="mb-8 border-2 border-primary bg-primary/5">
            <CardHeader>
              <CardTitle className="text-primary">選択中の車両</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <Car className="h-8 w-8 text-primary" />
                <div>
                  <p className="font-medium">
                    {selectedVehicle.make} {selectedVehicle.model}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedVehicle.license_plate} • {selectedVehicle.color} •
                    {(
                      selectedVehicle.current_odometer || selectedVehicle.initial_odometer
                    ).toLocaleString()}
                    km
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            戻る
          </Button>
          <Button onClick={handleNext} disabled={!selectedVehicle}>
            次へ（走行距離入力）
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
}
