import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const result: any = {
    env: {
      NEXT_PUBLIC_SUPABASE_URL: url ? 'Present' : 'Missing',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: anonKey ? `Present (len: ${anonKey.length})` : 'Missing',
      SUPABASE_SERVICE_ROLE_KEY: serviceKey ? `Present (len: ${serviceKey.length})` : 'Missing',
    }
  };

  if (url && serviceKey) {
    try {
      const supabase = createClient(url, serviceKey);
      const { count, error } = await supabase.from('organizations').select('*', { count: 'exact', head: true });
      if (error) {
        result.database_test = `Error: ${error.message}`;
      } else {
        result.database_test = `Success! Organizations count: ${count}`;
      }
    } catch (e: any) {
      result.database_test = `Exception: ${e.message}`;
    }
  } else {
    result.database_test = 'Skipped due to missing environment variables.';
  }

  return NextResponse.json(result);
}