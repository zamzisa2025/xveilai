import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../globals.css'; // Use the main global styles
import { Toaster } from '@/components/ui/toaster';
import { Card, CardContent } from '@/components/ui/card';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Privacy Policy - xveil.ai',
  description: 'Privacy Policy for xveil.ai',
};

// This layout is for legal pages like the privacy policy.
// It presents the content in a simple, centered card for readability.
// It no longer contains its own <html> or <body> tags to prevent nesting errors.
export default function LegalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`${inter.variable} font-sans antialiased text-foreground bg-secondary/30 flex justify-center items-start min-h-screen py-8`}>
        <main className="container mx-auto px-4 max-w-4xl">
            <Card>
                <CardContent className="p-6 md:p-8">
                    {children}
                </CardContent>
            </Card>
        </main>
        <Toaster />
    </div>
  );
}
