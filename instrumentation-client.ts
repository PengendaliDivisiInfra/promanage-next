// ============================================================
// instrumentation-client.ts — Next.js 15+ client-side hook
// Sentry SDK v9+ butuh file ini untuk init client (withSentryConfig deprecated)
// ============================================================
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN
    || 'https://d5d07398be0466b446fd64cfb4c66e77@o4512182352740352.ingest.us.sentry.io/4512185270337616',
  tracesSampleRate: 1.0,
  debug: false,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  integrations: [
    Sentry.replayIntegration(),
  ],
});