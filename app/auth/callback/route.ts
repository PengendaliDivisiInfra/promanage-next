import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

/**
 * OAuth Callback Handler
 * Flow:
 * 1. Google redirect ke Supabase callback
 * 2. Supabase redirect ke /auth/callback?code=xxx
 * 3. Handler ini exchange code → session
 * 4. Set cookie session
 * 5. Redirect ke /dashboard
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Success — redirect ke dashboard (atau next page)
      return NextResponse.redirect(`${origin}${next}`);
    }

    console.error('[Auth Callback] Exchange error:', error.message);
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(error.message)}`
    );
  }

  // No code — redirect ke login dengan error
  return NextResponse.redirect(
    `${origin}/login?error=no_code_provided`
  );
}