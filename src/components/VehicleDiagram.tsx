'use client';

import { useState, useRef } from 'react';

interface Damage {
  id: string;
  position: { x: number; y: number };
  type: 'scratch' | 'dent' | 'paint' | 'other';
  size: 'small' | 'medium' | 'large';
  description: string;
  photos: unknown[];
  photoUrls: string[];
  isExisting?: boolean;
  isNew?: boolean;
}

interface VehicleDiagramProps {
  damages: Damage[];
  onDamageAdd?: (position: { x: number; y: number }) => void;
  onDamageClick?: (damage: Damage) => void;
  onDamageRemove?: (damageId: string) => void;
  onDamageUpdate?: (damage: Damage) => void;
  readonly?: boolean;
  className?: string;
  showExistingDamages?: boolean;
  existingDamages?: Damage[];
}

export default function VehicleDiagram({
  damages,
  onDamageAdd,
  onDamageClick,
  onDamageRemove,
  readonly = false,
  className = '',
  showExistingDamages = false,
  existingDamages = [],
}: VehicleDiagramProps) {
  const [selectedDamage, setSelectedDamage] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (readonly || !onDamageAdd) return;

    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();

    // クリック位置を取得
    const clientX = e.clientX;
    const clientY = e.clientY;

    // SVG要素内での相対位置（0-1の範囲）
    const relativeX = (clientX - rect.left) / rect.width;
    const relativeY = (clientY - rect.top) / rect.height;

    // パーセンテージに変換（0-100の範囲）
    const xPercent = relativeX * 100;
    const yPercent = relativeY * 100;

    onDamageAdd({ x: xPercent, y: yPercent });
  };

  const handleDamageClick = (damage: Damage, e: React.MouseEvent) => {
    e.stopPropagation();

    if (readonly) {
      if (onDamageClick) {
        onDamageClick(damage);
      }
      return;
    }

    if (onDamageClick) {
      onDamageClick(damage);
    } else {
      // Legacy behavior for backward compatibility
      if (selectedDamage === damage.id) {
        setSelectedDamage(null);
      } else {
        setSelectedDamage(damage.id);
      }
    }
  };

  const getDamageColor = (damage: Damage) => {
    // Always use damage type colors, regardless of existing/new status
    switch (damage.type) {
      case 'scratch':
        return '#ef4444'; // red
      case 'dent':
        return '#f59e0b'; // orange
      case 'paint':
        return '#8b5cf6'; // purple
      case 'other':
        return '#6b7280'; // gray
      default:
        return '#ef4444';
    }
  };

  const getDamageSize = (size: string) => {
    switch (size) {
      case 'small':
        return 8;
      case 'medium':
        return 12;
      case 'large':
        return 16;
      default:
        return 8;
    }
  };

  const getDamageStroke = (damage: Damage) => {
    if (damage.isExisting) {
      return '#374151'; // darker border for existing damages
    }
    if (damage.isNew) {
      return '#ffffff'; // white border for new damages (more attention)
    }
    return '#ffffff';
  };

  const allDamages = showExistingDamages ? [...existingDamages, ...damages] : damages;

  return (
    <div className={`relative ${className}`}>
      <svg
        ref={svgRef}
        viewBox="0 0 300 400"
        className={`w-full h-auto border border-gray-300 rounded-lg bg-white ${!readonly ? 'cursor-pointer' : ''}`}
        onClick={handleSvgClick}
      >
        {/* Car Body */}
        <rect
          x="90"
          y="80"
          width="120"
          height="240"
          rx="20"
          ry="20"
          fill="#e5e7eb"
          stroke="#9ca3af"
          strokeWidth="2"
        />

        {/* Front */}
        <rect
          x="110"
          y="300"
          width="80"
          height="20"
          rx="10"
          ry="10"
          fill="#d1d5db"
          stroke="#9ca3af"
          strokeWidth="2"
        />

        {/* Rear */}
        <rect
          x="110"
          y="80"
          width="80"
          height="20"
          rx="10"
          ry="10"
          fill="#d1d5db"
          stroke="#9ca3af"
          strokeWidth="2"
        />

        {/* Wheels */}
        <circle cx="230" cy="120" r="15" fill="#374151" stroke="#1f2937" strokeWidth="2" />
        <circle cx="230" cy="280" r="15" fill="#374151" stroke="#1f2937" strokeWidth="2" />
        <circle cx="70" cy="120" r="15" fill="#374151" stroke="#1f2937" strokeWidth="2" />
        <circle cx="70" cy="280" r="15" fill="#374151" stroke="#1f2937" strokeWidth="2" />

        {/* Windows */}
        <rect
          x="115"
          y="110"
          width="70"
          height="180"
          rx="8"
          ry="8"
          fill="#bfdbfe"
          stroke="#60a5fa"
          strokeWidth="1"
          opacity="0.7"
        />

        {/* Doors */}
        <line
          x1="90"
          y1="150"
          x2="210"
          y2="150"
          stroke="#9ca3af"
          strokeWidth="1"
          strokeDasharray="4,4"
        />
        <line
          x1="90"
          y1="200"
          x2="210"
          y2="200"
          stroke="#9ca3af"
          strokeWidth="1"
          strokeDasharray="4,4"
        />
        <line
          x1="90"
          y1="250"
          x2="210"
          y2="250"
          stroke="#9ca3af"
          strokeWidth="1"
          strokeDasharray="4,4"
        />

        {/* Damage Markers */}
        {allDamages.map((damage) => (
          <g key={damage.id}>
            <circle
              cx={(damage.position.x / 100) * 300}
              cy={(damage.position.y / 100) * 400}
              r={getDamageSize(damage.size)}
              fill={getDamageColor(damage)}
              stroke={getDamageStroke(damage)}
              strokeWidth="2"
              className={`cursor-pointer transition-all duration-200 ${
                selectedDamage === damage.id
                  ? 'opacity-100 scale-110'
                  : 'opacity-80 hover:opacity-100'
              }`}
              onClick={(e) => handleDamageClick(damage, e)}
            />

            {/* Damage number/label */}
            <text
              x={(damage.position.x / 100) * 300}
              y={(damage.position.y / 100) * 400 + 4}
              textAnchor="middle"
              className="fill-white text-xs font-bold pointer-events-none"
            >
              {damage.isExisting ? '✕' : damage.isNew ? '!' : '●'}
            </text>

            {/* Delete button for selected damage */}
            {selectedDamage === damage.id && !readonly && onDamageRemove && (
              <g>
                <circle
                  cx={(damage.position.x / 100) * 300 + 15}
                  cy={(damage.position.y / 100) * 400 - 15}
                  r="10"
                  fill="#ef4444"
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDamageRemove(damage.id);
                    setSelectedDamage(null);
                  }}
                />
                <text
                  x={(damage.position.x / 100) * 300 + 15}
                  y={(damage.position.y / 100) * 400 - 11}
                  textAnchor="middle"
                  className="fill-white text-xs font-bold pointer-events-none"
                >
                  ×
                </text>
              </g>
            )}
          </g>
        ))}

        {/* Labels */}
        <text x="150" y="30" textAnchor="middle" className="fill-gray-600 text-sm font-medium">
          前方
        </text>
        <text x="150" y="380" textAnchor="middle" className="fill-gray-600 text-sm font-medium">
          後方
        </text>
        <text
          x="30"
          y="200"
          textAnchor="middle"
          className="fill-gray-600 text-sm font-medium"
          transform="rotate(-90 30 200)"
        >
          左側
        </text>
        <text
          x="270"
          y="200"
          textAnchor="middle"
          className="fill-gray-600 text-sm font-medium"
          transform="rotate(90 270 200)"
        >
          右側
        </text>
      </svg>

      {/* Legend */}
      <div className="mt-4 space-y-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded-full bg-red-500"></div>
            <span>キズ</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded-full bg-orange-500"></div>
            <span>凹み</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded-full bg-purple-500"></div>
            <span>塗装剥がれ</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 rounded-full bg-gray-500"></div>
            <span>その他</span>
          </div>
        </div>

        {/* Additional legend for existing/new damages */}
        {showExistingDamages && (
          <div className="text-sm pt-2 border-t space-y-2">
            <p className="font-medium text-gray-700">マーカーの意味:</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-gray-600 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">✕</span>
                </div>
                <span>既存のキズ</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-white flex items-center justify-center">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <span>新しいキズ</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              色はキズの種類を表します（赤:キズ、橙:凹み、紫:塗装剥がれ、灰:その他）
            </p>
          </div>
        )}

        {/* Show legend for setup mode */}
        {!showExistingDamages && (
          <div className="text-sm pt-2 border-t space-y-2">
            <p className="font-medium text-gray-700">マーカーの意味:</p>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-gray-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">✕</span>
              </div>
              <span>既存のキズ（初期登録）</span>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              色はキズの種類を表します（赤:キズ、橙:凹み、紫:塗装剥がれ、灰:その他）
            </p>
          </div>
        )}
      </div>

      {!readonly && (
        <p className="mt-2 text-sm text-gray-600">
          車両図をタップしてキズの場所を登録 → マーカーをタップして編集・削除
        </p>
      )}
    </div>
  );
}
