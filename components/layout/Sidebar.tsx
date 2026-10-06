'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, FolderKanban } from 'lucide-react';
import { cn } from '@/lib/utils';
import { navigation, type UserRole } from '@/lib/config/navigation';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
  role?: UserRole;
  isSuperAdmin?: boolean;
}

export function Sidebar({
  isCollapsed = false,
  onToggle,
  onNavigate,
  role = 'member',
  isSuperAdmin = false,
}: SidebarProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r bg-background transition-all duration-300',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      <div
        className={cn(
          'flex h-16 items-center border-b px-4',
          isCollapsed ? 'justify-center' : 'justify-between'
        )}
      >
        {!isCollapsed ? (
          <Link href="/dashboard" prefetch={false} className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <FolderKanban className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold">ProManage</span>
          </Link>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <FolderKanban className="h-5 w-5" />
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-4">
        {navigation.map((group) => {
          // Filter items berdasarkan role
          const visibleItems = group.items.filter((item: any) => {
            if (item.superAdminOnly && !isSuperAdmin) return false;
            if (item.roles && !item.roles.includes(role)) return false;
            return true;
          });
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="mb-6">
              {!isCollapsed && (
                <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.title}
                </h3>
              )}
              <ul className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = mounted && pathname === item.href;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        prefetch={false}
                        onClick={onNavigate}
                        title={isCollapsed ? item.title : undefined}
                        className={cn(
                          'relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-150',
                          'hover:bg-accent hover:text-accent-foreground',
                          isActive
                            ? 'bg-accent text-accent-foreground before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-primary'
                            : 'text-muted-foreground',
                          isCollapsed && 'justify-center px-2'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!isCollapsed && <span className="truncate">{item.title}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {onToggle && (
        <div className="hidden border-t p-2 md:block">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className={cn('w-full justify-center', !isCollapsed && 'justify-end')}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <span className="mr-2 text-xs">Collapse</span>
                <ChevronLeft className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      )}
    </aside>
  );
}
