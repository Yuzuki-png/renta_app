'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { useDevice } from '@/lib/device-context';
import { DeviceType } from '@/lib/design-system';

// レスポンシブ対応バリアント定義
const responsiveButtonVariants = cva(
  [
    // ベーススタイル
    'inline-flex items-center justify-center gap-2',
    'whitespace-nowrap rounded-md font-medium',
    'transition-all duration-200 ease-in-out',
    'disabled:pointer-events-none disabled:opacity-50',
    'outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    // SVGアイコン用スタイル
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    // アクセシビリティ
    'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
    'aria-invalid:border-destructive',
  ],
  {
    variants: {
      variant: {
        default: [
          'bg-primary text-primary-foreground',
          'hover:bg-primary/90 active:bg-primary/80',
          'focus-visible:ring-primary/20',
        ],
        destructive: [
          'bg-destructive text-white',
          'hover:bg-destructive/90 active:bg-destructive/80',
          'focus-visible:ring-destructive/20',
        ],
        outline: [
          'border border-input bg-background shadow-sm',
          'hover:bg-accent hover:text-accent-foreground',
          'active:bg-accent/80',
          'focus-visible:ring-accent/20',
        ],
        secondary: [
          'bg-secondary text-secondary-foreground',
          'hover:bg-secondary/80 active:bg-secondary/70',
          'focus-visible:ring-secondary/20',
        ],
        ghost: [
          'hover:bg-accent hover:text-accent-foreground',
          'active:bg-accent/80',
          'focus-visible:ring-accent/20',
        ],
        link: [
          'text-primary underline-offset-4',
          'hover:underline focus-visible:underline',
          'focus-visible:ring-primary/20',
        ],
      },
      size: {
        // モバイル優先のレスポンシブサイズ
        sm: [
          'h-10 px-4 text-sm', // モバイル: 40px
          'lg:h-8 lg:px-3 lg:text-xs', // デスクトップ: 32px
        ],
        md: [
          'h-12 px-6 text-base', // モバイル: 48px
          'lg:h-9 lg:px-4 lg:text-sm', // デスクトップ: 36px
        ],
        lg: [
          'h-14 px-8 text-lg', // モバイル: 56px
          'lg:h-10 lg:px-6 lg:text-base', // デスクトップ: 40px
        ],
        icon: [
          'size-12', // モバイル: 48x48px
          'lg:size-9', // デスクトップ: 36x36px
        ],
        'icon-sm': [
          'size-10', // モバイル: 40x40px
          'lg:size-8', // デスクトップ: 32x32px
        ],
        'icon-lg': [
          'size-14', // モバイル: 56x56px
          'lg:size-10', // デスクトップ: 40x40px
        ],
      },
      device: {
        auto: '',
        mobile: '',
        desktop: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
      device: 'auto',
    },
  }
);

export interface ResponsiveButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof responsiveButtonVariants> {
  asChild?: boolean;
  device?: DeviceType;
  /** タッチターゲットの最小サイズを強制 (44px) */
  enforceMinTouchTarget?: boolean;
}

const ResponsiveButton = React.forwardRef<HTMLButtonElement, ResponsiveButtonProps>(
  (
    {
      className,
      variant,
      size,
      device: propDevice,
      asChild = false,
      enforceMinTouchTarget = true,
      ...props
    },
    ref
  ) => {
    const { deviceType } = useDevice();
    const finalDevice = propDevice || deviceType;

    const Comp = asChild ? Slot : 'button';

    // タッチターゲット強制クラス
    const touchTargetClass =
      enforceMinTouchTarget && finalDevice === 'mobile' ? 'min-h-[44px] min-w-[44px]' : '';

    return (
      <Comp
        className={cn(
          responsiveButtonVariants({ variant, size, device: finalDevice }),
          touchTargetClass,
          className
        )}
        ref={ref}
        data-device={finalDevice}
        data-component="responsive-button"
        {...props}
      />
    );
  }
);

ResponsiveButton.displayName = 'ResponsiveButton';

// 旧Buttonコンポーネントとの互換性用エクスポート
export { ResponsiveButton, ResponsiveButton as Button, responsiveButtonVariants };

// デバイス固定版のショートカット
export const MobileButton = React.forwardRef<HTMLButtonElement, ResponsiveButtonProps>(
  (props, ref) => <ResponsiveButton {...props} device="mobile" ref={ref} />
);
MobileButton.displayName = 'MobileButton';

export const DesktopButton = React.forwardRef<HTMLButtonElement, ResponsiveButtonProps>(
  (props, ref) => <ResponsiveButton {...props} device="desktop" ref={ref} />
);
DesktopButton.displayName = 'DesktopButton';
