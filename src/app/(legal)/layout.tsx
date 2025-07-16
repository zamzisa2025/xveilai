import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../globals.css'; // Use the main global styles
import { Toaster } from '@/components/ui/toaster';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Privacy Policy - xveil.ai',
  description: 'Privacy Policy for xveil.ai',
};

// This is a dedicated root layout for the (legal) route group.
// It is intentionally simple to ensure fast loading for static pages like the privacy policy.
// It does NOT include the main Header, Footer, or AuthProvider.
export default function LegalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased text-foreground bg-background`}>
        <main>
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
