# ?? Handoff: Migrasi Database Supabase ke Proyek Baru (Darurat)

## ?? Tanggal: 2026-10-19 11:30

## ?? Status Saat Ini:
- **Proyek Lama (Singapura):** DNS Mati Total (NXDOMAIN) akibat insiden Supabase.
- **Proyek Baru (Tokyo):** 
qthayjldcajucennjyt (Berjalan Normal).
- **Data Public:** Berhasil direstore dari ackup.sql (Tabel projects, 	asks, profiles, dll. sudah terisi).
- **Autentikasi:** User engineeringf@gmail.com sudah disinkronkan dengan ID baru di proyek Tokyo.
- **Aplikasi:** ProManage sudah live dan bisa diakses di https://promanage-next.engineringf.workers.dev.

## ?? Kekurangan / Sisa Pekerjaan (To-Do List):
1. **Sinkronisasi Auth User Lain:** User selain engineeringf@gmail.com belum dipindahkan (karena tabel uth.users tidak bisa di-copy langsung).
2. **Storage Bucket:** ? Selesai (Bucket company-logos sudah dibuat).
3. **Kolom yang Hilang:** Beberapa kolom dari skema lama gagal masuk saat restore (contoh: is_super_admin, harsat_override, early_start).
4. **RLS Policies:** Beberapa kebijakan keamanan (RLS) gagal diterapkan karena error saat restore.
