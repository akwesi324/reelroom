import type { Metadata, Viewport } from 'next';
import { Big_Shoulders, Figtree } from 'next/font/google';
import { Shell } from '@/components/Shell';
import './globals.css';

const display = Big_Shoulders({ variable: '--font-display', subsets: ['latin'], weight: ['700', '800'], adjustFontFallback: false });
const text = Figtree({ variable: '--font-text', subsets: ['latin'] });

const about = 'Watch classic films free and in full, on your own or in step with friends, with a chat beside the screen. No account needed.';
export const metadata: Metadata = {
  metadataBase: new URL('https://reelroom-ashen.vercel.app'),
  title: { default: 'ReelRoom: free classic films to watch together', template: '%s | ReelRoom' },
  description: about,
  openGraph: { siteName: 'ReelRoom', type: 'website', description: about },
};
export const viewport: Viewport = { themeColor: '#120c0d' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
