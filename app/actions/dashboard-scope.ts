'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export const DASHBOARD_SCOPE_COOKIE = 'pm_dashboard_scope';
export type DashboardScope = 'all' | 'current';

export async function getDashboardScope(): Promise<DashboardScope> {
  const cookieStore = await cookies();
  const v = cookieStore.get(DASHBOARD_SCOPE_COOKIE)?.value;
  return v === 'current' ? 'current' : 'all';
}

export async function setDashboardScope(scope: DashboardScope) {
  const cookieStore = await cookies();
  cookieStore.set(DASHBOARD_SCOPE_COOKIE, scope, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    httpOnly: false,
  });
  revalidatePath('/dashboard');
  return { ok: true };
}