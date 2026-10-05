'use client';

import { Calendar as CalendarIcon, ZoomIn, ZoomOut, Maximize2, Eye, EyeOff, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ZoomLevel } from '@/lib/gantt/types';
import { ZOOM_CONFIG } from '@/lib/gantt/types';

type Props = {
  zoom: ZoomLevel;
  onZoomChange: (z: ZoomLevel) => void;
  onScrollToday: () => void;
  onFitScreen: () => void;
  showCritical: boolean;
  onToggleCritical: () => void;
  showBaseline: boolean;
  onToggleBaseline: () => void;
  showResources: boolean;
  onToggleResources: () => void;
  hasBaseline: boolean;
};

export function GanttToolbar({
  zoom, onZoomChange, onScrollToday, onFitScreen,
  showCritical, onToggleCritical,
  showBaseline, onToggleBaseline,
  showResources, onToggleResources,
  hasBaseline,
}: Props) {
  const levels: ZoomLevel[] = ['day', 'week', 'month', 'quarter'];

  return (
    <div className="flex items-center justify-between flex-wrap gap-2 px-3 py-2 bg-white border rounded-lg">
      {/* LEFT: Zoom */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500 font-medium">Zoom</span>
        <div className="inline-flex rounded-md border overflow-hidden">
          {levels.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => onZoomChange(level)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium transition-colors border-r last:border-r-0',
                zoom === level
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50',
              )}
            >
              {ZOOM_CONFIG[level].label}
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT: Actions */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <Button variant="outline" size="sm" onClick={onScrollToday} title="Scroll ke hari ini">
          <CalendarIcon className="h-3.5 w-3.5 mr-1" />
          Hari Ini
        </Button>

        <Button variant="outline" size="sm" onClick={onFitScreen} title="Fit ke layar">
          <Maximize2 className="h-3.5 w-3.5 mr-1" />
          Fit
        </Button>

        <div className="border-l mx-1 h-6" />

        <Button
          variant={showCritical ? 'default' : 'outline'}
          size="sm"
          onClick={onToggleCritical}
          title="Toggle jalur kritis"
        >
          {showCritical ? <Eye className="h-3.5 w-3.5 mr-1" /> : <EyeOff className="h-3.5 w-3.5 mr-1" />}
          Kritis
        </Button>

        <Button
          variant={showBaseline ? 'default' : 'outline'}
          size="sm"
          onClick={onToggleBaseline}
          disabled={!hasBaseline}
          title={hasBaseline ? 'Toggle baseline' : 'Baseline belum tersedia'}
        >
          {showBaseline ? <Eye className="h-3.5 w-3.5 mr-1" /> : <EyeOff className="h-3.5 w-3.5 mr-1" />}
          Baseline
        </Button>

        <Button
          variant={showResources ? 'default' : 'outline'}
          size="sm"
          onClick={onToggleResources}
          title="Toggle resources"
        >
          {showResources ? <Eye className="h-3.5 w-3.5 mr-1" /> : <EyeOff className="h-3.5 w-3.5 mr-1" />}
          Resource
        </Button>
      </div>
    </div>
  );
}