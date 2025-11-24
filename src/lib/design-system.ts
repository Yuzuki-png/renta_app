/**
 * デザインシステム - レスポンシブ対応設計トークン
 * モバイル優先 + デスクトップ対応の統一的なデザイン定義
 */

export type DeviceType = 'mobile' | 'desktop' | 'auto';

export interface SpacingTokens {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
}

export interface ButtonTokens {
  height: string;
  padding: string;
  fontSize: string;
  borderRadius: string;
}

export interface TargetSizeTokens {
  touch: string; // モバイルタッチターゲット (44px推奨)
  click: string; // デスクトップクリックターゲット
}

export const designTokens = {
  // スペーシング
  spacing: {
    mobile: {
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px',
      '2xl': '48px',
    } as SpacingTokens,
    desktop: {
      xs: '2px',
      sm: '4px',
      md: '8px',
      lg: '16px',
      xl: '24px',
      '2xl': '32px',
    } as SpacingTokens,
  },

  // ボタンサイズ
  buttons: {
    mobile: {
      sm: { height: '40px', padding: '12px 16px', fontSize: '14px', borderRadius: '8px' },
      md: { height: '48px', padding: '16px 24px', fontSize: '16px', borderRadius: '8px' },
      lg: { height: '56px', padding: '20px 32px', fontSize: '18px', borderRadius: '12px' },
    },
    desktop: {
      sm: { height: '32px', padding: '8px 12px', fontSize: '14px', borderRadius: '6px' },
      md: { height: '36px', padding: '10px 16px', fontSize: '14px', borderRadius: '6px' },
      lg: { height: '40px', padding: '12px 20px', fontSize: '16px', borderRadius: '8px' },
    },
  },

  // ターゲットサイズ
  targets: {
    mobile: { touch: '44px', click: '40px' } as TargetSizeTokens,
    desktop: { touch: '36px', click: '32px' } as TargetSizeTokens,
  },

  // ブレークポイント
  breakpoints: {
    mobile: '0px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1280px',
  },

  // タイポグラフィ
  typography: {
    mobile: {
      h1: '28px',
      h2: '24px',
      h3: '20px',
      body: '16px',
      caption: '14px',
    },
    desktop: {
      h1: '32px',
      h2: '24px',
      h3: '20px',
      body: '14px',
      caption: '12px',
    },
  },
} as const;

// デザイントークン取得ヘルパー
export const getDesignToken = (
  category: keyof typeof designTokens,
  device: DeviceType = 'auto'
) => {
  if (device === 'auto') {
    // 実際の使用時はuseMediaQuery等で動的判定
    device = typeof window !== 'undefined' && window.innerWidth >= 1024 ? 'desktop' : 'mobile';
  }

  return designTokens[category][device];
};

// Tailwind CSS クラス生成ヘルパー
export const generateResponsiveClass = (mobileClass: string, desktopClass: string): string => {
  return `${mobileClass} lg:${desktopClass}`;
};

export default designTokens;
