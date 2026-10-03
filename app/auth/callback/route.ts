import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getDefaultOrgId } from '@/lib/org/default';
import { NextResponse } from 'next/server';

/**
 * OAuth Callback Handler
 *
 * Flow:
 * 1. Google redirect ke Supabase callback
 * 2. Supabase redirect ke /auth/callback?code=xxx
 * 3. Handler exchange code -> session
 * 4. Ensure profile exists dengan org_id + role
 * 5. Redirect ke /dashboard
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/dashboard';

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=no_code_provided`);
  }

  const supabase = await createClient();
  const { error: exchangeErr, data: exchangeData } = await supabase.auth.exchangeCodeForSession(code);

  if (exchangeErr || !exchangeData.user) {
    console.error('[Auth Callback] Exchange error:', exchangeErr?.message);
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(exchangeErr?.message || 'auth_failed')}`
    );
  }

  const user = exchangeData.user;

  // Ensure profile exists (dengan admin client untuk bypass RLS)
  try {
    const admin = createAdminClient() as any;

    const { data: existingProfile } = await admin
      .from('profiles')
      .select('id, org_id, role')
      .eq('id', user.id)
      .maybeSingle();

    if (!existingProfile) {
      // First login -> create profile
      const defaultOrgId = await getDefaultOrgId();
      if (!defaultOrgId) {
        console.error('[Auth Callback] DEFAULT_ORG_SLUG not found');
        return NextResponse.redirect(`${origin}/login?error=org_not_configured`);
      }

      const { error: insertErr } = await admin.from('profiles').insert({
        id: user.id,
        email: user.email ?? '',
        full_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? null,
        avatar_url: user.user_metadata?.avatar_url ?? null,
        org_id: defaultOrgId,
        role: 'member',
      });

      if (insertErr) {
        console.error('[Auth Callback] Profile insert error:', insertErr.message);
        // Jangan block login — user tetap bisa masuk, tapi mungkin ada isu profile
      }
    } else if (!existingProfile.org_id) {
      // Profile ada tapi belum punya org -> set default
      const defaultOrgId = await getDefaultOrgId();
      if (defaultOrgId) {
        await admin
          .from('profiles')
          .update({ org_id: defaultOrgId })
          .eq('id', user.id);
      }
    }
  } catch (err: any) {
    console.error('[Auth Callback] Unexpected error:', err?.message);
    // Tidak block login
  }

  return NextResponse.redirect(`${origin}${next}`);
}
