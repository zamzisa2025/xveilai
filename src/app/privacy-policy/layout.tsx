import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../globals.css'; // Keep base styles
import { Toaster } from '@/components/ui/toaster';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Privacy Policy - xveil.ai',
  description: 'Privacy Policy for xveil.ai',
};

// This is a simplified layout specifically for legal/static pages
// to ensure they load as quickly as possible, without auth checks or complex headers.
export default function PrivacyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased text-foreground bg-background`}>
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
