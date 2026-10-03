'use client';

import { useTransition } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { revokeInvite } from '@/lib/invites/actions';
import { toast } from 'sonner';
import type { ProjectInvite } from '@/lib/invites/queries';
import { isInviteExpired } from '@/lib/invites/token';

function inviteStatus(inv: ProjectInvite): { label: string; color: string } {
  if (inv.revoked_at) return { label: 'Revoked', color: 'bg-red-100 text-red-900' };
  if (inv.used_at) return { label: 'Used', color: 'bg-gray-100 text-gray-900' };
  if (isInviteExpired(inv.expires_at)) return { label: 'Expired', color: 'bg-orange-100 text-orange-900' };
  return { label: 'Active', color: 'bg-green-100 text-green-900' };
}

export function InviteList({ projectId, invites }: { projectId: string; invites: ProjectInvite[] }) {
  const [isPending, startTransition] = useTransition();

  function handleRevoke(id: string) {
    startTransition(async () => {
      const res = await revokeInvite(id, projectId);
      if (!res.ok) toast.error(res.error);
      else toast.success('Invite dicabut');
    });
  }

  if (invites.length === 0) return null;

  return (
    <Card>
      <CardContent className="p-4">
        <h2 className="mb-4 text-sm font-semibold">Riwayat Undangan ({invites.length})</h2>
        <div className="space-y-2">
          {invites.map((inv) => {
            const st = inviteStatus(inv);
            const isActive = !inv.used_at && !inv.revoked_at && !isInviteExpired(inv.expires_at);
            return (
              <div key={inv.id} className="flex items-center justify-between rounded border p-3">
                <div>
                  <p className="text-xs font-mono text-muted-foreground">{inv.token.slice(0, 16)}...</p>
                  <p className="text-sm">{inv.email || '(any email)'} - {inv.role}</p>
                  <p className="text-xs text-muted-foreground">
                    Kadaluarsa: {new Date(inv.expires_at).toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={st.color}>{st.label}</Badge>
                  {isActive && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRevoke(inv.id)}
                      disabled={isPending}
                    >
                      Cabut
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
