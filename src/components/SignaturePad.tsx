'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { RotateCcw, Check, X } from 'lucide-react';

interface SignaturePadProps {
  onSave: (signatureDataUrl: string) => void;
  onCancel?: () => void;
  title?: string;
  isOpen: boolean;
  width?: number;
  height?: number;
}

export default function SignaturePad({
  onSave,
  onCancel,
  title = '署名をお願いします',
  isOpen,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });

  const getCoordinates = useCallback((e: MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if (e.type.startsWith('touch')) {
      const touch = (e as TouchEvent).touches[0] || (e as TouchEvent).changedTouches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    } else {
      const mouse = e as MouseEvent;
      return {
        x: (mouse.clientX - rect.left) * scaleX,
        y: (mouse.clientY - rect.top) * scaleY,
      };
    }
  }, []);

  const startDrawing = useCallback(
    (e: MouseEvent | TouchEvent) => {
      e.preventDefault();
      const coordinates = getCoordinates(e);
      setIsDrawing(true);
      setLastPosition(coordinates);
      setHasSignature(true);
    },
    [getCoordinates]
  );

  const draw = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isDrawing) return;
      e.preventDefault();

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      const coordinates = getCoordinates(e);

      ctx.strokeStyle = '#000000'; // Black
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(lastPosition.x, lastPosition.y);
      ctx.lineTo(coordinates.x, coordinates.y);
      ctx.stroke();

      setLastPosition(coordinates);
    },
    [isDrawing, lastPosition, getCoordinates]
  );

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
  }, []);

  const clearSignature = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Clear the entire canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Reset the background
    ctx.fillStyle = '#ffffff'; // White background
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    setHasSignature(false);
  }, []);

  const saveSignature = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !hasSignature) return;

    // Convert to data URL
    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl);
  }, [hasSignature, onSave]);

  const handleClose = useCallback(() => {
    clearSignature();
    if (onCancel) {
      onCancel();
    }
  }, [clearSignature, onCancel]);

  // Initialize canvas once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isOpen) return;

    // Set canvas size directly
    canvas.width = 800;
    canvas.height = 300;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set up drawing context
    ctx.fillStyle = '#ffffff'; // White background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [isOpen]);

  // Setup event listeners
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isOpen) return;

    // Add event listeners directly
    canvas.addEventListener('mousedown', startDrawing, { passive: false });
    canvas.addEventListener('mousemove', draw, { passive: false });
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);

    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);

    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseleave', stopDrawing);

      canvas.removeEventListener('touchstart', startDrawing);
      canvas.removeEventListener('touchmove', draw);
      canvas.removeEventListener('touchend', stopDrawing);
    };
  }, [isOpen, startDrawing, draw, stopDrawing]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Signature Area */}
        <div className="p-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <canvas
              ref={canvasRef}
              className="border-2 border-solid border-gray-400 bg-white rounded-lg cursor-crosshair w-full touch-none"
              style={{
                width: '100%',
                height: '300px',
                display: 'block',
                position: 'relative',
                zIndex: 1,
              }}
            />
          </div>

          {/* Instructions */}
          <p className="text-sm text-gray-600 text-center mb-6">
            マウスまたは指で上記の枠内に署名してください
          </p>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={clearSignature}
              disabled={!hasSignature}
              className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className="h-5 w-5" />
              <span>クリア</span>
            </button>
            <button
              onClick={saveSignature}
              disabled={!hasSignature}
              className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Check className="h-5 w-5" />
              <span>署名を保存</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
