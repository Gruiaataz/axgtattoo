import type { Metadata, Viewport } from 'next';
import { Bodoni_Moda, Inter } from 'next/font/google';
import './globals.css';

const display = Bodoni_Moda({ subsets: ['latin'], variable: '--font-display', display: 'swap', style: ['normal', 'italic'] });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Alex Gruia — Tattoo Artist',
  description: 'Alex Gruia, tattoo artist. Black & grey, realism, fine line and custom designs. Check availability and send a booking request for 2027.',
  openGraph: { title: 'Alex Gruia — Tattoo Artist', description: 'Turning ideas into permanent art.', type: 'website', siteName: 'Alex Gruia Tattoo Artist' },
  twitter: { card: 'summary_large_image', title: 'Alex Gruia — Tattoo Artist', description: 'Turning ideas into permanent art.' },
};
export const viewport: Viewport = { themeColor: '#080808' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="grain">
        <noscript><style>{`.word{opacity:1!important}`}</style></noscript>
        {children}
      </body>
    </html>
  );
}
