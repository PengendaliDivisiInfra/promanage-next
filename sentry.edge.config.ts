import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || 'https://d5d07398be0466b446fd64cfb4c66e77@o4512182352740352.ingest.us.sentry.io/4512185270337616',
  tracesSampleRate: 0.05,
  debug: false,
});