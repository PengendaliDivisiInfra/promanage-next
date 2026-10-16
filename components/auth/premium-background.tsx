'use client';

import { cn } from '@/lib/utils';

interface Props {
  children?: React.ReactNode;
  className?: string;
  /**
   * Override overlay intensity.
   *   light: opacity putih (default 0.85 = 85%)
   *   dark:  opacity navy (default 0.80 = 80%)
   */
  overlayLight?: number;
  overlayDark?: number;
}

// Background premium untuk /login, /onboarding, /register.
// - Image 100% opacity (logo + road curve tampil jelas)
// - Overlay semi-transparan untuk readability (metode modern, warna tidak kusam)
// - Auto switch light/dark via Tailwind `dark:` variant
export function PremiumBackground({
  children,
  className,
  overlayLight = 0.85,
  overlayDark = 0.80,
}: Props) {
  return (
    <div className={cn('relative h-full w-full w-full overflow-hidden', className)}>
      {/* Layer 1: background image (light default, dark override) */}
      <div
        className="absolute inset-0 bg-cover bg-right bg-no-repeat
                   bg-[url('/branding/login-bg-light.jpg')]
                   dark:bg-[url('/branding/login-bg-dark.jpg')]"
        aria-hidden
      />

      {/* Layer 2: overlay semi-transparan untuk readability */}
      <div
        className="absolute inset-0 dark:bg-[#0a141e] bg-white"
        style={{
          opacity: overlayLight, // default; akan di-override dark via CSS
        }}
        aria-hidden
      />
      {/* Dark overlay (di atas light, hanya tampil di .dark) */}
      <div
        className="absolute inset-0 hidden dark:block bg-[#0a141e]"
        style={{ opacity: overlayDark }}
        aria-hidden
      />

      {/* Layer 3: gradient tambahan untuk fokus ke kiri (tempat form) */}
      <div
        className="absolute inset-0
                   bg-gradient-to-r from-white/40 via-transparent to-transparent
                   dark:from-[#0a141e]/50 dark:via-transparent dark:to-transparent"
        aria-hidden
      />

      {/* Content */}
      <div className="relative z-10 h-full w-full w-full">
        {children}
      </div>
    </div>
  );
}