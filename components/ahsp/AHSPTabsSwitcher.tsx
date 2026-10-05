'use client';

import { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { AHSPCard } from './AHSPCard';
import { AHSPFormDialog } from './AHSPFormDialog';
import { Layers, Briefcase } from 'lucide-react';

interface ProjectOpt {
  id: string;
  code: string;
  name: string;
}

interface Props {
  masterList: any[];
  workingList: any[];
  hsdList: any[];
  projects: ProjectOpt[];
  defaultProjectId?: string | null;
}

export function AHSPTabsSwitcher({
  masterList,
  workingList,
  hsdList,
  projects,
  defaultProjectId,
}: Props) {
  // Kalau ada project aktif di cookie, default ke tab Working + filter project
  const initialTab: 'master' | 'working' = defaultProjectId ? 'working' : 'master';
  const [tab, setTab] = useState<'master' | 'working'>(initialTab);
  const [projectFilter, setProjectFilter] = useState<string>(defaultProjectId || '');

  const filteredWorking = useMemo(() => {
    if (!projectFilter) return workingList;
    return workingList.filter((w) => w.project_id === projectFilter);
  }, [workingList, projectFilter]);

  const displayList = tab === 'master' ? masterList : filteredWorking;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 border-b">
        <button
          type="button"
          onClick={() => setTab('master')}
          className={'px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ' + (tab === 'master' ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700')}
        >
          <Layers className="h-4 w-4" />
          Master SE 47/2026
          <Badge variant="secondary">{masterList.length}</Badge>
        </button>
        <button
          type="button"
          onClick={() => setTab('working')}
          className={'px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ' + (tab === 'working' ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700')}
        >
          <Briefcase className="h-4 w-4" />
          Working Copy
          <Badge variant="secondary">{workingList.length}</Badge>
        </button>
      </div>

      {tab === 'working' && projects.length > 0 && (
        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-md border">
          <label className="text-xs font-medium">Filter Proyek:</label>
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="text-sm border rounded px-2 py-1 bg-white"
          >
            <option value="">Semua Proyek ({workingList.length})</option>
            {projects.map((p) => {
              const count = workingList.filter((w) => w.project_id === p.id).length;
              return (
                <option key={p.id} value={p.id}>
                  {p.code ? '[' + p.code + '] ' : ''}{p.name} ({count})
                </option>
              );
            })}
          </select>

          {defaultProjectId && projectFilter === defaultProjectId && (
            <Badge variant="secondary" className="text-[10px]">
              Auto dari Project Switcher
            </Badge>
          )}
        </div>
      )}

      <div className="space-y-2">
        {displayList.length === 0 ? (
          <div className="border-2 border-dashed rounded-lg p-8 text-center text-sm text-gray-500">
            {tab === 'master'
              ? 'Belum ada AHSP master. Import dulu via tombol Import AHSP.'
              : 'Belum ada Working Copy. Buat baru via tombol Buat AHSP Baru.'}
          </div>
        ) : (
          displayList.map((a: any) => (
            <AHSPCard key={a.id} ahsp={a} hsdList={hsdList} />
          ))
        )}
      </div>
    </div>
  );
}