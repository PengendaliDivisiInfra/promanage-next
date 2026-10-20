# 🚀 Handoff: Migrasi Database Supabase ke Proyek Baru (Darurat)

## 📅 Tanggal: 2026-10-20 09:00 WIB

## 🟢 Status Saat Ini (RESOLVED / DONE):
- **Proyek Lama (Singapura):** DNS Mati Total (NXDOMAIN) akibat insiden Supabase. (Abaikan, jangan dipakai lagi).
- **Proyek Baru (Tokyo):** `rqthayjldcajucennjyt` (Berjalan Normal).
- **Data Public:** Berhasil direstore (Tabel projects, tasks, profiles, master AHSP, master HSD, dll. sudah terisi).
- **Autentikasi:** User engineeringf@gmail.com sudah disinkronkan dengan ID baru di proyek Tokyo.
- **Aplikasi:** ProManage sudah live dan bisa diakses di https://promanage-next.engineringf.workers.dev.

## 🛠️ Perbaikan Pasca-Migrasi (Session 41):
Aplikasi sempat mengalami *downtime* (Error 503, 500, 1102) akibat *mismatch* environment. Berikut adalah hal yang **sudah dibereskan**:
1. **Koneksi Database Cloudflare:** Mengubah string koneksi dari Port `5432` (Direct) menjadi Port `6543` (Transaction Pooler) di *Environment Variables* GitHub Actions dan Cloudflare.
2. **Konfigurasi Next.js Edge:** Memperbaiki `next.config.ts` (menambahkan `serverExternalPackages` untuk `xlsx`/`jspdf`, dan membersihkan file `calculator/page.tsx` yang kosong).
3. **Caching:** Mengaktifkan ISR (`revalidate`) pada halaman IPMR, Dashboard, dan EVM agar Worker Cloudflare tidak terkena *CPU Limit* (Error 1102).
4. **GitHub Secrets:** Memastikan `NEXT_PUBLIC_SUPABASE_URL` di GitHub Actions sudah mengarah ke URL proyek Tokyo.

## ⚠️ Sisa Pekerjaan (To-Do List untuk Developer Selanjutnya):
1. **Sinkronisasi Auth User Lain:** User selain `engineeringf@gmail.com` belum dipindahkan (karena tabel `auth.users` di Supabase tidak bisa di-copy langsung via SQL). Jika ada karyawan lain yang mau login, mereka harus di-*invite* ulang atau dibuatkan akun baru di proyek Tokyo.
2. **Audit Skema Database:** Saat proses restore `backup.sql`, ada kemungkinan beberapa kolom baru (seperti `is_super_admin`, `harsat_override`, `early_start`) atau kebijakan RLS (Row Level Security) gagal diterapkan. **Wajib dicek menggunakan Supabase SQL Editor**:
   ```sql
   -- Cek apakah kolom harsat_override ada di ahsp_components
   SELECT column_name FROM information_schema.columns 
   WHERE table_name = 'ahsp_components' AND column_name = 'harsat_override';