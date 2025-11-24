'use client';

import { useState, useEffect } from 'react';
import { X, Camera, Trash2 } from 'lucide-react';
import CameraCapture from './CameraCapture';

interface Damage {
  id: string;
  position: { x: number; y: number };
  type: 'scratch' | 'dent' | 'paint' | 'other';
  size: 'small' | 'medium' | 'large';
  description: string;
  photos: unknown[];
  photoUrls: string[];
}

interface DamageModalProps {
  isOpen: boolean;
  damage: Damage | null;
  onSave: (damage: Damage) => void;
  onCancel: () => void;
  position?: { x: number; y: number };
}

export default function DamageModal({
  isOpen,
  damage,
  onSave,
  onCancel,
  position,
}: DamageModalProps) {
  const getInitialFormData = (): Damage => {
    if (damage) {
      return {
        id: damage.id,
        position: damage.position,
        type: damage.type,
        size: damage.size,
        description: damage.description,
        photos: damage.photos || [],
        photoUrls: damage.photoUrls || [],
      };
    }

    const initialPosition = position || { x: 0, y: 0 };
    return {
      id: `damage-${Date.now()}`,
      position: initialPosition,
      type: 'scratch',
      size: 'small',
      description: '',
      photos: [],
      photoUrls: [],
    };
  };

  const [formData, setFormData] = useState<Damage>(getInitialFormData);

  // Reset form data when modal opens with new data
  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialFormData());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, damage?.id, position?.x, position?.y]);
  const [showCamera, setShowCamera] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const damageTypes = [
    { value: 'scratch', label: 'キズ', color: 'bg-red-100 text-red-800' },
    { value: 'dent', label: '凹み', color: 'bg-orange-100 text-orange-800' },
    { value: 'paint', label: '塗装剥がれ', color: 'bg-purple-100 text-purple-800' },
    { value: 'other', label: 'その他', color: 'bg-gray-100 text-gray-800' },
  ];

  const damageSizes = [
    { value: 'small', label: '小（1cm未満）', description: '軽微なキズ' },
    { value: 'medium', label: '中（1-5cm）', description: '目立つキズ' },
    { value: 'large', label: '大（5cm以上）', description: '大きなキズ' },
  ];

  const handleInputChange = (
    field: keyof Damage,
    value: string | File[] | { x: number; y: number }
  ) => {
    setFormData((prev) => ({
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

  const handlePhotoCapture = (file: File) => {
    // より一意なファイル名を生成
    const timestamp = Date.now();
    const uniqueFile = new File([file], `damage-photo-${timestamp}.jpg`, {
      type: file.type,
      lastModified: timestamp,
    });

    const photoUrl = URL.createObjectURL(uniqueFile);

    setFormData((prev) => ({
      ...prev,
      photos: [...prev.photos, uniqueFile],
      photoUrls: [...prev.photoUrls, photoUrl],
    }));
    setShowCamera(false);
  };

  const removePhoto = (index: number) => {
    setFormData((prev) => {
      // Revoke the URL to free memory
      if (prev.photoUrls[index]) {
        URL.revokeObjectURL(prev.photoUrls[index]);
      }

      return {
        ...prev,
        photos: prev.photos.filter((_, i) => i !== index),
        photoUrls: prev.photoUrls.filter((_, i) => i !== index),
      };
    });
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.description.trim()) {
      newErrors.description = 'キズの詳細を入力してください';
    }

    if (formData.photos.length === 0) {
      newErrors.photos = '最低1枚の写真を撮影してください';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    onSave(formData);
  };

  // Cleanup URLs when component unmounts or modal closes
  useEffect(() => {
    const currentPhotoUrls = formData.photoUrls.slice();

    return () => {
      // Cleanup all blob URLs when component unmounts
      currentPhotoUrls.forEach((url) => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [formData.photoUrls]);

  const handleCancel = () => {
    // Clean up any created URLs
    formData.photoUrls.forEach((url) => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });
    onCancel();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            {damage ? 'キズ情報を編集' : 'キズ情報を入力'}
          </h2>
          <button
            onClick={handleCancel}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Position Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">位置情報</h3>
            <p className="text-sm text-gray-600">
              X: {formData.position.x.toFixed(1)}%, Y: {formData.position.y.toFixed(1)}%
            </p>
            {process.env.NODE_ENV === 'development' && (
              <p className="text-xs text-gray-500 mt-1">
                Debug: {JSON.stringify(formData.position)}
              </p>
            )}
          </div>

          {/* Damage Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              キズの種類 <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {damageTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => handleInputChange('type', type.value)}
                  className={`
                    p-3 rounded-lg border-2 transition-all duration-200
                    ${
                      formData.type === type.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }
                  `}
                >
                  <div className="text-left">
                    <div
                      className={`inline-block px-2 py-1 rounded-full text-xs font-medium mb-1 ${type.color}`}
                    >
                      {type.label}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Damage Size */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              キズの大きさ <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {damageSizes.map((size) => (
                <button
                  key={size.value}
                  onClick={() => handleInputChange('size', size.value)}
                  className={`
                    w-full p-3 rounded-lg border-2 transition-all duration-200 text-left
                    ${
                      formData.size === size.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">{size.label}</div>
                      <div className="text-sm text-gray-600">{size.description}</div>
                    </div>
                    {formData.size === size.value && (
                      <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              詳細説明 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className={`
                w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors
                ${errors.description ? 'border-red-500' : 'border-gray-300'}
              `}
              rows={3}
              placeholder="例: 右ドア下部に約3cmの線状のキズ"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Photos */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              写真 <span className="text-red-500">*</span>
            </label>

            {/* Photo Grid */}
            {formData.photoUrls.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                {formData.photoUrls.map((url, index) => (
                  <div key={index} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`損傷写真 ${index + 1}枚目`}
                      className="w-full h-32 object-cover rounded-lg border"
                    />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Photo Button */}
            <button
              onClick={() => setShowCamera(true)}
              className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
            >
              <div className="text-center">
                <Camera className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  {formData.photos.length === 0 ? '写真を撮影' : '写真を追加'}
                </p>
              </div>
            </button>

            {errors.photos && <p className="mt-1 text-sm text-red-600">{errors.photos}</p>}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              onClick={handleCancel}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              キャンセル
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              {damage ? '更新' : '保存'}
            </button>
          </div>
        </div>
      </div>

      {/* Camera Modal */}
      <CameraCapture
        isOpen={showCamera}
        onCapture={handlePhotoCapture}
        onCancel={() => setShowCamera(false)}
        title="キズの写真を撮影"
      />
    </div>
  );
}
