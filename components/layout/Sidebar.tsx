'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { navigation, type UserRole } from '@/lib/config/navigation';

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
  role?: UserRole;
  isSuperAdmin?: boolean;
  userName?: string | null;
  userEmail?: string | null;
}

export function Sidebar({
  isCollapsed = false,
  onToggle,
  onNavigate,
  role = 'member',
  isSuperAdmin = false,
  userName,
  userEmail,
}: SidebarProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Initials for user avatar
  const initials = (() => {
    const name = userName || userEmail || 'User';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  })();

  const roleLabel = isSuperAdmin
    ? 'Super Admin'
    : role === 'owner'
      ? 'Owner'
      : role === 'admin'
        ? 'Admin'
        : 'Member';

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r bg-background transition-all duration-300',
        isCollapsed ? 'w-[68px]' : 'w-64',
      )}
    >
      {/* ===== BRAND HEADER ===== */}
      <div
        className={cn(
          'flex h-16 items-center border-b shrink-0',
          isCollapsed ? 'justify-center px-2' : 'justify-between px-3.5',
        )}
      >
        {!isCollapsed ? (
          <Link
            href="/dashboard"
            prefetch={false}
            className="flex items-center gap-2.5 min-w-0 group"
          >
            <div className="h-9 w-9 rounded-xl bg-white ring-1 ring-slate-200 shadow-sm flex items-center justify-center p-1 shrink-0 group-hover:ring-emerald-300 transition-all">
              <Image
                src="/logo-divisi-infrastruktur.png?v=91d4d6bb"
                alt="Divisi Infrastruktur"
                width={28}
                height={28}
                className="object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[9px] font-bold text-emerald-700 uppercase tracking-[0.18em] leading-none mb-0.5">
                Divisi
              </div>
              <div className="text-[13px] font-extrabold text-foreground leading-none tracking-tight truncate">
                Infrastruktur
              </div>
            </div>
          </Link>
        ) : (
          <Link
            href="/dashboard"
            prefetch={false}
            className="h-9 w-9 rounded-xl bg-white ring-1 ring-slate-200 shadow-sm flex items-center justify-center p-1 hover:ring-emerald-300 transition-all"
          >
            <Image
              src="/logo-divisi-infrastruktur.png?v=91d4d6bb"
              alt="Divisi Infrastruktur"
              width={28}
              height={28}
              className="object-contain"
            />
          </Link>
        )}

        {!isCollapsed && onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors shrink-0"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* ===== NAVIGATION ===== */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-0.5">
        {navigation.map((group) => {
          const visibleItems = group.items.filter((item: any) => {
            if (item.superAdminOnly && !isSuperAdmin) return false;
            if (item.roles && !item.roles.includes(role)) return false;
            return true;
          });
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="mb-5 last:mb-0">
              {!isCollapsed && (
                <div className="section-label px-2.5">
                  {group.title}
                </div>
              )}
              {isCollapsed && (
                <div className="h-px bg-border mx-2 mb-2" />
              )}

              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = mounted && pathname === item.href;
                  const isActiveSection =
                    mounted &&
                    !isActive &&
                    item.href !== '/' &&
                    pathname.startsWith(item.href + '/');

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        prefetch={false}
                        onClick={onNavigate}
                        title={isCollapsed ? item.title : undefined}
                        className={cn(
                          'group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-all duration-150',
                          'hover:bg-accent hover:text-accent-foreground',
                          isCollapsed && 'justify-center px-2',
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : isActiveSection
                              ? 'text-foreground'
                              : 'text-muted-foreground',
                        )}
                      >
                        {/* Active indicator bar */}
                        {isActive && (
                          <span className="absolute -left-2.5 top-1/2 -translate-y-1/2 h-5 w-1 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                        )}

                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0 transition-colors',
                            isActive ? 'text-emerald-600 dark:text-emerald-400' : '',
                          )}
                          strokeWidth={isActive ? 2.25 : 1.75}
                        />
                        {!isCollapsed && (
                          <span className="truncate">{item.title}</span>
                        )}

                        {/* Badge (kalau ada) */}
                        {!isCollapsed && item.badge && (
                          <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground font-mono">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* ===== FOOTER — Expand button (collapsed) OR User card ===== */}
      {isCollapsed ? (
        <div className="border-t p-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggle}
            className="w-full h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="border-t p-3 shrink-0">
          <div className="flex items-center gap-2.5 rounded-lg bg-muted/50 p-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-[11px] font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-foreground truncate">
                {userName || 'User'}
              </div>
              <div className="text-[10px] text-muted-foreground truncate">
                {roleLabel}
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}