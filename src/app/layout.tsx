import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ICP DeFi Hub - Complete DeFi Dashboard for ICP',
  description: 'Comprehensive DeFi dashboard and analytics platform for the Internet Computer (ICP) blockchain ecosystem. Monitor portfolios, track pools, and execute swaps.',
  keywords: ['ICP', 'DeFi', 'Internet Computer', 'Blockchain', 'Cryptocurrency', 'Dashboard', 'Portfolio', 'DEX'],
  authors: [{ name: 'ICP DeFi Hub Team' }],
  openGraph: {
    title: 'ICP DeFi Hub',
    description: 'Complete DeFi Dashboard for Internet Computer',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ICP DeFi Hub',
    description: 'Complete DeFi Dashboard for Internet Computer',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gradient-to-br from-icp-dark via-slate-900 to-icp-blue">
          {children}
        </div>
      </body>
    </html>
  );
}
