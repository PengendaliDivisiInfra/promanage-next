'use client';

import { cn } from '@/lib/utils';

interface Props {
  children?: React.ReactNode;
  className?: string;
}

// Background premium: navy gradient + pattern shield/road/bridge (SVG inline, low opacity).
// Dipakai di /login, /onboarding, dan halaman auth lain.
export function PremiumBackground({ children, className }: Props) {
  return (
    <div className={cn('relative min-h-screen w-full overflow-hidden', className)}>
      {/* Layer 1: gradient base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, #1e3a5f 0%, #0f1a2e 55%, #0a0f1e 100%)',
        }}
      />

      {/* Layer 2: pattern SVG (shield outline + road curve + bridge arc) */}
      <div
        className="absolute inset-0 opacity-[0.055]"
        style={{
          backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">
              <g fill="none" stroke="#cbd5e1" stroke-width="1.2">
                <!-- Shield outline besar -->
                <path d="M450 60 L780 180 L780 500 Q780 720 450 840 Q120 720 120 500 L120 180 Z" stroke-opacity="0.55"/>
                <path d="M450 120 L720 220 L720 500 Q720 680 450 780 Q180 680 180 500 L180 220 Z" stroke-opacity="0.35"/>
                <!-- Bridge arc -->
                <path d="M240 430 Q450 300 660 430" stroke-opacity="0.5"/>
                <path d="M280 430 Q450 330 620 430" stroke-opacity="0.3"/>
                <line x1="450" y1="340" x2="450" y2="430" stroke-opacity="0.3"/>
                <line x1="350" y1="380" x2="350" y2="430" stroke-opacity="0.25"/>
                <line x1="550" y1="380" x2="550" y2="430" stroke-opacity="0.25"/>
                <!-- Road curve -->
                <path d="M300 780 Q420 620 450 500 Q480 380 620 260" stroke-opacity="0.45" stroke-width="1.6"/>
                <path d="M340 800 Q460 640 480 500 Q500 380 640 240" stroke-opacity="0.3"/>
                <!-- Dashed center line -->
                <path d="M320 790 Q440 630 465 500 Q490 380 630 250" stroke-opacity="0.5" stroke-dasharray="8 10"/>
              </g>
            </svg>
          `)}")`,
          backgroundSize: '900px 900px',
          backgroundRepeat: 'repeat',
        }}
      />

      {/* Layer 3: subtle vignette supaya konten tetap pop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 0%, rgba(0,0,0,0.25) 70%, rgba(0,0,0,0.45) 100%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 min-h-screen w-full">
        {children}
      </div>
    </div>
  );
}