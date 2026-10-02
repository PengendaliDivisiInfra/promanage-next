
### 16:00 (2026-10-02) — Fase 2.6 COMPLETE ✅

**Milestone:** Import/Export CSV/Excel/TSV fully working!

**What was built:**
- components/tasks/ExportMenu.tsx — Export CSV, XLSX, TSV
- components/tasks/ImportDialog.tsx — Upload + preview + validasi
- app/actions/tasks-import.ts — Server action bulk upsert (batch 100)
- lib/tasks-io.ts — Column mapping & validasi tipe data

**Key issues resolved:**
- ⚠️ PowerShell `-replace` merusak newline & emoji → ganti ke `[System.IO.File]::WriteAllText` dengan UTF8Encoding
- ⚠️ Import perlu handle `onConflict` di Supabase → gunakan `upsert` dengan `onConflict: 'project_id,task_code'`
- ⚠️ File tasks-import.ts corrupt karena `\n` literal → timpa dengan here-string yang benar

**Verifikasi E2E:**
- ✅ Export 51 tasks ke CSV
- ✅ Import kembali CSV tersebut (51 rows)
- ✅ Preview data muncul di dialog sebelum import
- ✅ Toast notification sukses/gagal
- ✅ Build sukses (Compiled successfully)

**Next:** Fase 3 — CPM Scheduler