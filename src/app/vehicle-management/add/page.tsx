'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import VehicleDiagram from '@/components/VehicleDiagram';
import DamageModal from '@/components/DamageModal';
import { ArrowLeft, Save, Car, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface VehicleData {
  make: string;
  model: string;
  year: number;
  license_plate: string;
  color: string;
  fuel_type: string;
  transmission: string;
  initial_odometer: number;
  status: 'available' | 'rented' | 'maintenance' | 'sold';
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

export default function AddVehiclePage() {
  const router = useRouter();
  const [vehicleData, setVehicleData] = useState<VehicleData>({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    license_plate: '',
    color: '',
    fuel_type: 'ガソリン',
    transmission: 'CVT',
    initial_odometer: 0,
    status: 'available',
  });
  const [damages, setDamages] = useState<Damage[]>([]);
  const [selectedDamage, setSelectedDamage] = useState<Damage | null>(null);
  const [showDamageModal, setShowDamageModal] = useState(false);
  const [newDamagePosition, setNewDamagePosition] = useState<{ x: number; y: number } | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: keyof VehicleData, value: string | number) => {
    setVehicleData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleNewDamageAdd = (position: { x: number; y: number }) => {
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
    if (selectedDamage?.id === damageId) {
      setSelectedDamage(null);
      setShowDamageModal(false);
    }
  };

  const handleDamageSave = (damage: Damage) => {
    const damageWithExistingFlag = {
      ...damage,
      isExisting: true,
    };

    if (selectedDamage) {
      setDamages((prev) => prev.map((d) => (d.id === damage.id ? damageWithExistingFlag : d)));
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

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!vehicleData.make.trim()) {
      newErrors.make = 'メーカーを入力してください';
    }

    if (!vehicleData.model.trim()) {
      newErrors.model = '車種を入力してください';
    }

    if (!vehicleData.license_plate.trim()) {
      newErrors.license_plate = 'ナンバープレートを入力してください';
    }

    if (!vehicleData.color.trim()) {
      newErrors.color = '色を入力してください';
    }

    if (vehicleData.year < 1990 || vehicleData.year > new Date().getFullYear() + 1) {
      newErrors.year = '正しい年式を入力してください';
    }

    if (vehicleData.initial_odometer < 0) {
      newErrors.initial_odometer = '走行距離は0以上で入力してください';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    // モック処理（実際のアプリではAPIコール）
    setTimeout(() => {
      const newVehicle = {
        id: `veh-${Date.now()}`,
        ...vehicleData,
        current_odometer: vehicleData.initial_odometer,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        existing_damages: damages,
      };

      console.log('新規車両:', newVehicle);
      alert('車両を登録しました！');
      router.push('/vehicle-management');
    }, 1500);
  };

  const handleBack = () => {
    router.push('/vehicle-management');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              戻る
            </Button>
            <div>
              <h1 className="text-2xl font-bold">新規車両追加</h1>
              <p className="text-muted-foreground">レンタカー車両の新規登録</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Vehicle Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Car className="h-5 w-5 mr-2" />
                車両基本情報
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Make and Model */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="make">
                    メーカー <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="make"
                    value={vehicleData.make}
                    onChange={(e) => handleInputChange('make', e.target.value)}
                    placeholder="例: トヨタ"
                    className={errors.make ? 'border-destructive' : ''}
                  />
                  {errors.make && <p className="text-sm text-destructive">{errors.make}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">
                    車種 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="model"
                    value={vehicleData.model}
                    onChange={(e) => handleInputChange('model', e.target.value)}
                    placeholder="例: プリウス"
                    className={errors.model ? 'border-destructive' : ''}
                  />
                  {errors.model && <p className="text-sm text-destructive">{errors.model}</p>}
                </div>
              </div>

              {/* Year and License Plate */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="year">
                    年式 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="year"
                    type="number"
                    value={vehicleData.year}
                    onChange={(e) => handleInputChange('year', parseInt(e.target.value))}
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    className={errors.year ? 'border-destructive' : ''}
                  />
                  {errors.year && <p className="text-sm text-destructive">{errors.year}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="license_plate">
                    ナンバープレート <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="license_plate"
                    value={vehicleData.license_plate}
                    onChange={(e) => handleInputChange('license_plate', e.target.value)}
                    placeholder="例: 品川 500 あ 1234"
                    className={errors.license_plate ? 'border-destructive' : ''}
                  />
                  {errors.license_plate && (
                    <p className="text-sm text-destructive">{errors.license_plate}</p>
                  )}
                </div>
              </div>

              {/* Color and Fuel Type */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="color">
                    色 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="color"
                    value={vehicleData.color}
                    onChange={(e) => handleInputChange('color', e.target.value)}
                    placeholder="例: ホワイト"
                    className={errors.color ? 'border-destructive' : ''}
                  />
                  {errors.color && <p className="text-sm text-destructive">{errors.color}</p>}
                </div>
                <div className="space-y-2">
                  <Label>燃料タイプ</Label>
                  <Select
                    value={vehicleData.fuel_type}
                    onValueChange={(value) => handleInputChange('fuel_type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ガソリン">ガソリン</SelectItem>
                      <SelectItem value="ハイブリッド">ハイブリッド</SelectItem>
                      <SelectItem value="電気">電気</SelectItem>
                      <SelectItem value="ディーゼル">ディーゼル</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Transmission and Initial Odometer */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>トランスミッション</Label>
                  <Select
                    value={vehicleData.transmission}
                    onValueChange={(value) => handleInputChange('transmission', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CVT">CVT</SelectItem>
                      <SelectItem value="AT">AT</SelectItem>
                      <SelectItem value="6MT">6MT</SelectItem>
                      <SelectItem value="5MT">5MT</SelectItem>
                      <SelectItem value="4WD">4WD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="initial_odometer">
                    初期走行距離 (km) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="initial_odometer"
                    type="number"
                    value={vehicleData.initial_odometer}
                    onChange={(e) =>
                      handleInputChange('initial_odometer', parseInt(e.target.value) || 0)
                    }
                    min="0"
                    placeholder="例: 50000"
                    className={errors.initial_odometer ? 'border-destructive' : ''}
                  />
                  {errors.initial_odometer && (
                    <p className="text-sm text-destructive">{errors.initial_odometer}</p>
                  )}
                </div>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label>ステータス</Label>
                <Select
                  value={vehicleData.status}
                  onValueChange={(value) => handleInputChange('status', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">利用可能</SelectItem>
                    <SelectItem value="maintenance">メンテナンス</SelectItem>
                    <SelectItem value="sold">売却済み</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Right Column - Damage Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                既存キズ・損傷
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                車両に既存のキズや損傷がある場合は、図をクリックして位置をマークしてください。
              </p>

              <VehicleDiagram
                damages={damages}
                onDamageAdd={handleNewDamageAdd}
                onDamageClick={handleDamageClick}
                className="mb-6"
              />

              {/* Damage List */}
              {damages.length > 0 && (
                <div>
                  <h3 className="font-medium mb-4">登録済みキズ ({damages.length}件)</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {damages.map((damage, index) => (
                      <div
                        key={damage.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div>
                          <span className="font-medium">キズ #{index + 1}</span>
                          <p className="text-sm text-muted-foreground truncate max-w-xs">
                            {damage.description}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDamageRemove(damage.id)}
                          className="text-destructive hover:text-destructive"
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
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            キャンセル
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            <Save className="h-4 w-4 mr-2" />
            {loading ? '登録中...' : '車両を登録'}
          </Button>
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
    </div>
  );
}
