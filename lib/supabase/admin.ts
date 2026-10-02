import { createClient } from '@supabase/supabase-js';

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  // LOG UNTUK DEBUGGING DI CLOUDFLARE
  console.log("=== ADMIN CLIENT CHECK ===");
  console.log("URL:", url ? "OK" : "MISSING");
  console.log("Service Role Key:", key ? `OK (length: ${key.length})` : "MISSING");

  if (!url || !key) {
    throw new Error(`Supabase Admin Client: Missing variables. URL: ${!!url}, Key: ${!!key}`);
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}