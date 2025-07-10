
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Menu, X, LogOut, UserCircle, LayoutDashboard, Lightbulb, Zap, BookOpen, HomeIcon, BarChartHorizontalBig, Compass, SettingsIcon, ChevronDown } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { handleLogout } from '@/actions/auth';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Image from 'next/image';


const NavLink = ({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) => {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== '/' && pathname.startsWith(href));
  return (
    <Link href={href} passHref>
      <Button
        variant={isActive ? 'secondary' : 'ghost'}
        className={`justify-start w-full text-sm px-3 ${isActive ? 'font-semibold text-primary' : 'text-foreground'}`}
        onClick={onClick}
      >
        {children}
      </Button>
    </Link>
  );
};


const Header = () => {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);


  const onLogout = async () => {
    try {
      const result = await handleLogout();
      if (result.success) {
        toast({ title: 'Logged out successfully!' });
        // AuthContext should handle redirect to login page
      } else {
         toast({ title: 'Logout Failed', description: result.message || 'Could not log out.', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Logout failed', description: (error as Error).message, variant: 'destructive' });
    }
    setMobileMenuOpen(false);
  };

  const mainNavLinks = [
    { href: '/', label: 'Home', icon: <HomeIcon className="w-4 h-4 mr-2" /> },
  ];

  const primaryUserNavLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4 mr-2" /> },
    { href: '/strategy-builder', label: 'Strategy Builder', icon: <Compass className="w-4 h-4 mr-2" /> },
    { href: '/analytics-dashboard', label: 'Analytics', icon: <BarChartHorizontalBig className="w-4 h-4 mr-2" /> },
    { href: '/ai-prompts', label: 'AI Prompts', icon: <Lightbulb className="w-4 h-4 mr-2" /> },
  ];
  
  const secondaryUserNavLinks = [
    { href: '/creator-hub', label: 'Creator Hub', icon: <BookOpen className="w-4 h-4 mr-2" /> },
    { href: '/ai-tools', label: 'AI Tools', icon: <Zap className="w-4 h-4 mr-2" /> },
    { href: '/settings', label: 'Settings', icon: <SettingsIcon className="w-4 h-4 mr-2" /> },
  ];

  const authNavLinks = [
    { href: '/login', label: 'Login', icon: <UserCircle className="w-4 h-4 mr-2" /> },
    { href: '/register', label: 'Register', icon: <UserCircle className="w-4 h-4 mr-2" /> },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2" onClick={closeMobileMenu}>
          <Image
            src="https://firebasestorage.googleapis.com/v0/b/zamzi-connect.firebasestorage.app/o/xveilailogo.jpg?alt=media&token=c94c9221-74b2-47a8-8a92-1a080131dbc6"
            alt="xveil.ai logo"
            width={30}
            height={30}
            className="h-auto"
            priority
          />
          <span className="font-bold text-lg text-primary font-dmSans">xveil.ai</span>
        </Link>

        <nav className="hidden md:flex items-center space-x-1">
          {mainNavLinks.map(link => (
             <NavLink key={link.href} href={link.href}>
                <div className="flex items-center">
                    {link.icon} {link.label}
                </div>
            </NavLink>
          ))}
          {!loading && user && (
            <div className="flex items-center gap-x-1">
              {primaryUserNavLinks.map(link => (
                <NavLink key={link.href} href={link.href}>
                    <div className="flex items-center">
                        {link.icon} {link.label}
                    </div>
                </NavLink>
              ))}
               <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="text-sm px-3">
                      More <ChevronDown className="w-4 h-4 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {secondaryUserNavLinks.map(link => (
                      <Link href={link.href} passHref key={link.href}>
                        <DropdownMenuItem className="cursor-pointer">
                          {link.icon}
                          <span>{link.label}</span>
                        </DropdownMenuItem>
                      </Link>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
            </div>
          )}
          {!loading && !user && authNavLinks.map(link => (
            <NavLink key={link.href} href={link.href}>
                <div className="flex items-center">
                    {link.icon} {link.label}
                </div>
            </NavLink>
          ))}
          {!loading && user && (
            <Button variant="ghost" onClick={onLogout} className="text-sm px-3">
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          )}
        </nav>

        <div className="md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[340px] p-0 flex flex-col bg-background">
              <SheetHeader className="p-6 pb-0">
                <SheetTitle className="sr-only">Mobile Navigation Menu</SheetTitle>
                  <div className="flex justify-between items-center mb-6">
                     <Link href="/" className="flex items-center space-x-2" onClick={closeMobileMenu}>
                        <Image
                          src="https://firebasestorage.googleapis.com/v0/b/zamzi-connect.firebasestorage.app/o/xveilailogo.jpg?alt=media&token=c94c9221-74b2-47a8-8a92-1a080131dbc6"
                          alt="xveil.ai logo"
                          width={30}
                          height={30}
                          className="h-auto"
                          priority
                        />
                        <span className="font-bold text-lg text-primary font-dmSans">xveil.ai</span>
                    </Link>
                    <SheetClose asChild>
                        <Button variant="ghost" size="icon">
                            <X className="h-6 w-6" />
                            <span className="sr-only">Close menu</span>
                        </Button>
                    </SheetClose>
                  </div>
              </SheetHeader>
              <div className="flex-grow p-6 pt-0 overflow-y-auto">
                  <nav className="flex flex-col space-y-2">
                    {mainNavLinks.map(link => (
                      <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                        <div className="flex items-center">
                            {link.icon} {link.label}
                        </div>
                      </NavLink>
                    ))}
                    {!loading && user && (
                      <>
                        {primaryUserNavLinks.map(link => (
                          <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                            <div className="flex items-center">
                                {link.icon} {link.label}
                            </div>
                          </NavLink>
                        ))}
                        {secondaryUserNavLinks.map(link => (
                          <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                            <div className="flex items-center">
                                {link.icon} {link.label}
                            </div>
                          </NavLink>
                        ))}
                      </>
                    )}
                    {!loading && !user && authNavLinks.map(link => (
                      <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                        <div className="flex items-center">
                            {link.icon} {link.label}
                        </div>
                      </NavLink>
                    ))}
                  </nav>
              </div>
              <div className="mt-auto p-6 border-t">
                {!loading && user && (
                  <Button variant="ghost" onClick={onLogout} className="justify-start w-full text-sm">
                    <LogOut className="w-4 h-4 mr-2" /> Logout
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
