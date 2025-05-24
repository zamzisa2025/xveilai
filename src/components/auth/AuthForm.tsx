
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { AuthResult } from '@/actions/auth';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { auth } from '@/lib/firebase/firebase'; // Import auth for client-side check

interface AuthFormProps {
  mode: 'login' | 'register';
  action: (formData: FormData) => Promise<AuthResult>;
  onSuccessRedirect: string;
}

export default function AuthForm({ mode, action, onSuccessRedirect }: AuthFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await action(formData);
      if (result.success) {
        toast({
          title: mode === 'login' ? 'Login Successful!' : 'Registration Successful!',
          description: mode === 'login' ? 'Welcome back!' : 'Your account has been created.',
        });
        console.log(`[AuthForm] ${mode} successful. AuthContext should handle redirect.`);
        
        // DIAGNOSTIC: Check auth.currentUser on client immediately after successful server action
        if (auth && auth.currentUser) {
          console.log(`[AuthForm_DIAGNOSTIC_V2] CLIENT-SIDE auth.currentUser AFTER SERVER ACTION SUCCESS: UID: ${auth.currentUser.uid}, Email: ${auth.currentUser.email}`);
        } else {
          console.log(`[AuthForm_DIAGNOSTIC_V2] CLIENT-SIDE auth.currentUser is STILL NULL (or auth object not available) AFTER SERVER ACTION SUCCESS.`);
        }
        // The AuthContext should now handle the redirection.
        // Intentionally NOT calling router.push(onSuccessRedirect) here.
      } else {
        toast({
          title: mode === 'login' ? 'Login Failed' : 'Registration Failed',
          description: result.message || 'An unexpected error occurred.',
          variant: 'destructive',
        });
      }
    });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="flex items-center justify-center py-12">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary text-center font-dmSans">
            {mode === 'login' ? 'Welcome Back!' : 'Create Your Account'}
          </CardTitle>
          <CardDescription className="text-center text-muted-foreground">
            {mode === 'login' ? 'Log in to access your dashboard.' : 'Sign up to get started with MarketMaestro.'}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="you@example.com" required disabled={isPending} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  required
                  disabled={isPending}
                  className="pr-10" 
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={togglePasswordVisibility}
                  disabled={isPending}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === 'login' ? 'Login' : 'Register'}
            </Button>
            {mode === 'login' && (
              <p className="text-sm text-muted-foreground">
                Don&apos;t have an account?{' '}
                <Button variant="link" asChild className="p-0 h-auto text-primary">
                  <a href="/register">Register</a>
                </Button>
              </p>
            )}
            {mode === 'register' && (
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Button variant="link" asChild className="p-0 h-auto text-primary">
                  <a href="/login">Login</a>
                </Button>
              </p>
            )}
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
