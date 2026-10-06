'use client';

import { useState, useMemo, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { AHSPCard } from './AHSPCard';
import { AHSPFormDialog } from './AHSPFormDialog';
import { Layers, Briefcase, FolderKanban, X } from 'lucide-react';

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
  isAdmin?: boolean;
}

export function AHSPTabsSwitcher({
  masterList,
  workingList,
  hsdList,
  projects,
  defaultProjectId,
  isAdmin = false,
}: Props) {
  const initialTab: 'master' | 'working' = (!isAdmin || defaultProjectId) ? 'working' : 'master';
  const [tab, setTab] = useState<'master' | 'working'>(initialTab);
  const [projectFilter, setProjectFilter] = useState<string>(defaultProjectId || '');
  const [showAllProjects, setShowAllProjects] = useState(false);

  // Sync projectFilter ketika topbar Project Switcher berubah
  useEffect(() => {
    setProjectFilter(defaultProjectId || '');
    setShowAllProjects(false);
  }, [defaultProjectId]);

  const currentProject = useMemo(
    () => projects.find((p) => p.id === defaultProjectId) || null,
    [projects, defaultProjectId]
  );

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
          className={'px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ' + (tab === 'master' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground')}
        >
          <Layers className="h-4 w-4" />
          Master SE 47/2026
          <Badge variant="secondary">{masterList.length}</Badge>
        </button>
        <button
          type="button"
          onClick={() => setTab('working')}
          className={'px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ' + (tab === 'working' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground')}
        >
          <Briefcase className="h-4 w-4" />
          Working Copy
          <Badge variant="secondary">{workingList.length}</Badge>
        </button>
      </div>

      {tab === 'working' && projects.length > 0 && (
        <div className="flex items-center gap-3 bg-muted/40 p-3 rounded-md border">
          <FolderKanban className="h-4 w-4 text-muted-foreground shrink-0" />

          {!showAllProjects ? (
            <>
              <span className="text-xs text-muted-foreground">Working Copy Proyek:</span>
              <Badge className="text-xs gap-1.5 bg-primary/10 text-primary border-0 hover:bg-primary/15">
                {currentProject?.code ? '[' + currentProject.code + '] ' : ''}
                {currentProject?.name || 'Semua Proyek'}
                <span className="text-[10px] opacity-70 tabular-nums">
                  ({filteredWorking.length})
                </span>
              </Badge>
              <span className="text-[10px] text-muted-foreground italic">
                auto dari Project Switcher
              </span>
              <button
                type="button"
                onClick={() => setShowAllProjects(true)}
                className="ml-auto text-[10px] text-primary hover:underline"
              >
                Lihat semua proyek
              </button>
            </>
          ) : (
            <>
              <span className="text-xs text-muted-foreground">Filter Proyek:</span>
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="text-sm border rounded px-2 py-1 bg-background"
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
              <button
                type="button"
                onClick={() => {
                  setShowAllProjects(false);
                  setProjectFilter(defaultProjectId || '');
                }}
                className="ml-auto text-[10px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
              >
                <X className="h-3 w-3" />
                Tutup
              </button>
            </>
          )}
        </div>
      )}

      <div className="space-y-2">
        {displayList.length === 0 ? (
          <div className="border-2 border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground">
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
