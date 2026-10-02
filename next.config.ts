import type { NextConfig } from "next";
import { withSentryConfig } from '@sentry/nextjs';

const nextConfig: NextConfig = {
  /* config options here */
};

export default withSentryConfig(nextConfig, {
  silent: true,
  org: "promanage", // Ganti dengan slug org Sentry Anda
  project: "promanage-next", // Ganti dengan slug project Sentry Anda
});