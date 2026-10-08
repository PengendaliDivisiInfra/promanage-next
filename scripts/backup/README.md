# ProManage Backup & Restore Guide

**Last updated: 2026-10-08 (Session 40I)**

---

## Kenapa Backup Penting

ProManage production menyimpan data kritikal yang TIDAK bisa direcreate:
- 4 proyek konstruksi SDA + task + AHSP assignment
- 508 AHSP + 111 HSD + master data (global)
- evm_snapshots (bulan historis, immutable per ANSI 748)
- variance_narratives (audit trail Format 4)
- baseline_change_log (audit trail Format 3)
- Multi-tenant: profiles + organizations + project_members

Supabase Free Tier TIDAK punya auto-backup harian. Backup strategy harus di-setup manual.

---

## Arsitektur Backup

    PRODUCTION (Supabase, ap-southeast-1)
           |
           | pg_dump (weekly + on-demand)
           |
    +------+------+
    |             |
    v             v
  GitHub        Local Windows
  Actions       Manual trigger
  (Artifact     (backups/*.sql.gz)
   90 hari)

Retention policy:

| Storage | Retention | Frequency |
|---------|-----------|-----------|
| Local (laptop) | 30 hari | Manual / harian |
| GitHub Actions Artifact | 90 hari | Weekly (Minggu 02:00 UTC) |
| Monthly archive | 12 bulan | Manual (copy ke external) |

---

## Quick Start (Local Backup)

### 1. Install PostgreSQL Client (pg_dump)

Windows via Chocolatey:

    choco install postgresql16 --params '/Password:postgres'

Windows manual:
1. Download installer: https://www.postgresql.org/download/windows/
2. Install minimal Command Line Tools saja
3. Tambah C:\Program Files\PostgreSQL\16\bin ke PATH

Verify:

    pg_dump --version
    # postgresql pg_dump (PostgreSQL) 16.x

### 2. Setup Connection String

Copy template:

    Copy-Item .env.backup.template .env.backup

Isi SUPABASE_DB_URL dengan connection string dari Supabase Dashboard:
- Buka: https://supabase.com/dashboard/project/zhcfpwkwbwarlzgqcsua/settings/database
- Section: Connection String -> URI
- Mode: Session (port 5432, BUKAN 6543)
- Format: postgresql://postgres.zhcfpwkwbwarlzgqcsua:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres

JANGAN commit .env.backup ke Git (sudah di-gitignore).

### 3. Jalankan Backup

    cd D:\promanage-next
    .\scripts\backup\backup-manual.ps1

Output:

    [INFO] Loading .env.backup...
    [INFO] Running pg_dump...
    [OK] Backup saved: backups/production_2026-10-08_230000.sql.gz (12.4 MB)
    [INFO] Total: 5 backups lokal

---

## Restore

RESTORE bersifat DESTRUCTIVE (overwrite semua data di target).

    .\scripts\backup\restore-manual.ps1 -BackupFile .\backups\production_2026-10-08_230000.sql.gz

Untuk restore ke local Postgres (testing):

    .\scripts\backup\restore-manual.ps1 -BackupFile .\backups\latest.sql.gz -TargetUrl "postgresql://postgres:postgres@localhost:5432/promanage_test"

---

## GitHub Actions Automated Backup

Setup (one-time):
1. Buka: https://github.com/PengendaliDivisiInfra/promanage-next/settings/secrets/actions
2. New repository secret
3. Name: SUPABASE_DB_URL
4. Value: connection string sama dengan .env.backup
5. Save

Workflow jalan otomatis setiap Minggu 02:00 UTC (09:00 WIB).

Trigger manual:
1. Buka: https://github.com/PengendaliDivisiInfra/promanage-next/actions
2. Pilih Weekly Backup -> Run workflow

Download backup: klik run terbaru -> tab Artifacts.

---

## Recovery Procedure

### Skenario 1: Data corrupt / human error

1. STOP semua write operation (kasih tahu tim)
2. Download backup terbaru dari GitHub Actions Artifact
3. Jalankan restore
4. Verify 3-5 row dari tasks + evm_snapshots
5. Beritahu tim bahwa data sudah dipulihkan

### Skenario 2: Supabase project hilang

1. Buat Supabase project baru (region Singapore)
2. Update NEXT_PUBLIC_SUPABASE_URL di .env.local + Cloudflare env
3. Restore backup ke project baru dengan -TargetUrl
4. Deploy ulang Cloudflare Workers
5. Verify login + data muncul

---

## Cost

| Component | Cost |
|-----------|------|
| GitHub Actions | Rp 0 (2000 min/month free) |
| GitHub Artifact storage | Rp 0 (10 GB free) |
| Local storage (~12 MB x 30) | ~360 MB |
| TOTAL | Rp 0/bulan |

---

## Verify Checklist (Bulanan)

- [ ] Backup file ada dan size > 1 MB
- [ ] GitHub Actions weekly run sukses 4x terakhir
- [ ] Test decompress: 7z t backups/latest.sql.gz
- [ ] Test restore ke local Postgres
- [ ] Verify 3-5 row match dengan production

---

## Kontak

- Super Admin: engineringf@gmail.com
- Repo: https://github.com/PengendaliDivisiInfra/promanage-next
- Supabase Dashboard: https://supabase.com/dashboard/project/zhcfpwkwbwarlzgqcsua

