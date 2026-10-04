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
}

export function AHSPTabsSwitcher({ masterList, workingList, hsdList, projects }: Props) {
  const [tab, setTab] = useState<'master' | 'working'>('master');
  const [projectFilter, setProjectFilter] = useState<string>('');

  const filteredWorking = useMemo(() => {
    if (!projectFilter) return workingList;
    return workingList.filter(w => w.project_id === projectFilter);
  }, [workingList, projectFilter]);

  const displayList = tab === 'master' ? masterList : filteredWorking;

  return (
    <div className="space-y-4">
      {/* Tabs */}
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

      {/* Project filter (khusus tab Working) */}
      {tab === 'working' && projects.length > 0 && (
        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-md border">
          <label className="text-xs font-medium">Filter Proyek:</label>
          <select
            value={projectFilter}
            onChange={e => setProjectFilter(e.target.value)}
            className="flex h-8 rounded-md border border-input bg-white px-2 text-xs min-w-[280px]"
          >
            <option value="">Ã¢â‚¬â€ Semua Proyek ({workingList.length}) Ã¢â‚¬â€</option>
            {projects.map(p => {
              const count = workingList.filter(w => w.project_id === p.id).length;
              return (
                <option key={p.id} value={p.id}>
                  [{p.code}] {p.name} Ã¢â‚¬â€ {count} AHSP
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* Info banner */}
      {tab === 'master' && (
        <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
          <strong>Master SE 47/2026</strong> Ã¢â‚¬â€ AHSP referensi nasional. Untuk modifikasi per-proyek, klik <em>Duplikat ke Proyek</em>.
        </div>
      )}
      {tab === 'working' && (
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
          <div className="flex-1">
            <strong>Working Copy</strong> — editan di sini tidak mengubah master. Aman untuk eksperimen & override.
          </div>
          <AHSPFormDialog
            mode="working"
            projects={projects}
            defaultProjectId={projectFilter}
          />
          <strong>Working Copy</strong> Ã¢â‚¬â€ editan di sini tidak mengubah master. Aman untuk eksperimen & override.
        </div>
      )}

      {/* List */}
      {displayList.length === 0 ? (
        <div className="text-center py-12 border border-dashed rounded-md text-gray-500 text-sm">
          {tab === 'master'
            ? 'Belum ada master AHSP. Import dari CSV dulu.'
            : 'Belum ada working copy. Duplikat master atau buat AHSP baru di atas.'}
        </div>
      ) : (
        <div className="space-y-3">
          {displayList.map((ahsp: any) => (
            <AHSPCard
              key={ahsp.id}
              ahsp={ahsp}
              hsdList={hsdList}
              projects={projects}
              mode={tab}
            />
          ))}
        </div>
      )}
    </div>
  );
}