export const dynamic = 'force-dynamic';
export const revalidate = 0;

import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import {
  getDashboardMetrics,
  getProjectsDashboardStats,
  getProjectHealth,
  getTopTasks,
  getRecentActivity,
  getEvmTrend,
} from '@/app/actions/dashboard';
import { getVisibleProjects, getUserRole } from '@/lib/projects/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RoleBanner } from '@/components/dashboard/role-banner';
import { ProjectGrid } from '@/components/dashboard/project-grid';
import { HealthDonut } from '@/components/dashboard/HealthDonut';
import { AchievementBar } from '@/components/dashboard/AchievementBar';
import { CompactGantt } from '@/components/dashboard/CompactGantt';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { EvmTrendChart } from '@/components/dashboard/EvmTrendChart';
import {
  FolderKanban,
  CheckSquare,
  AlertTriangle,
  DollarSign,
  Plus,
} from 'lucide-react';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [metrics, projects, role] = await Promise.all([
    getDashboardMetrics(),
    getVisibleProjects(),
    getUserRole(),
  ]);

  const projectIds = projects.map((p) => p.id);

  const [stats, health, topTasks, activity, evmTrend] = await Promise.all([
    getProjectsDashboardStats(projectIds),
    getProjectHealth(projectIds),
    getTopTasks(projectIds, 8),
    getRecentActivity(projectIds, 6),
    getEvmTrend(projectIds, 6),
  ]);

  // Session 34: Aggregate 3-cost recap (RAB / RAP / Lap)
  const totalRab = Object.values(stats).reduce((s: number, p: any) => s + (p.total_rab || 0), 0);
  const totalRap = Object.values(stats).reduce((s: number, p: any) => s + (p.total_rap || 0), 0);
  const totalLap = Object.values(stats).reduce((s: number, p: any) => s + (p.total_lap || 0), 0);
  const varRapRab = totalRab > 0 ? ((totalRap - totalRab) / totalRab) * 100 : 0;
  const varLapRap = totalRap > 0 ? ((totalLap - totalRap) / totalRap) * 100 : 0;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

  const isAdmin = role === 'admin';
  const canCreateProject = role === 'owner' || role === 'member';

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* ============ HEADER ============ */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-500 mt-1">Selamat datang kembali, {user?.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <RoleBanner role={role} />
          {canCreateProject && (
            <Link href="/settings/projects/new">
              <Button className="gap-1">
                <Plus className="h-4 w-4" /> Proyek Baru
              </Button>
            </Link>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="card-accent card-accent-blue p-3 text-sm">
          <p className="font-medium text-foreground">Mode Read-only (Admin)</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Anda dapat melihat semua proyek, tetapi tidak dapat mengedit atau menghapus.
          </p>
        </div>
      )}

      {/* ============ METRIC CARDS ============ */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {role === 'member' ? 'Proyek Saya' : 'Total Proyek'}
            </CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalProjects}</div>
            <p className="text-xs text-muted-foreground">Proyek aktif</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Task</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalTasks}</div>
            <p className="text-xs text-muted-foreground">Task terdaftar</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Task Kritis</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.criticalTasks}</div>
            <p className="text-xs text-muted-foreground">Memerlukan perhatian</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Biaya</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.totalCost)}</div>
            <p className="text-xs text-muted-foreground">Rencana anggaran</p>
          </CardContent>
        </Card>
      </div>

      {/* ============ PREMIUM ROW 1: HEALTH / ACHIEVEMENT / EVM ============ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Kesehatan Proyek</CardTitle>
          </CardHeader>
          <CardContent>
            <HealthDonut
              onTrack={health.on_track}
              behind={health.behind}
              critical={health.critical}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Pencapaian Anggaran</CardTitle>
          </CardHeader>
          <CardContent>
            <AchievementBar rab={totalRab} rap={totalRap} lap={totalLap} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Tren EVM (SPI / CPI)</CardTitle>
          </CardHeader>
          <CardContent>
            <EvmTrendChart data={evmTrend} />
          </CardContent>
        </Card>
      </div>

      {/* ============ PREMIUM ROW 2: GANTT / ACTIVITY ============ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Timeline Proyek (8 Task Teratas)</CardTitle>
          </CardHeader>
          <CardContent>
            <CompactGantt tasks={topTasks} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Aktivitas Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityFeed items={activity} />
          </CardContent>
        </Card>
      </div>

      {/* ============ 3-COST RECAP ============ */}
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
        <div className="card-accent card-accent-blue p-4">
          <div className="metric-label">Total RAB (Rencana PUPR)</div>
          <div className="metric-lg text-2xl mt-1 text-blue-700">
            Rp {(totalRab || 0).toLocaleString('id-ID', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Harga katalog PUPR (base_price)</div>
        </div>
        <div className="card-accent card-accent-amber p-4">
          <div className="metric-label">Total RAP (Rencana Pelaksanaan)</div>
          <div className="metric-lg text-2xl mt-1 text-amber-700">
            Rp {(totalRap || 0).toLocaleString('id-ID', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Harga supplier (actual_price)</div>
          <div className="text-[11px] mt-1 font-medium text-muted-foreground">
            {(varRapRab || 0) >= 0 ? '+' : ''}{(varRapRab || 0).toFixed(2)}% vs RAB
          </div>
        </div>
        <div className="card-accent card-accent-emerald p-4">
          <div className="metric-label">Total Cost Lap (Realisasi)</div>
          <div className="metric-lg text-2xl mt-1 text-emerald-700">
            Rp {(totalLap || 0).toLocaleString('id-ID', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Pembelian riil lapangan</div>
          {(totalLap || 0) > 0 && (
            <div className="text-[11px] mt-1 font-medium text-muted-foreground">
              {(varLapRap || 0) >= 0 ? '+' : ''}{(varLapRap || 0).toFixed(2)}% vs RAP
            </div>
          )}
        </div>
      </div>

      {/* ============ PROJECT GRID ============ */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {role === 'member' ? 'Proyek Saya' : 'Semua Proyek'}
          </h2>
          <span className="text-sm text-muted-foreground">{projects.length} proyek</span>
        </div>
        <ProjectGrid
          projects={projects}
          viewerRole={role}
          currentUserId={user?.id ?? ''}
          stats={stats}
        />
      </div>
    </div>
  );
}