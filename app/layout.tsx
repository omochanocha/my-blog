import { GoogleAnalytics } from '@next/third-parties/google';
import { Noto_Sans_JP } from 'next/font/google';

import { SITE_NAME } from '@/const';
import { SITE_URL } from '@/lib/siteUrl';

import { Header } from './components/Header';
import { ThemeProvider } from './components/ThemeProvider';

import type { Metadata } from 'next';

import './globals.css';

// const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const notoSans = Noto_Sans_JP({
  subsets: ['latin'],
  variable: '--font-noto-sans',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  // 各ページの canonical などの相対 URL を絶対 URL にする基準
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'omochanocha の技術ブログ。React・Next.js・TypeScript を中心に、フロントエンド開発で学んだことや技術書の感想を書いています。',
};

type Props = { children: React.ReactNode };

const RootLayout: React.FC<Props> = ({ children }) => {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className={`${notoSans.variable} flex flex-col antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Header />
          <main className="my-12 grid grow grid-cols-1 px-4 md:mx-auto md:w-full md:max-w-5xl md:px-8">
            {children}
          </main>
        </ThemeProvider>
      </body>
      {process.env['NEXT_PUBLIC_GOOGLE_ANALYTICS_ID'] != null && (
        <GoogleAnalytics gaId={process.env['NEXT_PUBLIC_GOOGLE_ANALYTICS_ID']} />
      )}
    </html>
  );
};

export default RootLayout;
