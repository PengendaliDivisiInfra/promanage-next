import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = await createClient();

    // Test 1: Query organizations table (should return empty array, but no error)
    const { data: orgs, error } = await supabase
      .from('organizations')
      .select('*')
      .limit(5);

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          step: 'query_organizations',
          error: error.message,
          hint: error.hint,
          code: error.code,
        },
        { status: 500 }
      );
    }

    // Test 2: Count tables via RPC (custom query)
    return NextResponse.json({
      ok: true,
      message: 'Supabase connection successful!',
      timestamp: new Date().toISOString(),
      database: {
        projectRef: 'zhcfwpkwbwarlzgqcsua',
        region: 'ap-southeast-1 (Singapore)',
      },
      queryResult: {
        organizationsCount: orgs?.length ?? 0,
        organizations: orgs,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        step: 'unexpected',
        error: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}