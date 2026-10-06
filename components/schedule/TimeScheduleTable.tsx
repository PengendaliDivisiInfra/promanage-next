'use client';

import type { ScheduleData, ScheduleRow, WeekInfo } from '@/lib/scurve/build-schedule';

interface Props {
  data: ScheduleData;
  zoom: 'week' | 'biweek' | 'month';
}

const WEEK_WIDTH: Record<'week' | 'biweek' | 'month', number> = {
  week: 28,
  biweek: 48,
  month: 64,
};

// -- Format angka persen dengan 2 desimal --
function fmtPct(v: number): string {
  if (v === 0) return '';
  if (v < 0.01) return '';
  return v.toFixed(2);
}

// -- Render bar cell dengan opacity proporsional --
function renderBarCell(value: number) {
  if (value <= 0) {
    return <div className="h-full w-full" />;
  }
  // cap opacity max 0.85, min 0.15
  var opacity = Math.min(0.85, Math.max(0.15, value / 25));
  return (
    <div
      className="h-full w-full flex items-center justify-center text-[9px] font-medium text-emerald-900"
      style={{
        backgroundColor: `rgba(16, 185, 129, ${opacity})`,
      }}
    >
      {fmtPct(value)}
    </div>
  );
}

// -- Group weeks kalau zoom biweek / month --
function groupWeeks(weeks: WeekInfo[], zoom: 'week' | 'biweek' | 'month'): WeekInfo[][] {
  if (zoom === 'week') return weeks.map((w) => [w]);

  var groups: WeekInfo[][] = [];
  if (zoom === 'biweek') {
    for (var i = 0; i < weeks.length; i += 2) {
      groups.push(weeks.slice(i, i + 2));
    }
  } else {
    // group by month
    var cur: WeekInfo[] = [];
    var curMonth = '';
    weeks.forEach(function (w) {
      if (w.monthLabel !== curMonth && cur.length > 0) {
        groups.push(cur);
        cur = [];
      }
      curMonth = w.monthLabel;
      cur.push(w);
    });
    if (cur.length > 0) groups.push(cur);
  }
  return groups;
}


