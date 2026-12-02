import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FinTechathon 2026 — Student Tuition Payment Agent',
    short_name: 'Tuition Agent',
    description:
      'Cross-border student tuition payment desk with permission tiers, corridor route scoring, and financial safety limits.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#F5F7FA',
    theme_color: '#0F766E',
    categories: ['finance', 'education', 'productivity'],
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Corridor Rates',
        short_name: 'Rates',
        description: 'Compare live cross-border tuition settlement corridors',
        url: '/rates',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
      {
        name: 'System Status',
        short_name: 'Status',
        description: 'Inspect backend and corridor operational status',
        url: '/status',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' }],
      },
    ],
  };
}
