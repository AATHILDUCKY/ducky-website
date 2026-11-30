import type { Metadata } from 'next';
import { profile } from '@/lib/content';
import './globals.css';
import { ThemeFrame } from '@/components/theme-frame';
export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: {
    default: `${profile.name} — Security Engineer at Welford Systems`,
    template: `%s · ${profile.name}`,
  },
  description: profile.description,
  openGraph: {
    type: 'website',
    siteName: profile.name,
    images: ['/brand/aathil-ducky-avatar.webp'],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/brand/aathil-ducky-icon.webp' },
  alternates: {
    types: { 'application/rss+xml': '/feed.xml', 'application/json': '/data/site.json' },
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light">
      <head>
        <link rel="stylesheet" href="/theme/live.css" />
        <link rel="stylesheet" href="/theme/about.css" />
        <link rel="stylesheet" href="/theme/research.css" />
        <link rel="stylesheet" href="/theme/blog.css" />
      </head>
      {/* Browser extensions may add body attributes before React hydrates. */}
      <body suppressHydrationWarning>
        <ThemeFrame>{children}</ThemeFrame>
      </body>
    </html>
  );
}
