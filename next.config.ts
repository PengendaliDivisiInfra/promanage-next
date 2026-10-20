import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true, }, 

  typescript: { ignoreBuildErrors: true },
  
  transpilePackages: [
      'lucide-react', 
      '@base-ui/react', 
      '@base-ui-components/react',
      '@tanstack/react-table', // Untuk TaskSheet & ResourceSheet
      'chart.js',              // Untuk grafik di halaman Tasks/Resources
      'react-chartjs-2',
      'date-fns',
      'xlsx',       // 👈 Tambahkan ini
      'exceljs',    // 👈 Tambahkan ini
      'jspdf',      // 👈 Tambahkan ini
      'jspdf-autotable' // 👈 Tambahkan ini
    ],


  // Disable Next.js Router Cache (RSC client cache) -- penting untuk app realtime
  experimental: {
    staleTimes: {
      dynamic: 0,
      static: 30,
    },
  },
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // CACHE HALAMAN STATIS: Menghemat CPU Worker secara drastis
        source: "/(calculator|hsd|resources)/:path*",
        headers: [{ key: "Cache-Control", value: "public, s-maxage=3600, stale-while-revalidate=86400" }],
      },
      {
        // Halaman dinamis (dashboard) tetap no-store
        source: "/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: false,
  widenClientFileUpload: true,

  disable: true, 
  
  sourcemaps: {
    disable: true,
    deleteSourcemapsAfterUpload: true,
  },
});







