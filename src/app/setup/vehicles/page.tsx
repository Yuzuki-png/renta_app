'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { vehiclesApi, damagesApi } from '@/lib/api';
import {
  ArrowLeft,
  ArrowRight,
  Car,
  Camera,
  Trash2,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import VehicleDiagram from '@/components/VehicleDiagram';
import DamageModal from '@/components/DamageModal';
import CameraCapture from '@/components/CameraCapture';

interface VehicleData {
  id: string;
  nickname: string;
  make: string;
  model: string;
  license_plate: string;
  color: string;
  year: string;
  fuel_type: string;
  transmission: string;
  inspection_date: string;
  insurance_date: string;
  initial_odometer: number;
  fuel_full: boolean;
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

interface VehiclePhoto {
  type: 'front' | 'back' | 'right' | 'left' | 'other';
  file: File | null;
  url: string;
  label: string;
}

export default function SetupVehiclesPage() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<VehicleData[]>([]);
  const [currentVehicle, setCurrentVehicle] = useState<VehicleData>({
    id: '',
    nickname: '',
    make: '',
    model: '',
    license_plate: '',
    color: '',
    year: '',
    fuel_type: 'ガソリン',
    transmission: 'CVT',
    inspection_date: '',
    insurance_date: '',
    initial_odometer: 0,
    fuel_full: true,
  });
  const [damages, setDamages] = useState<Damage[]>([]);
  const [vehiclePhotos, setVehiclePhotos] = useState<VehiclePhoto[]>([
    { type: 'front', file: null, url: '', label: '前面' },
    { type: 'back', file: null, url: '', label: '後面' },
    { type: 'right', file: null, url: '', label: '右側面' },
    { type: 'left', file: null, url: '', label: '左側面' },
  ]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [selectedDamage, setSelectedDamage] = useState<Damage | null>(null);
  const [showDamageModal, setShowDamageModal] = useState(false);
  const [newDamagePosition, setNewDamagePosition] = useState<{ x: number; y: number } | null>(null);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [currentPhotoType, setCurrentPhotoType] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const makers = [
    'トヨタ',
    'ホンダ',
    '日産',
    'マツダ',
    'スバル',
    'スズキ',
    'ダイハツ',
    'いすゞ',
    '三菱',
    'レクサス',
  ];

  useEffect(() => {
    // 店舗情報が設定されているかチェック
    const storeData = localStorage.getItem('setup_store_data');
    if (!storeData) {
      router.push('/setup');
    }
  }, [router]);

  const handleInputChange = (field: keyof VehicleData, value: string | number | boolean) => {
    setCurrentVehicle((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleNewDamageAdd = (position: { x: number; y: number }) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('New damage position:', position);
    }
    setNewDamagePosition(position);
    setSelectedDamage(null);
    setShowDamageModal(true);
  };

  const handleDamageClick = (damage: Damage) => {
    setSelectedDamage(damage);
    setNewDamagePosition(null);
    setShowDamageModal(true);
  };

  const handleDamageRemove = (damageId: string) => {
    setDamages((prev) => prev.filter((d) => d.id !== damageId));
  };

  const handleDamageSave = (damage: Damage) => {
    const damageWithExistingFlag = {
      ...damage,
      isExisting: true,
      // 新規作成時は一意のIDを生成
      id: selectedDamage
        ? damage.id
        : `damage-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    if (selectedDamage) {
      setDamages((prev) =>
        prev.map((d) => (d.id === selectedDamage.id ? damageWithExistingFlag : d))
      );
    } else {
      setDamages((prev) => [...prev, damageWithExistingFlag]);
    }
    setShowDamageModal(false);
    setSelectedDamage(null);
    setNewDamagePosition(null);
  };

  const handleModalCancel = () => {
    setShowDamageModal(false);
    setSelectedDamage(null);
    setNewDamagePosition(null);
  };

  const handlePhotoCapture = (photoType: string) => {
    setCurrentPhotoType(photoType);
    setShowCameraModal(true);
  };

  const handlePhotoSave = (file: File) => {
    const url = URL.createObjectURL(file);
    setVehiclePhotos((prev) =>
      prev.map((photo) => (photo.type === currentPhotoType ? { ...photo, file, url } : photo))
    );
    setShowCameraModal(false);
    setCurrentPhotoType('');
  };

  const handlePhotoCancel = () => {
    setShowCameraModal(false);
    setCurrentPhotoType('');
  };

  const validateVehicle = () => {
    const newErrors: { [key: string]: string } = {};

    if (!currentVehicle.nickname.trim()) {
      newErrors.nickname = '車両名を入力してください';
    }

    if (!currentVehicle.make.trim()) {
      newErrors.make = 'メーカーを選択してください';
    }

    if (!currentVehicle.model.trim()) {
      newErrors.model = '車種名を入力してください';
    }

    if (!currentVehicle.license_plate.trim()) {
      newErrors.license_plate = 'ナンバープレートを入力してください';
    } else if (
      vehicles.some(
        (v) => v.license_plate === currentVehicle.license_plate && v.id !== currentVehicle.id
      )
    ) {
      newErrors.license_plate = 'このナンバープレートは既に登録されています';
    }

    if (!currentVehicle.color.trim()) {
      newErrors.color = '車体色を入力してください';
    }

    if (!currentVehicle.inspection_date) {
      newErrors.inspection_date = '車検満了日を入力してください';
    }

    if (!currentVehicle.insurance_date) {
      newErrors.insurance_date = '保険満了日を入力してください';
    }

    if (currentVehicle.initial_odometer < 0) {
      newErrors.initial_odometer = '走行距離は0以上で入力してください';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveVehicle = async () => {
    if (!validateVehicle()) return;

    setLoading(true);

    try {
      const storeId = sessionStorage.getItem('setup_store_id');
      if (!storeId) {
        throw new Error('店舗IDが見つかりません');
      }

      const vehicleData = {
        nickname: currentVehicle.nickname,
        make: currentVehicle.make,
        model: currentVehicle.model,
        licensePlate: currentVehicle.license_plate,
        color: currentVehicle.color,
        year: currentVehicle.year ? parseInt(currentVehicle.year) : undefined,
        fuelType: currentVehicle.fuel_type,
        transmission: currentVehicle.transmission,
        inspectionDate: currentVehicle.inspection_date,
        insuranceDate: currentVehicle.insurance_date,
        initialOdometer: currentVehicle.initial_odometer,
        currentOdometer: currentVehicle.initial_odometer,
        status: 'AVAILABLE' as 'AVAILABLE' | 'RENTED' | 'MAINTENANCE' | 'SOLD',
        storeId: storeId,
      };

      const savedVehicle = await vehiclesApi.create(vehicleData);

      // ダメージと写真の保存処理
      if (damages.length > 0) {
        for (const damage of damages) {
          try {
            await damagesApi.create({
              vehicleId: savedVehicle.id,
              positionX: damage.position.x,
              positionY: damage.position.y,
              type: damage.type.toUpperCase() as 'SCRATCH' | 'DENT' | 'PAINT' | 'OTHER',
              size: damage.size.toUpperCase() as 'SMALL' | 'MEDIUM' | 'LARGE',
              description: damage.description,
              isExisting: true, // セットアップ時のダメージは既存として扱う
            });
          } catch (damageError) {
            console.error('Damage saving failed:', damageError);
            // ダメージ保存失敗は警告として扱い、処理は続行
          }
        }
      }

      setVehicles((prev) => [
        ...prev,
        {
          id: savedVehicle.id,
          nickname: savedVehicle.nickname || '',
          make: savedVehicle.make,
          model: savedVehicle.model,
          license_plate: savedVehicle.licensePlate,
          color: savedVehicle.color,
          year: savedVehicle.year?.toString() || '',
          fuel_type: savedVehicle.fuelType,
          transmission: savedVehicle.transmission,
          inspection_date: savedVehicle.inspectionDate || '',
          insurance_date: savedVehicle.insuranceDate || '',
          initial_odometer: savedVehicle.initialOdometer,
          fuel_full: true,
        },
      ]);

      // Reset form
      setCurrentVehicle({
        id: '',
        nickname: '',
        make: '',
        model: '',
        license_plate: '',
        color: '',
        year: '',
        fuel_type: 'ガソリン',
        transmission: 'CVT',
        inspection_date: '',
        insurance_date: '',
        initial_odometer: 0,
        fuel_full: true,
      });
      setDamages([]);
      setVehiclePhotos([
        { type: 'front', file: null, url: '', label: '前面' },
        { type: 'back', file: null, url: '', label: '後面' },
        { type: 'right', file: null, url: '', label: '右側面' },
        { type: 'left', file: null, url: '', label: '左側面' },
      ]);
      setErrors({});

      alert('車両を登録しました！');
    } catch (error) {
      console.error('Vehicle creation error:', error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : '車両の登録に失敗しました。もう一度お試しください。';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEditVehicle = (vehicle: VehicleData) => {
    setCurrentVehicle(vehicle);
    // 実際のアプリでは保存されたダメージと写真も読み込む
    setDamages([]);
    setVehiclePhotos([
      { type: 'front', file: null, url: '', label: '前面' },
      { type: 'back', file: null, url: '', label: '後面' },
      { type: 'right', file: null, url: '', label: '右側面' },
      { type: 'left', file: null, url: '', label: '左側面' },
    ]);
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
  };

  const handleNext = () => {
    setLoading(true);

    // 車両データを保存（空でも許可）
    localStorage.setItem('setup_vehicles_data', JSON.stringify(vehicles));
    router.push('/setup/confirmation');
  };

  const handleSkip = () => {
    // 車両登録をスキップして後で設定する
    localStorage.setItem('setup_vehicles_data', JSON.stringify([]));
    router.push('/setup/confirmation');
  };

  const handleBack = () => {
    router.push('/setup');
  };

  const handleBackToLogin = () => {
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Car className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">保有車両の登録</h1>
                <p className="text-muted-foreground">ステップ 2/3: 車両情報登録</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>店舗情報</span>
            <span>車両登録</span>
            <span>確認</span>
          </div>
          <Progress value={66} className="w-full" />
        </div>

        {/* Info Alert */}
        <Alert className="mb-8">
          <Car className="h-4 w-4" />
          <AlertDescription>
            レンタカーとして使用する車両を登録してください。
            車両がない場合は「後で設定する」で初期設定を完了し、後から車両管理ページで追加できます。
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Vehicle Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>車両基本情報</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Vehicle Name and Make */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nickname">
                      車両名/愛称 <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="nickname"
                      value={currentVehicle.nickname}
                      onChange={(e) => handleInputChange('nickname', e.target.value)}
                      placeholder="例: プリウス1号"
                      className={errors.nickname ? 'border-destructive' : ''}
                    />
                    {errors.nickname && (
                      <p className="text-sm text-destructive">{errors.nickname}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>
                      メーカー <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={currentVehicle.make}
                      onValueChange={(value) => handleInputChange('make', value)}
                    >
                      <SelectTrigger className={errors.make ? 'border-destructive' : ''}>
                        <SelectValue placeholder="メーカーを選択" />
                      </SelectTrigger>
                      <SelectContent>
                        {makers.map((maker) => (
                          <SelectItem key={maker} value={maker}>
                            {maker}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.make && <p className="text-sm text-destructive">{errors.make}</p>}
                  </div>
                </div>

                {/* Model and License */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="model">
                      車種名 <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="model"
                      value={currentVehicle.model}
                      onChange={(e) => handleInputChange('model', e.target.value)}
                      placeholder="例: プリウス"
                      className={errors.model ? 'border-destructive' : ''}
                    />
                    {errors.model && <p className="text-sm text-destructive">{errors.model}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="license_plate">
                      ナンバープレート <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="license_plate"
                      value={currentVehicle.license_plate}
                      onChange={(e) => handleInputChange('license_plate', e.target.value)}
                      placeholder="例: 品川 500 あ 1234"
                      className={errors.license_plate ? 'border-destructive' : ''}
                    />
                    {errors.license_plate && (
                      <p className="text-sm text-destructive">{errors.license_plate}</p>
                    )}
                  </div>
                </div>

                {/* Color and Year */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="color">
                      車体色 <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="color"
                      value={currentVehicle.color}
                      onChange={(e) => handleInputChange('color', e.target.value)}
                      placeholder="例: ホワイト"
                      className={errors.color ? 'border-destructive' : ''}
                    />
                    {errors.color && <p className="text-sm text-destructive">{errors.color}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="year">年式</Label>
                    <Input
                      id="year"
                      value={currentVehicle.year}
                      onChange={(e) => handleInputChange('year', e.target.value)}
                      placeholder="例: 2022"
                    />
                  </div>
                </div>

                {/* Inspection and Insurance */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="inspection_date">
                      車検満了日 <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="inspection_date"
                      type="date"
                      value={currentVehicle.inspection_date}
                      onChange={(e) => handleInputChange('inspection_date', e.target.value)}
                      className={errors.inspection_date ? 'border-destructive' : ''}
                    />
                    {errors.inspection_date && (
                      <p className="text-sm text-destructive">{errors.inspection_date}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="insurance_date">
                      保険満了日 <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="insurance_date"
                      type="date"
                      value={currentVehicle.insurance_date}
                      onChange={(e) => handleInputChange('insurance_date', e.target.value)}
                      className={errors.insurance_date ? 'border-destructive' : ''}
                    />
                    {errors.insurance_date && (
                      <p className="text-sm text-destructive">{errors.insurance_date}</p>
                    )}
                  </div>
                </div>

                {/* Initial State */}
                <div className="space-y-4">
                  <h3 className="font-medium">初期状態の記録</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="initial_odometer">
                        現在の走行距離 (km) <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="initial_odometer"
                        type="number"
                        value={currentVehicle.initial_odometer || ''}
                        onChange={(e) =>
                          handleInputChange(
                            'initial_odometer',
                            e.target.value === '' ? 0 : parseInt(e.target.value)
                          )
                        }
                        min="0"
                        placeholder="例: 50000"
                        className={errors.initial_odometer ? 'border-destructive' : ''}
                      />
                      {errors.initial_odometer && (
                        <p className="text-sm text-destructive">{errors.initial_odometer}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label>燃料状態</Label>
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="fuel_full"
                          checked={currentVehicle.fuel_full}
                          onCheckedChange={(checked) =>
                            handleInputChange('fuel_full', checked as boolean)
                          }
                        />
                        <Label htmlFor="fuel_full">ガソリン満タン状態</Label>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Photos */}
            <Card>
              <CardHeader>
                <CardTitle>車両写真撮影</CardTitle>
                <CardDescription>車両の現在の状態を記録してください</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {vehiclePhotos.map((photo) => (
                    <div key={photo.type} className="space-y-2">
                      <Label>{photo.label}</Label>
                      <div className="border-2 border-dashed border-muted rounded-lg p-4 text-center">
                        {photo.url ? (
                          <div className="space-y-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.url}
                              alt={photo.label}
                              className="w-full h-32 object-cover rounded"
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePhotoCapture(photo.type)}
                            >
                              再撮影
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            onClick={() => handlePhotoCapture(photo.type)}
                            className="w-full h-32"
                          >
                            <div className="space-y-2">
                              <Camera className="h-8 w-8 mx-auto text-muted-foreground" />
                              <p className="text-sm text-muted-foreground">{photo.label}を撮影</p>
                            </div>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Damage Recording */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  初期キズ登録
                </CardTitle>
                <CardDescription>
                  車両に既存のキズや損傷がある場合は、図をクリックして位置をマークしてください
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VehicleDiagram
                  damages={damages}
                  onDamageAdd={handleNewDamageAdd}
                  onDamageClick={handleDamageClick}
                  className="mb-6"
                />

                {damages.length > 0 && (
                  <div>
                    <h3 className="font-medium mb-4">登録済みキズ ({damages.length}件)</h3>
                    <div className="space-y-2">
                      {damages.map((damage, index) => (
                        <div
                          key={damage.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div>
                            <span className="font-medium">キズ #{index + 1}</span>
                            <p className="text-sm text-muted-foreground">{damage.description}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDamageRemove(damage.id)}
                            className="text-destructive"
                          >
                            削除
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-between">
              <Button variant="outline" onClick={handleSaveVehicle}>
                <CheckCircle className="h-4 w-4 mr-2" />
                この車両を保存
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setCurrentVehicle({
                    id: '',
                    nickname: '',
                    make: '',
                    model: '',
                    license_plate: '',
                    color: '',
                    year: '',
                    fuel_type: 'ガソリン',
                    transmission: 'CVT',
                    inspection_date: '',
                    insurance_date: '',
                    initial_odometer: 0,
                    fuel_full: true,
                  });
                  setDamages([]);
                  setVehiclePhotos([
                    { type: 'front', file: null, url: '', label: '前面' },
                    { type: 'back', file: null, url: '', label: '後面' },
                    { type: 'right', file: null, url: '', label: '右側面' },
                    { type: 'left', file: null, url: '', label: '左側面' },
                  ]);
                  setErrors({});
                }}
              >
                フォームをクリア
              </Button>
            </div>
          </div>

          {/* Registered Vehicles */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>登録済み車両 ({vehicles.length}台)</CardTitle>
              </CardHeader>
              <CardContent>
                {vehicles.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    まだ車両が登録されていません
                  </p>
                ) : (
                  <div className="space-y-3">
                    {vehicles.map((vehicle) => (
                      <div key={vehicle.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">{vehicle.nickname}</h3>
                          <div className="flex space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditVehicle(vehicle)}
                            >
                              編集
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteVehicle(vehicle.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {vehicle.make} {vehicle.model}
                        </p>
                        <p className="text-sm text-muted-foreground">{vehicle.license_plate}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              戻る
            </Button>
            <Button variant="ghost" onClick={handleBackToLogin} disabled={loading}>
              ログイン画面に戻る
            </Button>
          </div>
          <div className="flex space-x-4">
            {vehicles.length === 0 && (
              <Button variant="ghost" onClick={handleSkip} disabled={loading}>
                後で設定する
              </Button>
            )}
            <Button onClick={handleNext} disabled={loading}>
              {loading
                ? '保存中...'
                : vehicles.length > 0
                  ? '設定を完了する'
                  : '車両なしで完了する'}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </main>

      {/* Damage Modal */}
      <DamageModal
        isOpen={showDamageModal}
        damage={selectedDamage}
        onSave={handleDamageSave}
        onCancel={handleModalCancel}
        position={newDamagePosition || undefined}
      />

      {/* Camera Modal */}
      <CameraCapture
        isOpen={showCameraModal}
        onCapture={handlePhotoSave}
        onCancel={handlePhotoCancel}
        title={`${vehiclePhotos.find((p) => p.type === currentPhotoType)?.label}の撮影`}
      />
    </div>
  );
}
