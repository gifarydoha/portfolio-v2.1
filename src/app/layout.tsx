import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource-variable/jetbrains-mono';

import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';

import '../styles/site.css';

import { seoData } from '@/lib/content/portfolio';

import Cursor from '@/site/components/Cursor';
import SmoothScroll from '@/site/components/SmoothScroll';

export const metadata: Metadata = {
  title: seoData.title,
  authors: [{ name: seoData.author }],
  description: seoData.description,
  keywords: seoData.keywords.join(','),
  metadataBase: new URL(seoData.url),
  alternates: { canonical: seoData.url },
  openGraph: {
    type: 'website',
    url: seoData.url,
    title: seoData.title,
    description: seoData.description,
    images: seoData.image,
    siteName: seoData.title,
  },
  twitter: {
    card: 'summary_large_image',
    title: seoData.title,
    description: seoData.description,
    images: seoData.image,
  },
  icons: [{ rel: 'icon', url: '/favicons/favicon.ico' }],
};

export const viewport: Viewport = {
  themeColor: [{ color: '#0b0b0c' }],
};

// Runs before paint so the saved theme never flashes.
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <SmoothScroll />
        <Cursor />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
