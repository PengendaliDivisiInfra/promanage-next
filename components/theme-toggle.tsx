'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  className?: string;
  variant?: 'pill' | 'icon';
}

export function ThemeToggle({ className, variant = 'pill' }: Props) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Placeholder saat SSR — hindari hydration mismatch
  if (!mounted) {
    return (
      <div className={cn('h-8 w-[120px] rounded-full border bg-muted/40', className)} />
    );
  }

  if (variant === 'icon') {
    const isDark = theme === 'dark';
    const isSystem = theme === 'system';
    return (
      <button
        type="button"
        onClick={() => setTheme(isDark ? 'light' : isSystem ? 'dark' : 'system')}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors',
          'hover:bg-accent hover:text-accent-foreground',
          className,
        )}
        title={`Tema: ${theme}`}
      >
        {isDark ? <Moon className="h-4 w-4" /> : isSystem ? <Monitor className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </button>
    );
  }

  // Pill (3-mode)
  const modes: { value: 'light' | 'dark' | 'system'; label: string; Icon: typeof Sun }[] = [
    { value: 'light', label: 'Terang', Icon: Sun },
    { value: 'dark', label: 'Gelap', Icon: Moon },
    { value: 'system', label: 'Sistem', Icon: Monitor },
  ];

  return (
    <div className={cn('inline-flex items-center rounded-full border bg-muted/40 p-0.5', className)}>
      {modes.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-all',
              active
                ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
            title={label}
          >
            <Icon className="h-3 w-3" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}