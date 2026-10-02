import { createClient } from '@supabase/supabase-js';

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  // Validasi eksplisit: Jika kunci tidak ada, berikan error yang jelas
  if (!url || !key) {
    throw new Error('Supabase Admin Client: Missing URL or Service Role Key. Pastikan variabel environment sudah di-set di Cloudflare.');
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}