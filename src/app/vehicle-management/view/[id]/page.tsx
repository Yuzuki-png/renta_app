'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import VehicleDiagram from '@/components/VehicleDiagram';
import {
  ArrowLeft,
  Edit,
  Car,
  Calendar,
  MapPin,
  Gauge,
  Fuel,
  Settings,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';

interface VehicleData {
  id: string;
  make: string;
  model: string;
  year: number;
  license_plate: string;
  color: string;
  fuel_type: string;
  transmission: string;
  initial_odometer: number;
  current_odometer: number;
  status: 'available' | 'rented' | 'maintenance' | 'sold';
  created_at: string;
  updated_at: string;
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
}

interface RentalHistory {
  id: string;
  customer_name: string;
  rental_start: string;
  rental_end: string;
  start_odometer: number;
  end_odometer: number;
  status: 'completed' | 'ongoing' | 'overdue';
}

export default function ViewVehiclePage() {
  const router = useRouter();
  const params = useParams();
  const vehicleId = params.id as string;

  const [vehicleData, setVehicleData] = useState<VehicleData | null>(null);
  const [damages, setDamages] = useState<Damage[]>([]);
  const [rentalHistory, setRentalHistory] = useState<RentalHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // モック車両データ
  const mockVehicles = useMemo(
    () => ({
      'veh-001': {
        id: 'veh-001',
        make: 'トヨタ',
        model: 'プリウス',
        year: 2022,
        license_plate: '品川 500 あ 1234',
        color: 'ホワイト',
        fuel_type: 'ハイブリッド',
        transmission: 'CVT',
        current_odometer: 45230,
        initial_odometer: 45000,
        status: 'available' as const,
        created_at: '2024-01-15T09:00:00Z',
        updated_at: '2024-10-20T14:30:00Z',
      },
      'veh-002': {
        id: 'veh-002',
        make: 'ホンダ',
        model: 'N-BOX',
        year: 2023,
        license_plate: '品川 500 あ 5678',
        color: 'シルバー',
        fuel_type: 'ガソリン',
        transmission: 'CVT',
        current_odometer: 12450,
        initial_odometer: 12000,
        status: 'rented' as const,
        created_at: '2024-02-10T10:00:00Z',
        updated_at: '2024-10-22T09:15:00Z',
      },
      'veh-003': {
        id: 'veh-003',
        make: '日産',
        model: 'セレナ',
        year: 2021,
        license_plate: '品川 500 あ 9999',
        color: 'ブラック',
        fuel_type: 'ガソリン',
        transmission: 'CVT',
        current_odometer: 23800,
        initial_odometer: 23000,
        status: 'maintenance' as const,
        created_at: '2024-01-20T11:00:00Z',
        updated_at: '2024-10-18T16:45:00Z',
      },
    }),
    []
  );

  const mockDamages = useMemo(
    (): Damage[] => [
      {
        id: 'dmg-1',
        position: { x: 25, y: 60 },
        type: 'scratch',
        size: 'small',
        description: '右ドア下部の小さなキズ',
        photos: [],
        photoUrls: [],
        isExisting: true,
      },
      {
        id: 'dmg-2',
        position: { x: 70, y: 40 },
        type: 'dent',
        size: 'medium',
        description: '後部バンパーの凹み',
        photos: [],
        photoUrls: [],
        isExisting: true,
      },
    ],
    []
  );

  const mockRentalHistory = useMemo(
    (): RentalHistory[] => [
      {
        id: 'rental-1',
        customer_name: '田中太郎',
        rental_start: '2024-10-20T10:00:00Z',
        rental_end: '2024-10-22T18:00:00Z',
        start_odometer: 45000,
        end_odometer: 45230,
        status: 'completed',
      },
      {
        id: 'rental-2',
        customer_name: '佐藤花子',
        rental_start: '2024-10-15T09:00:00Z',
        rental_end: '2024-10-17T17:00:00Z',
        start_odometer: 44800,
        end_odometer: 45000,
        status: 'completed',
      },
      {
        id: 'rental-3',
        customer_name: '山田次郎',
        rental_start: '2024-10-10T14:00:00Z',
        rental_end: '2024-10-12T12:00:00Z',
        start_odometer: 44500,
        end_odometer: 44800,
        status: 'completed',
      },
    ],
    []
  );

  useEffect(() => {
    const loadVehicleData = () => {
      // モックデータから車両情報を取得
      setTimeout(() => {
        const vehicle = mockVehicles[vehicleId as keyof typeof mockVehicles];
        if (vehicle) {
          setVehicleData(vehicle);
          setDamages(mockDamages);
          setRentalHistory(mockRentalHistory);
        } else {
          alert('車両が見つかりません');
          router.push('/vehicle-management');
        }
        setIsLoading(false);
      }, 500);
    };

    loadVehicleData();
  }, [vehicleId, router, mockVehicles, mockDamages, mockRentalHistory]);

  const getStatusBadge = (status: string) => {
    const statusMap = {
      available: { label: '利用可能', variant: 'default' as const },
      rented: { label: 'レンタル中', variant: 'secondary' as const },
      maintenance: { label: 'メンテナンス', variant: 'outline' as const },
      sold: { label: '売却済み', variant: 'destructive' as const },
    };
    return (
      statusMap[status as keyof typeof statusMap] || { label: status, variant: 'default' as const }
    );
  };

  const getDamageTypeLabel = (type: string) => {
    const types = {
      scratch: 'キズ',
      dent: '凹み',
      paint: '塗装剥がれ',
      other: 'その他',
    };
    return types[type as keyof typeof types] || type;
  };

  const getDamageSizeLabel = (size: string) => {
    const sizes = {
      small: '小',
      medium: '中',
      large: '大',
    };
    return sizes[size as keyof typeof sizes] || size;
  };

  const handleEdit = () => {
    router.push(`/vehicle-management/edit/${vehicleId}`);
  };

  const handleBack = () => {
    router.push('/vehicle-management');
  };

  const handleDamageClick = (damage: Damage) => {
    // 詳細表示のみ（編集は無効）
    alert(
      `キズ詳細:\n${damage.description}\nタイプ: ${getDamageTypeLabel(damage.type)}\nサイズ: ${getDamageSizeLabel(damage.size)}`
    );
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

  if (!vehicleData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">車両が見つかりません</h2>
          <Button onClick={handleBack}>車両管理に戻る</Button>
        </div>
      </div>
    );
  }

  const status = getStatusBadge(vehicleData.status);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                戻る
              </Button>
              <div>
                <h1 className="text-2xl font-bold">車両詳細</h1>
                <p className="text-muted-foreground">
                  {vehicleData.make} {vehicleData.model} ({vehicleData.license_plate})
                </p>
              </div>
            </div>
            <Button onClick={handleEdit}>
              <Edit className="h-4 w-4 mr-2" />
              編集
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Vehicle Overview Card */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <Car className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">
                    {vehicleData.make} {vehicleData.model}
                  </CardTitle>
                  <CardDescription>
                    {vehicleData.year}年 • {vehicleData.color}
                  </CardDescription>
                </div>
              </div>
              <Badge variant={status.variant} className="text-sm">
                {status.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-2">
                  <MapPin className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">ナンバープレート</p>
                <p className="font-mono font-semibold">{vehicleData.license_plate}</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-2">
                  <Gauge className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">走行距離</p>
                <p className="font-semibold">{vehicleData.current_odometer.toLocaleString()}km</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-2">
                  <Fuel className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">燃料タイプ</p>
                <p className="font-semibold">{vehicleData.fuel_type}</p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-2">
                  <Settings className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">トランスミッション</p>
                <p className="font-semibold">{vehicleData.transmission}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tab Navigation */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">基本情報</TabsTrigger>
            <TabsTrigger value="damages">キズ・損傷 ({damages.length})</TabsTrigger>
            <TabsTrigger value="history">レンタル履歴 ({rentalHistory.length})</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>車両仕様</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">メーカー</span>
                    <span className="font-medium">{vehicleData.make}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">車種</span>
                    <span className="font-medium">{vehicleData.model}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">年式</span>
                    <span className="font-medium">{vehicleData.year}年</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">色</span>
                    <span className="font-medium">{vehicleData.color}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">燃料タイプ</span>
                    <span className="font-medium">{vehicleData.fuel_type}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-muted-foreground">トランスミッション</span>
                    <span className="font-medium">{vehicleData.transmission}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>走行距離情報</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">初期走行距離</span>
                    <span className="font-medium">
                      {vehicleData.initial_odometer.toLocaleString()}km
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">現在の走行距離</span>
                    <span className="font-medium">
                      {vehicleData.current_odometer.toLocaleString()}km
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">総利用距離</span>
                    <span className="font-medium text-primary">
                      {(
                        vehicleData.current_odometer - vehicleData.initial_odometer
                      ).toLocaleString()}
                      km
                    </span>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-medium mb-2">登録情報</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">登録日</span>
                        <span>{new Date(vehicleData.created_at).toLocaleDateString('ja-JP')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">最終更新</span>
                        <span>{new Date(vehicleData.updated_at).toLocaleDateString('ja-JP')}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Damages Tab */}
          <TabsContent value="damages" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>車両キズ図</CardTitle>
                </CardHeader>
                <CardContent>
                  <VehicleDiagram
                    damages={damages}
                    onDamageClick={handleDamageClick}
                    showExistingDamages={true}
                    className="mb-6"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>キズ一覧</CardTitle>
                </CardHeader>
                <CardContent>
                  {damages.length === 0 ? (
                    <div className="text-center py-8">
                      <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">登録されているキズはありません</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {damages.map((damage, index) => (
                        <div
                          key={damage.id}
                          className="border rounded-lg p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => handleDamageClick(damage)}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">キズ #{index + 1}</h4>
                              <p className="text-sm text-muted-foreground mt-1">
                                {getDamageTypeLabel(damage.type)} ({getDamageSizeLabel(damage.size)}
                                )
                              </p>
                              <p className="text-sm text-muted-foreground mt-1">
                                {damage.description}
                              </p>
                            </div>
                            <Eye className="h-5 w-5 text-muted-foreground" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>レンタル履歴</CardTitle>
              </CardHeader>
              <CardContent>
                {rentalHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">レンタル履歴がありません</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>お客様</TableHead>
                        <TableHead>レンタル期間</TableHead>
                        <TableHead>走行距離</TableHead>
                        <TableHead>利用距離</TableHead>
                        <TableHead>ステータス</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rentalHistory.map((rental) => (
                        <TableRow key={rental.id}>
                          <TableCell className="font-medium">{rental.customer_name}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>
                                {new Date(rental.rental_start).toLocaleDateString('ja-JP')} -
                              </div>
                              <div>{new Date(rental.rental_end).toLocaleDateString('ja-JP')}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{rental.start_odometer.toLocaleString()}km →</div>
                              <div>{rental.end_odometer.toLocaleString()}km</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium text-primary">
                              {(rental.end_odometer - rental.start_odometer).toLocaleString()}km
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                rental.status === 'completed'
                                  ? 'default'
                                  : rental.status === 'ongoing'
                                    ? 'secondary'
                                    : 'destructive'
                              }
                            >
                              {rental.status === 'completed'
                                ? '完了'
                                : rental.status === 'ongoing'
                                  ? '進行中'
                                  : '延滞'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
