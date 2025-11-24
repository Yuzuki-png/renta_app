'use client';

import { Car, Gauge, Palette, Hash, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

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

interface VehicleCardProps {
  vehicle: Vehicle;
  onClick?: (vehicle: Vehicle) => void;
  selected?: boolean;
  disabled?: boolean;
  showStatus?: boolean;
  className?: string;
}

export default function VehicleCard({
  vehicle,
  onClick,
  selected = false,
  disabled = false,
  showStatus = true,
  className = '',
}: VehicleCardProps) {
  const getStatusVariant = (
    status: string
  ): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
      case 'available':
        return 'default';
      case 'rented':
        return 'secondary';
      case 'maintenance':
        return 'destructive';
      case 'sold':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available':
        return '利用可能';
      case 'rented':
        return '貸出中';
      case 'maintenance':
        return '整備中';
      case 'sold':
        return '削除済み';
      default:
        return '不明';
    }
  };

  const handleClick = () => {
    if (!disabled && onClick) {
      onClick(vehicle);
    }
  };

  return (
    <Card
      onClick={handleClick}
      className={`
        transition-all duration-200 border-2 ${className}
        ${selected ? 'ring-2 ring-primary bg-primary/5 border-primary' : 'border-border hover:border-primary/50'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : onClick ? 'cursor-pointer hover:shadow-lg' : ''}
      `}
    >
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div
              className={`
              w-12 h-12 rounded-xl flex items-center justify-center
              ${selected ? 'bg-primary/10' : 'bg-muted'}
            `}
            >
              <Car className={`h-6 w-6 ${selected ? 'text-primary' : 'text-muted-foreground'}`} />
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                {vehicle.make} {vehicle.model}
              </h3>
              {showStatus && (
                <Badge variant={getStatusVariant(vehicle.status)} className="mt-1">
                  {getStatusText(vehicle.status)}
                </Badge>
              )}
            </div>
          </div>
          {selected && (
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <Check className="w-4 h-4 text-primary-foreground" />
            </div>
          )}
        </div>

        {/* Vehicle Details */}
        <div className="space-y-3">
          {/* License Plate */}
          <div className="flex items-center space-x-3">
            <Hash className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">ナンバー</span>
            <span className="text-sm font-mono font-medium">{vehicle.license_plate}</span>
          </div>

          {/* Color */}
          {vehicle.color && (
            <div className="flex items-center space-x-3">
              <Palette className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">色</span>
              <span className="text-sm font-medium">{vehicle.color}</span>
            </div>
          )}

          {/* Odometer */}
          <div className="flex items-center space-x-3">
            <Gauge className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">走行距離</span>
            <span className="text-sm font-medium">
              {(vehicle.current_odometer || vehicle.initial_odometer).toLocaleString()}km
            </span>
          </div>
        </div>

        {/* Selection indicator for touch devices */}
        {selected && (
          <div className="mt-4 pt-4 border-t border-primary/20">
            <div className="flex items-center space-x-2 text-primary">
              <Check className="w-4 h-4" />
              <span className="text-sm font-medium">選択中</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
