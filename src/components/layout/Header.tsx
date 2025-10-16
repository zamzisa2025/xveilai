
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose, SheetTrigger } from '@/components/ui/sheet';
import { Menu, X, ChevronDown } from 'lucide-react';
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
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);


  const onLogout = async () => {
    try {
      const result = await handleLogout();
      if (result.success) {
        toast({ title: 'Logged out successfully!' });
        router.push('/'); // Redirect to home on logout
      } else {
         toast({ title: 'Logout Failed', description: result.message || 'Could not log out.', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Logout failed', description: (error as Error).message, variant: 'destructive' });
    }
    closeMobileMenu();
  };

  const mainNavLinks = [
    { href: '/', label: 'Home' },
  ];

  const primaryUserNavLinks = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/create/design', label: 'Create' },
    { href: '/strategy-builder', label: 'Strategy Builder' },
    { href: '/analytics-dashboard', label: 'Analytics' },
  ];
  
  const secondaryUserNavLinks = [
    { href: '/ai-prompts', label: 'AI Prompts' },
    { href: '/creator-hub', label: 'Creator Hub' },
    { href: '/ai-tools', label: 'AI Tools' },
    { href: '/settings', label: 'Settings' },
  ];

  const authNavLinks = [
    { href: '/login', label: 'Login' },
    { href: '/register', label: 'Register' },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2 mr-6" onClick={closeMobileMenu}>
          <Image
            src="https://firebasestorage.googleapis.com/v0/b/zamzi-connect.firebasestorage.app/o/xveilailogo.jpg?alt=media&token=c94c9221-74b2-47a8-8a92-1a080131dbc6"
            alt="xveilai logo"
            width={30}
            height={30}
            className="h-auto"
            priority
          />
          <span className="font-bold text-lg text-primary font-dmSans">xveil.ai</span>
        </Link>

        <div className="flex items-center justify-end flex-1">
          <nav className="hidden md:flex items-center space-x-1">
            {mainNavLinks.map(link => (
               <NavLink key={link.href} href={link.href}>
                  {link.label}
              </NavLink>
            ))}
            {!loading && user && (
              <>
                {primaryUserNavLinks.map(link => (
                  <NavLink key={link.href} href={link.href}>
                      {link.label}
                  </NavLink>
                ))}
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="text-sm px-3 flex items-center gap-1">
                        More 
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {secondaryUserNavLinks.map(link => (
                        <Link href={link.href} passHref key={link.href}>
                          <DropdownMenuItem className="cursor-pointer">
                            <span>{link.label}</span>
                          </DropdownMenuItem>
                        </Link>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
              </>
            )}
            {!loading && !user && authNavLinks.map(link => (
              <NavLink key={link.href} href={link.href}>
                  {link.label}
              </NavLink>
            ))}
            {!loading && user && (
              <Button variant="ghost" onClick={onLogout} className="text-sm px-3 ml-2">
                Logout
              </Button>
            )}
          </nav>
        </div>


        <div className="md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[340px] p-0 flex flex-col bg-background">
               <SheetHeader className="p-4 flex flex-row justify-between items-center space-y-0 border-b">
                  <SheetTitle className="sr-only">Mobile Navigation Menu</SheetTitle>
                  <Link href="/" className="flex items-center space-x-2" onClick={closeMobileMenu}>
                      <Image
                        src="https://firebasestorage.googleapis.com/v0/b/zamzi-connect.firebasestorage.app/o/xveilailogo.jpg?alt=media&token=c94c9221-74b2-47a8-8a92-1a080131dbc6"
                        alt="xveilai logo"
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
              </SheetHeader>
              <div className="flex flex-col flex-grow">
                <nav className="flex-grow p-4 space-y-2">
                    {mainNavLinks.map(link => (
                      <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                        {link.label}
                      </NavLink>
                    ))}
                    {!loading && user && (
                      <>
                        {primaryUserNavLinks.map(link => (
                          <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                            {link.label}
                          </NavLink>
                        ))}
                        {secondaryUserNavLinks.map(link => (
                          <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                            {link.label}
                          </NavLink>
                        ))}
                      </>
                    )}
                    {!loading && !user && authNavLinks.map(link => (
                      <NavLink key={link.href} href={link.href} onClick={closeMobileMenu}>
                        {link.label}
                      </NavLink>
                    ))}
                </nav>
                <div className="mt-auto p-4 border-t">
                  {!loading && user && (
                    <Button variant="ghost" onClick={onLogout} className="justify-start w-full text-sm">
                      Logout
                    </Button>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
