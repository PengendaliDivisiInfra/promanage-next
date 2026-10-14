// ============================================================
// instrumentation.ts — Next.js 15+ hook untuk Sentry
// Tanpa file ini Sentry.init() di sentry.*.config.ts tidak pernah dipanggil
// ============================================================
import * as Sentry from '@sentry/nextjs';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}

export const onRequestError = Sentry.captureRequestError;