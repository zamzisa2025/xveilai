import type { Metadata } from 'next';
import { Inter, Lato, DM_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/layout/Header';
import InitialLoading from '@/components/layout/InitialLoading';
import Footer from '@/components/layout/Footer';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-lato',
});
const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-dm-sans',
});

export const metadata: Metadata = {
  title: 'xveil.ai',
  description: 'Your AI-Powered Platform for Growth',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${lato.variable} ${dmSans.variable} font-lato antialiased text-foreground bg-background min-h-screen flex flex-col`}
      >
        <AuthProvider>
          <InitialLoading>
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8">
              {children}
            </main>
            <Toaster />
            <Footer />
          </InitialLoading>
        </AuthProvider>
      </body>
    </html>
  );
}
