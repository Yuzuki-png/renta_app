'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { DeviceType } from './design-system';

interface DeviceContextType {
  deviceType: DeviceType;
  isMobile: boolean;
  isDesktop: boolean;
  isTablet: boolean;
  setDeviceType: (type: DeviceType) => void;
}

const DeviceContext = createContext<DeviceContextType | undefined>(undefined);

interface DeviceProviderProps {
  children: ReactNode;
  defaultDevice?: DeviceType;
}

export function DeviceProvider({ children, defaultDevice = 'auto' }: DeviceProviderProps) {
  const [deviceType, setDeviceType] = useState<DeviceType>(() => {
    // SSR対応: サーバーサイドではモバイルをデフォルト
    if (typeof window === 'undefined') return 'mobile';

    if (defaultDevice !== 'auto') return defaultDevice;

    // 初期判定
    const width = window.innerWidth;
    return width >= 1024 ? 'desktop' : 'mobile';
  });

  useEffect(() => {
    if (defaultDevice !== 'auto') {
      // 初期状態でdefaultDeviceが設定されている場合は、useEffectではなく初期stateで設定
      return;
    }

    const updateDeviceType = () => {
      const width = window.innerWidth;
      const newDeviceType: DeviceType = width >= 1024 ? 'desktop' : 'mobile';

      setDeviceType((prevType) => {
        if (newDeviceType !== prevType) {
          return newDeviceType;
        }
        return prevType;
      });
    };

    // リサイズ時のみイベントリスナーを設定
    window.addEventListener('resize', updateDeviceType);

    // リサイズ監視
    const debouncedUpdate = debounce(updateDeviceType, 150);
    window.addEventListener('resize', debouncedUpdate);

    return () => {
      window.removeEventListener('resize', debouncedUpdate);
    };
  }, [defaultDevice, deviceType]);

  const contextValue: DeviceContextType = {
    deviceType,
    isMobile: deviceType === 'mobile',
    isDesktop: deviceType === 'desktop',
    isTablet: false, // 必要に応じて tablet 判定を追加
    setDeviceType,
  };

  return <DeviceContext.Provider value={contextValue}>{children}</DeviceContext.Provider>;
}

// カスタムフック
export function useDevice(): DeviceContextType {
  const context = useContext(DeviceContext);

  if (context === undefined) {
    throw new Error('useDevice must be used within a DeviceProvider');
  }

  return context;
}

// メディアクエリフック（クライアントサイド専用）
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

// デバウンス関数
function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;

  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };
}

// ブレークポイント定数
export const BREAKPOINTS = {
  mobile: '(max-width: 767px)',
  tablet: '(min-width: 768px) and (max-width: 1023px)',
  desktop: '(min-width: 1024px)',
  wide: '(min-width: 1280px)',
} as const;

export default DeviceProvider;
