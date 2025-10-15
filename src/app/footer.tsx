import Link from 'next/link';
import { Button } from '@/components/ui/button';

const Footer = () => {
  return (
    <footer className="bg-background border-t">
      <div className="container mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between items-center">
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} xveil.ai. All rights reserved.
        </p>
        <nav className="flex items-center space-x-4 mt-4 sm:mt-0">
          <Button variant="link" asChild className="p-0 h-auto text-muted-foreground hover:text-primary">
            <Link href="/terms-of-service">Terms of Service</Link>
          </Button>
          <Button variant="link" asChild className="p-0 h-auto text-muted-foreground hover:text-primary">
            <Link href="/privacy-policy">Privacy Policy</Link>
          </Button>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
