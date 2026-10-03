'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FolderKanban, Lock, ArrowRight } from 'lucide-react';
import type { VisibleProject } from '@/lib/projects/queries';

export function ProjectGrid({
  projects, viewerRole, currentUserId,
}: {
  projects: VisibleProject[];
  viewerRole: 'owner' | 'admin' | 'member';
  currentUserId: string;
}) {
  if (projects.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <FolderKanban className="h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">Belum Ada Proyek</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {viewerRole === 'member'
              ? 'Buat proyek pertama Anda untuk memulai.'
              : 'Belum ada user yang membuat proyek.'}
          </p>
          {viewerRole === 'member' && (
            <Link href="/settings/projects/new" className="mt-4">
              <Button>Buat Proyek Pertama</Button>
            </Link>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {projects.map((p) => {
        const isOwner = p.created_by === currentUserId;
        const showReadOnly = viewerRole === 'admin' && !isOwner;
        return (
          <Card key={p.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base truncate">{p.name}</CardTitle>
                  {p.code && <p className="text-xs text-muted-foreground mt-1">{p.code}</p>}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  {isOwner && viewerRole === 'member' && (
                    <Badge variant="secondary" className="text-xs">Milik saya</Badge>
                  )}
                  {showReadOnly && (
                    <Badge variant="outline" className="text-xs gap-1">
                      <Lock className="h-3 w-3" /> Read-only
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground line-clamp-2 min-h-[2rem]">
                {p.description || 'Tidak ada deskripsi'}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <Badge variant={p.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                  {p.status || 'active'}
                </Badge>
                <Link href={`/settings/projects/${p.id}`}>
                  <Button variant="ghost" size="sm" className="gap-1">
                    Buka <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
