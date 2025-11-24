import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      spacing: {
        // レスポンシブデザイン対応のスペーシング
        'touch-target': '44px', // モバイルタッチターゲット最小サイズ
        'click-target': '32px', // デスクトップクリックターゲット
        'mobile-safe': '16px', // モバイルセーフエリア
        'desktop-safe': '8px', // デスクトップセーフエリア
      },
      fontSize: {
        // レスポンシブタイポグラフィ
        'mobile-xs': ['12px', { lineHeight: '16px' }],
        'mobile-sm': ['14px', { lineHeight: '20px' }],
        'mobile-base': ['16px', { lineHeight: '24px' }],
        'mobile-lg': ['18px', { lineHeight: '28px' }],
        'mobile-xl': ['20px', { lineHeight: '32px' }],
        'desktop-xs': ['10px', { lineHeight: '14px' }],
        'desktop-sm': ['12px', { lineHeight: '16px' }],
        'desktop-base': ['14px', { lineHeight: '20px' }],
        'desktop-lg': ['16px', { lineHeight: '24px' }],
        'desktop-xl': ['18px', { lineHeight: '28px' }],
      },
      screens: {
        // カスタムブレークポイント
        mobile: '0px',
        tablet: '768px',
        desktop: '1024px',
        wide: '1280px',
        ultra: '1536px',
      },
      transitionDuration: {
        // よく使用される遷移時間
        fast: '150ms',
        normal: '200ms',
        slow: '300ms',
      },
      minHeight: {
        // タッチターゲット用
        touch: '44px',
        click: '32px',
      },
      minWidth: {
        // タッチターゲット用
        touch: '44px',
        click: '32px',
      },
    },
  },
  plugins: [],
} satisfies Config;

export default config;
