/**
 * Import tasks dari TSV (Google Sheets) ke Supabase
 */

import { createClient } from '@supabase/supabase-js';
import { parse } from 'csv-parse/sync';
import fs from 'node:fs';
import path from 'node:path';
import { config } from 'dotenv';

config({ path: '.env.local' });

// â”€â”€ CONFIG â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const TSV_PATH = path.join(process.cwd(), 'scripts', 'tasks-migration.tsv');
const PROJECT_ID = process.env.MIGRATION_PROJECT_ID;

if (!PROJECT_ID) {
  console.error('âŒ MIGRATION_PROJECT_ID tidak di-set di .env.local');
  process.exit(1);
}

const adminSupabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

// â”€â”€ HELPERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function toDate(v) {
  if (!v) return null;
  const s = String(v).trim();
  if (!s || s === '-') return null;

  const months = {
    jan: 1, feb: 2, mar: 3, apr: 4, may: 5, mei: 5, jun: 6,
    jul: 7, aug: 8, agu: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, des: 12,
  };

  // "27 Apr 2026"
  const m = s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (m) {
    const day = Number(m[1]);
    const mon = months[m[2].toLowerCase().slice(0, 3)];
    const yr = Number(m[3]);
    if (mon) return `${yr}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  // ISO
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return null;
}

function toNumber(v) {
  if (v === null || v === undefined) return 0;
  let s = String(v).trim();
  if (!s || s === '-') return 0;

  // Indonesian format handling:
  // "54450000,00"       â†’ 54450000
  // "337.482.700.000"   â†’ 337482700000
  // "1,5"               â†’ 1.5
  // "1.5"               â†’ 1.5
  // "1.234,56"          â†’ 1234.56
  
  if (s.includes(',')) {
    // Comma present â†’ treat as decimal separator
    // Remove dots (thousand), replace comma with dot
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (s.includes('.')) {
    // Only dots â€” check if thousand or decimal
    const parts = s.split('.');
    // If multiple dots OR last segment has 3 digits â†’ thousand separator
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3 && parts[0].length <= 3)) {
      s = s.replace(/\./g, '');
    }
    // else: keep as decimal (1.5)
  }

  // Clean any remaining non-numeric
  s = s.replace(/[^\d.-]/g, '');
  const n = Number(s);
  return isNaN(n) ? 0 : n;
}

function toBool(v) {
  return String(v || '').trim().toLowerCase() === 'yes';
}

function toText(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s || null;
}

// â”€â”€ PARSE TSV â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
console.log('ðŸ“– Reading:', TSV_PATH);
const content = fs.readFileSync(TSV_PATH, 'utf-8');
const rows = parse(content, {
  columns: true,
  skip_empty_lines: true,
  trim: true,
  delimiter: '\t',
  relax_column_count: true,
  quote: false,           // ← Handle quotes as literal characters
  escape: false,          // ← No escape sequences
});

console.log(`âœ… Parsed ${rows.length} rows`);
console.log('ðŸ“‹ Columns detected:', Object.keys(rows[0]).slice(0, 10).join(', '), '...');

// â”€â”€ TRANSFORM â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const tasks = rows
  .filter((r) => r.ID && String(r.ID).trim() && r.Name && String(r.Name).trim())
  .map((r) => {
    const priRaw = String(r.Priority || 'medium').toLowerCase().trim();
    const priority = ['urgent', 'high', 'medium', 'low', 'none'].includes(priRaw) ? priRaw : 'medium';

    const tags = r.Tags
      ? String(r.Tags).split(/[,;]+/).map((t) => t.trim()).filter(Boolean)
      : [];

    return {
      project_id: PROJECT_ID,
      task_code: String(r.ID).trim(),
      wbs: toText(r.WBS),
      outline_level: toNumber(r.OutlineLevel) || 1,
      name: String(r.Name).trim(),
      duration_days: toNumber(r.Duration),
      start_date: toDate(r.Start),
      finish_date: toDate(r.Finish),
      manual_start: toDate(r.ManualStart),
      manual_finish: toDate(r.ManualFinish),
      schedule_mode: String(r.ScheduleMode || 'Auto').toLowerCase() === 'manual' ? 'manual' : 'auto',
      constraint_type: String(r.Constraint || 'ASAP').toUpperCase().trim() || 'ASAP',
      constraint_date: toDate(r.ConstraintDate),
      progress_pct: toNumber(r.Progress),
      physical_progress_pct: toNumber(r.PhysicalProgress),
      is_summary: toBool(r.Summary),
      is_milestone: toBool(r.Milestone),
      is_critical: toBool(r.Critical),
      slack_days: toNumber(r.Slack),
      es_days: toNumber(r.ES),
      ef_days: toNumber(r.EF),
      ls_days: toNumber(r.LS),
      lf_days: toNumber(r.LF),
      priority,
      tags,
      assignee: toText(r.Assignee),
      notes: toText(r.Notes),
      wbs_description: toText(r.WBSDescription),
      cost: toNumber(r.Cost),
      actual_cost: toNumber(r.ActualCost),
      baseline_start: toDate(r.BaselineStart),
      baseline_finish: toDate(r.BaselineFinish),
      baseline_cost: toNumber(r.BaselineCost),
      deadline: toDate(r.Deadline),
      is_active: String(r.Active || 'Yes').toLowerCase() !== 'no',
    };
  });

console.log(`ðŸ“¦ Prepared ${tasks.length} tasks for import`);
console.log('');
console.log('ðŸ“‹ Sample task T1:');
console.log(JSON.stringify(tasks[0], null, 2));
console.log('');

// â”€â”€ UPSERT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const BATCH_SIZE = 50;
let inserted = 0;
let failed = 0;
let errorDetails = [];

for (let i = 0; i < tasks.length; i += BATCH_SIZE) {
  const batch = tasks.slice(i, i + BATCH_SIZE);
  console.log(`â³ Inserting batch ${Math.floor(i / BATCH_SIZE) + 1} (${batch.length} tasks)...`);

  const { data, error } = await adminSupabase
    .from('tasks')
    .upsert(batch, { onConflict: 'project_id,task_code' })
    .select('id, task_code');

  if (error) {
    console.error(`âŒ Batch error:`, error.message);
    console.error('   Details:', error.details);
    console.error('   Hint:', error.hint);
    failed += batch.length;
    errorDetails.push({ batch: i / BATCH_SIZE + 1, error: error.message });
  } else {
    inserted += data.length;
    console.log(`âœ… Inserted ${data.length}`);
  }
}

// â”€â”€ SUMMARY â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
console.log('');
console.log('ðŸ“Š SUMMARY:');
console.log(`   âœ… Inserted: ${inserted}`);
console.log(`   âŒ Failed: ${failed}`);
console.log(`   ðŸ“¦ Total: ${tasks.length}`);

if (errorDetails.length > 0) {
  console.log('');
  console.log('âš ï¸ Errors:');
  errorDetails.forEach((e) => console.log(`   Batch ${e.batch}: ${e.error}`));
}

const { count } = await adminSupabase
  .from('tasks')
  .select('*', { count: 'exact', head: true })
  .eq('project_id', PROJECT_ID);

console.log('');
console.log(`ðŸ” Total tasks in DB for project: ${count}`);