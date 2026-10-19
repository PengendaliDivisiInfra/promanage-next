import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
  debug: false,
});

// Tambahkan ini agar Sentry bisa melacak perpindahan halaman (wajib di Next.js 15+)
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
