'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Eye, Camera } from 'lucide-react';

interface Damage {
  id: string;
  x: number;
  y: number;
  type: string;
  size: string;
  description: string;
  isExisting: boolean;
  photos?: string[];
  createdAt?: string;
}

interface DamageComparisonProps {
  previousDamages: Damage[];
  currentDamages: Damage[];
  onNewDamageClick?: (damage: Damage) => void;
}

export default function DamageComparison({
  previousDamages,
  currentDamages,
  onNewDamageClick,
}: DamageComparisonProps) {
  const [selectedView, setSelectedView] = useState<'previous' | 'current' | 'comparison'>(
    'comparison'
  );

  // 新規損傷を特定（前回になかった損傷）
  const newDamages = currentDamages.filter(
    (current) =>
      !previousDamages.some(
        (previous) => Math.abs(current.x - previous.x) < 20 && Math.abs(current.y - previous.y) < 20
      )
  );

  // 修復された損傷を特定（前回にあったが今回ない損傷）
  const repairedDamages = previousDamages.filter(
    (previous) =>
      !currentDamages.some(
        (current) => Math.abs(current.x - previous.x) < 20 && Math.abs(current.y - previous.y) < 20
      )
  );

  const getDamageTypeColor = (type: string) => {
    switch (type) {
      case 'SCRATCH':
        return 'bg-yellow-500';
      case 'DENT':
        return 'bg-red-500';
      case 'PAINT':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getDamageTypeLabel = (type: string) => {
    switch (type) {
      case 'SCRATCH':
        return 'キズ';
      case 'DENT':
        return '凹み';
      case 'PAINT':
        return '塗装';
      default:
        return 'その他';
    }
  };

  const getDamageSizeLabel = (size: string) => {
    switch (size) {
      case 'SMALL':
        return '小';
      case 'MEDIUM':
        return '中';
      case 'LARGE':
        return '大';
      default:
        return '不明';
    }
  };

  return (
    <div className="space-y-6">
      {/* View Toggle */}
      <div className="flex bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setSelectedView('previous')}
          className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
            selectedView === 'previous'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          前回状態
        </button>
        <button
          onClick={() => setSelectedView('comparison')}
          className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
            selectedView === 'comparison'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          比較表示
        </button>
        <button
          onClick={() => setSelectedView('current')}
          className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
            selectedView === 'current'
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          現在状態
        </button>
      </div>

      {/* Damage Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">新規損傷</p>
                <p className="text-2xl font-bold text-red-600">{newDamages.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Eye className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">修復済み</p>
                <p className="text-2xl font-bold text-green-600">{repairedDamages.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Camera className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">総損傷数</p>
                <p className="text-2xl font-bold text-blue-600">{currentDamages.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vehicle Outline with Damage Markers */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">車両損傷マップ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative bg-gray-50 rounded-lg p-8" style={{ minHeight: '400px' }}>
            {/* Simple car outline */}
            <svg
              viewBox="0 0 300 600"
              className="w-full h-full max-w-xs mx-auto"
              style={{ maxHeight: '500px' }}
            >
              {/* Car outline */}
              <rect
                x="50"
                y="100"
                width="200"
                height="400"
                rx="30"
                ry="30"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="2"
              />

              {/* Previous damages */}
              {(selectedView === 'previous' || selectedView === 'comparison') &&
                previousDamages.map((damage) => (
                  <circle
                    key={`prev-${damage.id}`}
                    cx={50 + (damage.x / 100) * 200}
                    cy={100 + (damage.y / 100) * 400}
                    r="6"
                    className="fill-gray-400 opacity-60"
                  />
                ))}

              {/* Current damages */}
              {(selectedView === 'current' || selectedView === 'comparison') &&
                currentDamages.map((damage) => {
                  const isNew = newDamages.some((newDamage) => newDamage.id === damage.id);
                  return (
                    <g key={`curr-${damage.id}`}>
                      <circle
                        cx={50 + (damage.x / 100) * 200}
                        cy={100 + (damage.y / 100) * 400}
                        r="8"
                        className={`${getDamageTypeColor(damage.type)} cursor-pointer`}
                        onClick={() => onNewDamageClick?.(damage)}
                      />
                      {isNew && (
                        <text
                          x={50 + (damage.x / 100) * 200}
                          y={100 + (damage.y / 100) * 400 - 15}
                          textAnchor="middle"
                          className="text-xs font-bold fill-red-600"
                        >
                          NEW
                        </text>
                      )}
                    </g>
                  );
                })}
            </svg>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>キズ</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>凹み</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>塗装</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
              <span>前回の損傷</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* New Damages Detail */}
      {newDamages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium text-red-600">新規損傷詳細</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {newDamages.map((damage) => (
                <div
                  key={damage.id}
                  className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200"
                >
                  <div className="flex items-center space-x-3">
                    <Badge variant="outline">NEW</Badge>
                    <div>
                      <p className="font-medium">
                        {getDamageTypeLabel(damage.type)} ({getDamageSizeLabel(damage.size)})
                      </p>
                      <p className="text-sm text-gray-600">{damage.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onNewDamageClick?.(damage)}
                    className="px-3 py-1 text-sm text-red-600 hover:bg-red-100 rounded transition-colors"
                  >
                    詳細
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
