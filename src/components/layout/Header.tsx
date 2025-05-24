
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { Menu, X, LogOut, UserCircle, LayoutDashboard, Lightbulb, Zap, BookOpen, HomeIcon, BarChartHorizontalBig } from 'lucide-react'; // Added BarChartHorizontalBig
import { useAuth } from '@/contexts/AuthContext';
import { handleLogout } from '@/actions/auth'; // This will need to be adapted if real auth is restored
import { useToast } from '@/hooks/use-toast';
// import Image from 'next/image'; // Not used currently

const NavLink = ({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) => {
  const pathname = usePathname();
  const isActive = pathname === href;
  return (
    <Link href={href} passHref>
      <Button
        variant={isActive ? 'secondary' : 'ghost'}
        className={`justify-start w-full text-sm ${isActive ? 'font-semibold text-primary' : 'text-foreground'}`}
        onClick={onClick}
      >
        {children}
      </Button>
    </Link>
  );
};


const Header = () => {
  const { user, loading } = useAuth(); // Using mock user workaround
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // const pathname = usePathname(); // Not explicitly used in this component's logic currently


  const onLogout = async () => {
    // This function will need adjustment when real authentication is restored.
    // For now, with the mock user, "logging out" might mean redirecting or clearing mock state.
    // However, handleLogout action from actions/auth.ts is designed for real Firebase.
    try {
      // If we were using real auth, we'd call the server action.
      // For mock user, we might just redirect or clear local mock state.
      // For consistency, we can still call handleLogout, but it might not have the desired effect
      // with a purely mocked AuthContext unless handleLogout is also adapted.
      // For now, let's assume it clears the (mock) session and redirects.
      const result = await handleLogout(); // This action expects real Firebase
      if (result.success) {
        toast({ title: 'Logged out (mock session ended)!' });
        // AuthContext should handle redirect to login page
      } else {
         toast({ title: 'Logout Action Called', description: result.message || 'Problem with mock logout.', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Logout failed', description: (error as Error).message, variant: 'destructive' });
    }
    setMobileMenuOpen(false);
  };

  const mainNavLinks = [
    { href: '/', label: 'Home', icon: <HomeIcon className="w-4 h-4 mr-2" /> },
  ];

  // Links for logged-in users (mock or real)
  const userNavLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4 mr-2" /> },
    { href: '/analytics-dashboard', label: 'Analytics', icon: <BarChartHorizontalBig className="w-4 h-4 mr-2" /> },
    { href: '/ai-prompts', label: 'AI Prompts', icon: <Lightbulb className="w-4 h-4 mr-2" /> },
    { href: '/creator-hub', label: 'Creator Hub', icon: <BookOpen className="w-4 h-4 mr-2" /> },
    { href: '/ai-tools', label: 'AI Tools', icon: <Zap className="w-4 h-4 mr-2" /> },
  ];

  // Links for logged-out users
  const authNavLinks = [
    { href: '/login', label: 'Login', icon: <UserCircle className="w-4 h-4 mr-2" /> },
    { href: '/register', label: 'Register', icon: <UserCircle className="w-4 h-4 mr-2" /> },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2" onClick={closeMobileMenu}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-primary">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
          </svg>
          <span className="font-bold text-xl text-primary font-dmSans">MarketMaestro</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {mainNavLinks.map(link => (
             <NavLink key={link.href} href={link.href}>
                <div className="flex items-center">
                    {link.icon} {link.label}
                </div>
            </NavLink>
          ))}
          {/* Conditional rendering based on auth state (mock or real) */}
          {!loading && user && userNavLinks.map(link => (
            <NavLink key={link.href} href={link.href}>
                <div className="flex items-center">
                    {link.icon} {link.label}
                </div>
            </NavLink>
          ))}
          {!loading && !user && authNavLinks.map(link => (
            <NavLink key={link.href} href={link.href}>
                <div className="flex items-center">
                    {link.icon} {link.label}
                </div>
            </NavLink>
          ))}
          {!loading && user && (
            <Button variant="ghost" onClick={onLogout} className="text-sm">
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          )}
        </nav>

        {/* Mobile Navigation */}
        <div className="md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[340px] p-6 bg-background">
              <div className="flex justify-between items-center mb-6">
                 <Link href="/" className="flex items-center space-x-2" onClick={closeMobileMenu}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-primary">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                    </svg>
                    <span className="font-bold text-xl text-primary font-dmSans">MarketMaestro</span>
                </Link>
                <SheetClose asChild>
                    <Button variant="ghost" size="icon">
                        <X className="h-6 w-6" />
                        <span className="sr-only">Close menu</span>
                    </Button>
                </SheetClose>
              </div>
              <nav className="flex flex-col space-y-3">
                {mainNavLinks.map(link => (
                  <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                    <div className="flex items-center">
                        {link.icon} {link.label}
                    </div>
                  </NavLink>
                ))}
                {!loading && user && userNavLinks.map(link => (
                  <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                    <div className="flex items-center">
                        {link.icon} {link.label}
                    </div>
                  </NavLink>
                ))}
                {!loading && !user && authNavLinks.map(link => (
                  <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                    <div className="flex items-center">
                        {link.icon} {link.label}
                    </div>
                  </NavLink>
                ))}
                {!loading && user && (
                  <Button variant="ghost" onClick={onLogout} className="justify-start w-full text-sm">
                    <LogOut className="w-4 h-4 mr-2" /> Logout
                  </Button>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
