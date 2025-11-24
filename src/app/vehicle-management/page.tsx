'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { vehiclesApi } from '@/lib/api';
import { Plus, Search, Edit, Trash2, Car, Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  license_plate: string;
  color: string;
  fuel_type: string;
  transmission: string;
  current_odometer: number;
  initial_odometer: number;
  status: 'available' | 'rented' | 'maintenance' | 'sold';
  created_at: string;
  updated_at: string;
}

export default function VehicleManagementPage() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  // モックデータ
  const mockVehicles = useMemo(
    (): Vehicle[] => [
      {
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
        status: 'available',
        created_at: '2024-01-15T09:00:00Z',
        updated_at: '2024-10-20T14:30:00Z',
      },
      {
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
        status: 'rented',
        created_at: '2024-02-10T10:00:00Z',
        updated_at: '2024-10-22T09:15:00Z',
      },
      {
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
        status: 'maintenance',
        created_at: '2024-01-20T11:00:00Z',
        updated_at: '2024-10-18T16:45:00Z',
      },
      {
        id: 'veh-004',
        make: 'マツダ',
        model: 'CX-5',
        year: 2023,
        license_plate: '品川 500 あ 7777',
        color: 'レッド',
        fuel_type: 'ガソリン',
        transmission: '6MT',
        current_odometer: 18200,
        initial_odometer: 18000,
        status: 'available',
        created_at: '2024-03-05T08:30:00Z',
        updated_at: '2024-10-21T12:00:00Z',
      },
    ],
    []
  );

  useEffect(() => {
    const loadVehicles = async () => {
      try {
        const vehiclesData = await vehiclesApi.getAll();
        // Prismaのデータ形式をコンポーネントの形式に変換
        const transformedVehicles = vehiclesData.map(
          (v: {
            id: string;
            make: string;
            model: string;
            year?: number;
            licensePlate: string;
            color: string;
            fuelType: string;
            transmission: string;
            currentOdometer: number;
            initialOdometer: number;
            status: string;
            createdAt: string;
            updatedAt: string;
          }) => ({
            id: v.id,
            make: v.make,
            model: v.model,
            year: v.year || 0,
            license_plate: v.licensePlate,
            color: v.color,
            fuel_type: v.fuelType,
            transmission: v.transmission,
            current_odometer: v.currentOdometer,
            initial_odometer: v.initialOdometer,
            status: v.status.toLowerCase() as 'available' | 'rented' | 'maintenance' | 'sold',
            created_at: v.createdAt,
            updated_at: v.updatedAt,
          })
        );

        setVehicles(transformedVehicles);
        setFilteredVehicles(transformedVehicles);
      } catch (error) {
        console.error('Failed to load vehicles:', error);
        // エラー時はモックデータを使用
        setVehicles(mockVehicles);
        setFilteredVehicles(mockVehicles);
      } finally {
        setIsLoading(false);
      }
    };

    loadVehicles();
  }, [mockVehicles]);

  useEffect(() => {
    // 検索とフィルタリング
    let filtered = vehicles;

    // 検索クエリでフィルタ
    if (searchQuery) {
      filtered = filtered.filter(
        (vehicle) =>
          vehicle.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
          vehicle.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
          vehicle.license_plate.includes(searchQuery) ||
          vehicle.color.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // ステータスでフィルタ
    if (statusFilter !== 'all') {
      filtered = filtered.filter((vehicle) => vehicle.status === statusFilter);
    }

    setFilteredVehicles(filtered);
  }, [searchQuery, statusFilter, vehicles]);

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

  const getStatusCount = (status: string) => {
    const statusMapping: { [key: string]: string } = {
      available: 'AVAILABLE',
      rented: 'RENTED',
      maintenance: 'MAINTENANCE',
    };
    return vehicles.filter((v) => v.status === statusMapping[status]).length;
  };

  const handleAddVehicle = () => {
    router.push('/vehicle-management/add');
  };

  const handleEditVehicle = (vehicleId: string) => {
    router.push(`/vehicle-management/edit/${vehicleId}`);
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    if (!confirm('この車両を削除しますか？この操作は取り消せません。')) {
      return;
    }

    try {
      await vehiclesApi.delete(vehicleId);
      setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
      alert('車両を削除しました。');
    } catch (error) {
      console.error('Failed to delete vehicle:', error);
      alert('車両の削除に失敗しました。もう一度お試しください。');
    }
  };

  const handleViewVehicle = (vehicleId: string) => {
    router.push(`/vehicle-management/view/${vehicleId}`);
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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Car className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">車両管理</h1>
                <p className="text-muted-foreground">レンタカー車両の登録・編集・削除</p>
              </div>
            </div>
            <Button variant="ghost" onClick={() => router.push('/')}>
              ダッシュボードに戻る
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">総車両数</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vehicles.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">利用可能</CardTitle>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{getStatusCount('available')}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">レンタル中</CardTitle>
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{getStatusCount('rented')}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">メンテナンス</CardTitle>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {getStatusCount('maintenance')}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter Bar */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-base font-medium">車両検索</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="車種・ナンバー・色で検索..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Status Filter */}
              <div className="sm:w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="ステータス" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">すべてのステータス</SelectItem>
                    <SelectItem value="available">利用可能</SelectItem>
                    <SelectItem value="rented">レンタル中</SelectItem>
                    <SelectItem value="maintenance">メンテナンス</SelectItem>
                    <SelectItem value="sold">売却済み</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Add Button */}
              <Button onClick={handleAddVehicle}>
                <Plus className="h-4 w-4 mr-2" />
                新規車両追加
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Vehicle List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">
              車両一覧 ({filteredVehicles.length}台)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredVehicles.length === 0 ? (
              <div className="text-center py-12">
                <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">車両が見つかりません</h3>
                <p className="text-muted-foreground mb-4">
                  検索条件を変更するか、新しい車両を追加してください。
                </p>
                <Button onClick={handleAddVehicle}>新規車両追加</Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>車両情報</TableHead>
                    <TableHead>ナンバープレート</TableHead>
                    <TableHead>走行距離</TableHead>
                    <TableHead>ステータス</TableHead>
                    <TableHead>更新日</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVehicles.map((vehicle) => {
                    const status = getStatusBadge(vehicle.status);
                    return (
                      <TableRow key={vehicle.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <Car className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <div className="font-medium">
                                {vehicle.make} {vehicle.model}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {vehicle.year}年 • {vehicle.color} • {vehicle.fuel_type}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <code className="text-sm font-mono">{vehicle.license_plate}</code>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Gauge className="h-4 w-4 text-muted-foreground mr-2" />
                            <span>{vehicle.current_odometer.toLocaleString()}km</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(vehicle.updated_at).toLocaleDateString('ja-JP')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end space-x-2">
                            <Button
                              variant="ghost"
                              className="text-sm font-medium"
                              onClick={() => handleViewVehicle(vehicle.id)}
                            >
                              詳細
                            </Button>
                            <Button
                              variant="ghost"
                              className="text-sm font-medium"
                              onClick={() => handleEditVehicle(vehicle.id)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              aria-label="削除"
                              className="text-sm font-medium"
                              variant="ghost"
                              onClick={() => handleDeleteVehicle(vehicle.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
