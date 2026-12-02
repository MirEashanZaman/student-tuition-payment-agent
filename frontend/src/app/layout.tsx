import './globals.css';
import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import { PwaRegistrar } from '../components/PwaRegistrar';

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-ibm-plex-sans',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-ibm-plex-mono',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F5F7FA',
};

export const metadata: Metadata = {
  title: 'FinTechathon 2026 | Student Tuition Payment Agent',
  description:
    'Cross-border student tuition payment desk with permission tiers, corridor route scoring, and financial safety limits for international students.',
  manifest: '/manifest.webmanifest',
  applicationName: 'Tuition Agent',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Tuition Agent',
  },
  icons: {
    apple: '/icons/apple-touch-icon.png',
  },
  keywords: [
    'FinTechathon 2026',
    'Student Tuition Payment',
    'Cross-Border Remittance',
    'Permission Tiers',
    'FinTech Security',
  ],
  robots: {
    index: true,
    follow: true,
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('fintech_theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${ibmPlexSans.variable} ${ibmPlexMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-[#F5F7FA] text-[#111827] font-sans antialiased selection:bg-[#0F766E] selection:text-white">
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
