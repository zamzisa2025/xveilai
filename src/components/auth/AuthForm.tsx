
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { AuthResult } from '@/actions/auth';
import { ensureUserProfile } from '@/actions/auth';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';

interface AuthFormProps {
  mode: 'login' | 'register';
  action: (formData: FormData) => Promise<AuthResult>;
  onSuccessRedirect: string; 
}

const GoogleIcon = () => (
  <svg className="w-4 h-4 mr-2" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
    <path fill="none" d="M0 0h48v48H0z"></path>
  </svg>
);


export default function AuthForm({ mode, action, onSuccessRedirect }: AuthFormProps) {
  const router = useRouter(); 
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isGooglePending, startGoogleTransition] = useTransition();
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
        // AuthContext will handle redirect
      } else {
        toast({
          title: mode === 'login' ? 'Login Failed' : 'Registration Failed',
          description: result.message || 'An unexpected error occurred.',
          variant: 'destructive',
        });
      }
    });
  };

  const handleGoogleSignIn = async () => {
    if (!auth) {
        toast({ title: 'Error', description: 'Authentication service is not available.', variant: 'destructive' });
        return;
    }
    const provider = new GoogleAuthProvider();
    startGoogleTransition(async () => {
      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        
        // Ensure a profile document exists for this user in Firestore
        const profileResult = await ensureUserProfile(user.uid);

        if (profileResult.success) {
          toast({
              title: 'Signed In with Google!',
              description: 'Welcome to your dashboard.',
          });
          // AuthContext will handle redirect
        } else {
          // Still a success, but log the profile creation failure
           toast({
              title: 'Signed In with Google!',
              description: 'Could not create your profile document, but you are logged in.',
              variant: 'destructive'
          });
        }
      } catch (error: any) {
          let errorMessage = 'An unexpected error occurred during Google sign-in.';
          if (error.code === 'auth/popup-closed-by-user') {
              errorMessage = 'Sign-in cancelled. The Google sign-in window was closed.';
          } else if (error.code === 'auth/account-exists-with-different-credential') {
              errorMessage = 'An account already exists with this email address. Please sign in using the original method.';
          }
          toast({
              title: 'Google Sign-In Failed',
              description: errorMessage,
              variant: 'destructive',
          });
      }
    });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  
  const anyPending = isPending || isGooglePending;

  return (
    <div className="flex items-center justify-center py-12">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary text-center font-dmSans">
            {mode === 'login' ? 'Welcome Back!' : 'Create Your Account'}
          </CardTitle>
          <CardDescription className="text-center text-muted-foreground">
            {mode === 'login' ? 'Log in to access your dashboard.' : 'Sign up to get started with xveil.ai.'}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="you@example.com" required disabled={anyPending} />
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
                  disabled={anyPending}
                  className="pr-10" 
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={togglePasswordVisibility}
                  disabled={anyPending}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={anyPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === 'login' ? 'Login' : 'Register'}
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>
             <Button variant="outline" type="button" className="w-full" onClick={handleGoogleSignIn} disabled={anyPending}>
                {isGooglePending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <GoogleIcon />
                )}
                Google
            </Button>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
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