// -- Helper: render 1 cumulative row (aggregated per zoom group) --
function renderCumulativeRow(
  label: string,
  values: number[],
  weekGroups: any[][],
  cellW: number,
  toneClass: string,
  isCumulative: boolean
) {
  return (
    <div className={'flex border-t border-border/60 text-[10px] ' + toneClass}>
      <div className="flex-shrink-0 border-r border-border px-2 py-1.5 flex items-center font-medium" style={{ width: 380 }}>
        {label}
      </div>
      {weekGroups.map(function (grp, i) {
        var value = isCumulative
          ? (grp[grp.length - 1] && values[grp[grp.length - 1].index] != null ? values[grp[grp.length - 1].index] : 0)
          : grp.reduce(function (sum, w) { return sum + (values[w.index] || 0); }, 0);
        return (
          <div
            key={label + '-' + i}
            className="flex-shrink-0 border-r border-border/40 h-6 flex items-center justify-center tabular-nums text-[9px]"
            style={{ width: cellW }}
          >
            {value > 0 ? value.toFixed(2) : ''}
          </div>
        );
      })}
    </div>
  );
}
export function TimeScheduleTable({ data, zoom }: Props) {
  var cellW = WEEK_WIDTH[zoom];
  var weekGroups = groupWeeks(data.weeks, zoom);

  // Total column width
  var totalTimelineW = weekGroups.length * cellW;

  if (data.rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        Belum ada task dengan tanggal. Tambahkan start &amp; finish date di Task Sheet.
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <div style={{ minWidth: 380 + totalTimelineW }}>
          {/* Header tier 1: Bulan */}
          <div className="flex border-b border-border bg-muted/30 sticky top-0 z-20">
            {/* Left spacer */}
            <div
              className="flex-shrink-0 border-r border-border"
              style={{ width: 380 }}
            >
              <div className="grid grid-cols-4 h-7 text-[10px] font-semibold uppercase text-muted-foreground">
                <div className="px-2 flex items-center border-r border-border">No</div>
                <div className="px-2 flex items-center border-r border-border">Uraian Pekerjaan</div>
                <div className="px-2 flex items-center border-r border-border justify-end">Vol / Sat</div>
                <div className="px-2 flex items-center justify-end">Bobo (%)</div>
              </div>
            </div>
            {/* Timeline months */}
            {data.monthGroups.map(function (mg, i) {
              return (
                <div
                  key={`mg-${i}`}
                  className="flex-shrink-0 h-7 flex items-center justify-center border-r border-border text-[10px] font-semibold uppercase tracking-wide text-foreground/70"
                  style={{ width: mg.span * cellW }}
                >
                  {mg.label}
                </div>
              );
            })}
          </div>

          {/* Header tier 2: Minggu */}
          <div className="flex border-b border-border bg-muted/20 sticky top-[28px] z-20">
            <div className="flex-shrink-0 border-r border-border" style={{ width: 380 }}>
              <div className="grid grid-cols-4 h-6" />
            </div>
            {weekGroups.map(function (grp, i) {
              return (
                <div
                  key={`wg-${i}`}
                  className="flex-shrink-0 h-6 flex flex-col items-center justify-center border-r border-border text-[9px] leading-tight text-muted-foreground"
                  style={{ width: grp.length * cellW }}
                >
                  <span className="tabular-nums">{grp[0].label.split(' - ')[0]}</span>
                  {grp.length > 1 && (
                    <span className="text-[8px] text-muted-foreground/70">
                      minggu {grp[0].index + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Rows */}
          {data.rows.map(function (row, rowIdx) {
            var isSum = row.isSummary;
            var indent = (row.outlineLevel - 1) * 12;

            // Merge weeklyPct per group
            var groupedPct = weekGroups.map(function (grp) {
              var sum = 0;
              grp.forEach(function (w) { sum += row.weeklyPct[w.index] || 0; });
              return sum;
            });

            return (
              <div
                key={row.task.id}
                className={
                  'flex border-b border-border/60 transition-colors ' +
                  (isSum ? 'bg-muted/30 font-semibold' : 'hover:bg-muted/20')
                }
              >
                {/* Left cells */}
                <div className="flex-shrink-0 border-r border-border grid grid-cols-4 text-[10px]" style={{ width: 380 }}>
                  <div className="px-2 py-1.5 border-r border-border/60 tabular-nums text-muted-foreground">
                    {rowIdx + 1}
                  </div>
                  <div
                    className="px-2 py-1.5 border-r border-border/60 truncate"
                    style={{ paddingLeft: 8 + indent }}
                    title={row.task.name}
                  >
                    {row.task.name}
                  </div>
                  <div className="px-2 py-1.5 border-r border-border/60 text-right tabular-nums text-muted-foreground">
                    {row.task.volume ? String(row.task.volume) : '-'}
                    {row.task.unit ? ' ' + row.task.unit : ''}
                  </div>
                  <div className="px-2 py-1.5 text-right tabular-nums">
                    {isSum ? '-' : row.bobo.toFixed(3)}
                  </div>
                </div>

                {/* Timeline cells */}
                {groupedPct.map(function (v, i) {
                  return (
                    <div
                      key={`c-${rowIdx}-${i}`}
                      className="flex-shrink-0 border-r border-border/40 h-7"
                      style={{ width: cellW }}
                    >
                      {renderBarCell(v)}
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* Footer: 4 baris cumulative (Rencana, Rencana Kum, Realisasi, Realisasi Kum) */}
          {renderCumulativeRow('Rencana (%)', data.planWeekly, weekGroups, cellW, 'bg-blue-500/10 text-blue-800', false)}
          {renderCumulativeRow('Rencana Kumulatif', data.planCumulative, weekGroups, cellW, 'bg-blue-500/20 text-blue-900 font-semibold', true)}
          {renderCumulativeRow('Realisasi (%)', data.actualWeekly, weekGroups, cellW, 'bg-emerald-500/10 text-emerald-800', false)}
          {renderCumulativeRow('Realisasi Kumulatif', data.actualCumulative, weekGroups, cellW, 'bg-emerald-500/20 text-emerald-900 font-semibold', true)}
        </div>
      </div>
    </div>
  );
}