import type { Metadata, Viewport } from 'next';
import { Inter, Poppins } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import Navbar from './components/Navbar';
import { ThemeToggle } from './components/theme-toggle';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-poppins', display: 'swap' });

export const metadata: Metadata = {
  title: 'Faculty Management System - SDG Aligned Platform',
  description: 'Digital platform for managing faculty profiles, tracking research, and promoting institutional transparency. Aligned with SDG 4, 9, and 16.',
  keywords: ['Faculty Management', 'SDG', 'Academic Platform', 'Research Tracking', 'Institutional Management'],
  authors: [{ name: 'Group 26 - IT Department' }],
  openGraph: {
    type: 'website',
    title: 'Faculty Management System',
    description: 'SDG-Aligned Platform for Academic Institutions',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0A2540' },
    { media: '(prefers-color-scheme: dark)', color: '#121212' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${poppins.variable} bg-bg-primary text-text-primary`}>
        <Providers>
          <Navbar />
          <main className="max-h-screen">{children}</main>
          {/* Theme Toggle Position */}
          <div className="fixed bottom-6 right-6 z-40">
            <ThemeToggle />
          </div>
        </Providers>
      </body>
    </html>
  );
}