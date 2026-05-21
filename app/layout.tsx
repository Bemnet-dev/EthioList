import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/Toast';
import { ConfirmProvider } from '@/components/ConfirmDialog';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: 'Ethio List | Houses, Land, Cars & Real Estate in Ethiopia',
  description: 'A curated Ethiopian marketplace for houses, land parcels, vehicles, and real estate opportunities. Find verified assets and move from discovery to inspection faster.',
  keywords: 'Ethiopia, listings, house, land, car, real estate, properties, investment, Ethio List, buy, sell, rent',
  openGraph: {
    title: 'Ethio List | Houses, Land, Cars & Real Estate in Ethiopia',
    description: 'A curated Ethiopian marketplace for houses, land parcels, vehicles, and real estate opportunities.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased min-h-screen text-zinc-900 bg-zinc-50 flex flex-col" suppressHydrationWarning>
        <ToastProvider>
          <ConfirmProvider>
            {children}
          </ConfirmProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
