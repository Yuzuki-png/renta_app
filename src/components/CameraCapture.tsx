'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, X, RotateCcw, Check, Image } from 'lucide-react';
import imageCompression from 'browser-image-compression';

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onCancel?: () => void;
  title?: string;
  isOpen: boolean;
}

export default function CameraCapture({
  onCapture,
  onCancel,
  title = '写真を撮影',
  isOpen,
}: CameraCaptureProps) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mode, setMode] = useState<'select' | 'camera'>('select'); // 選択モード or カメラモード
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // 背面カメラを優先
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);
      }
    } catch (error) {
      console.error('Camera access failed:', error);
      alert('カメラにアクセスできませんでした。ブラウザの設定を確認してください。');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsStreaming(false);
    setCapturedImage(null);
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // Set canvas size to video dimensions
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw the video frame to canvas
    ctx.drawImage(video, 0, 0);

    // Convert to data URL
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(dataUrl);
    stopCamera();
  }, [stopCamera]);

  const retakePhoto = useCallback(() => {
    setCapturedImage(null);
    startCamera();
  }, [startCamera]);

  const handleFileSelect = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setIsProcessing(true);

      try {
        // Compress the image
        const options = {
          maxSizeMB: 1,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          fileType: 'image/jpeg',
        };

        const compressedFile = await imageCompression(file, options);

        // Create a proper File object
        const processedFile = new File([compressedFile], `photo_${Date.now()}.jpg`, {
          type: 'image/jpeg',
          lastModified: Date.now(),
        });

        onCapture(processedFile);
        setCapturedImage(null);
      } catch (error) {
        console.error('Error processing image:', error);
        alert('画像の処理中にエラーが発生しました。');
      } finally {
        setIsProcessing(false);
      }
    },
    [onCapture]
  );

  const selectFromGallery = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const startCameraMode = useCallback(() => {
    setMode('camera');
    startCamera();
  }, [startCamera]);

  const confirmPhoto = useCallback(async () => {
    if (!capturedImage) return;

    setIsProcessing(true);

    try {
      // Convert data URL to blob
      const response = await fetch(capturedImage);
      const blob = await response.blob();

      // Compress the image
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
        fileType: 'image/jpeg',
      };

      const compressedFile = await imageCompression(blob as File, options);

      // Create a proper File object
      const file = new File([compressedFile], `photo_${Date.now()}.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });

      onCapture(file);
      setCapturedImage(null);
    } catch (error) {
      console.error('Error processing image:', error);
      alert('画像の処理中にエラーが発生しました。');
    } finally {
      setIsProcessing(false);
    }
  }, [capturedImage, onCapture]);

  const handleClose = useCallback(() => {
    stopCamera();
    setMode('select');
    setCapturedImage(null);
    if (onCancel) {
      onCancel();
    }
  }, [stopCamera, onCancel]);

  const goBackToSelect = useCallback(() => {
    stopCamera();
    setMode('select');
    setCapturedImage(null);
  }, [stopCamera]);

  // Cleanup camera when component unmounts or modal closes
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setMode('select');
      setCapturedImage(null);
    }
  }, [isOpen, stopCamera]);

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center">
      <div className="relative w-full h-full max-w-4xl max-h-full bg-black">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 bg-black bg-opacity-50 p-4">
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center space-x-4">
              {mode === 'camera' && (
                <button
                  onClick={goBackToSelect}
                  className="p-2 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
              <h2 className="text-lg font-semibold">{title}</h2>
            </div>
            <button
              onClick={handleClose}
              className="p-2 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Selection Mode */}
        {mode === 'select' && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-8 p-8">
              <h3 className="text-white text-xl font-medium mb-8">写真を選択してください</h3>

              <div className="grid grid-cols-1 gap-6 max-w-sm mx-auto">
                <button
                  onClick={startCameraMode}
                  className="flex items-center justify-center space-x-4 bg-blue-600 text-white p-6 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  <Camera className="h-8 w-8" />
                  <span className="text-lg">カメラで撮影</span>
                </button>

                <button
                  onClick={selectFromGallery}
                  disabled={isProcessing}
                  className="flex items-center justify-center space-x-4 bg-gray-600 text-white p-6 rounded-lg font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors"
                >
                  <Image className="h-8 w-8" />
                  <span className="text-lg">ギャラリーから選択</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Camera View */}
        {mode === 'camera' && isStreaming && !capturedImage && (
          <div className="relative w-full h-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />

            {/* Capture Button */}
            <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black to-transparent">
              <div className="flex justify-center">
                <button
                  onClick={capturePhoto}
                  className="w-20 h-20 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-lg"
                >
                  <Camera className="h-8 w-8 text-gray-800" />
                </button>
              </div>
            </div>

            {/* Grid overlay for composition */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="w-full h-full grid grid-cols-3 grid-rows-3 opacity-30">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="border border-white border-opacity-50" />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Preview */}
        {capturedImage && (
          <div className="relative w-full h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={capturedImage}
              alt="撮影された写真のプレビュー"
              className="w-full h-full object-cover"
            />

            {/* Action Buttons */}
            <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black to-transparent">
              <div className="flex justify-center space-x-6">
                <button
                  onClick={retakePhoto}
                  disabled={isProcessing}
                  className="flex items-center space-x-2 bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span>撮り直し</span>
                </button>
                <button
                  onClick={confirmPhoto}
                  disabled={isProcessing}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  <Check className="h-5 w-5" />
                  <span>{isProcessing ? '処理中...' : '使用する'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading overlay */}
        {isProcessing && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 text-center">
              <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-700">画像を処理中...</p>
            </div>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Hidden canvas for image processing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
