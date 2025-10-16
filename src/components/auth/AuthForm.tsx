'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { AuthResult } from '@/actions/auth';
import { ensureUserProfile, handlePasswordReset } from '@/actions/auth';
import { Loader2, Eye, EyeOff, Home } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import Image from 'next/image';
import Link from 'next/link';

interface AuthFormProps {
  mode: 'login' | 'register';
  action: (formData: FormData) => Promise<AuthResult>;
  onSuccessRedirect: string; 
}

const GoogleIcon = () => (
    <Image src="https://firebasestorage.googleapis.com/v0/b/zamzi-connect.firebasestorage.app/o/google.png?alt=media&token=f03858a2-a035-4354-9388-b4b4553f191b" alt="Google Logo" width={20} height={20} className="w-5 h-5 mr-2" />
);


export default function AuthForm({ mode, action, onSuccessRedirect }: AuthFormProps) {
  const router = useRouter(); 
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isGooglePending, startGoogleTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');


  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await action(formData);
      if (result.success) {
        toast({
          title: mode === 'login' ? 'Login Successful!' : 'Registration Complete!',
          description: result.message || (mode === 'login' ? 'Welcome back!' : 'Please check your email.'),
        });
        // The server action now handles the redirect for login.
        // For registration, we stay on the page to show the success message.
        if (mode === 'register') {
            // No redirect, user should check their email.
        } else if (mode === 'login') {
            // The server action 'handleLogin' will perform the redirect, so we only need to refresh the client state.
            router.refresh();
        }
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
        
        const profileResult = await ensureUserProfile(user.uid, user.email || '');

        if (profileResult.success) {
          toast({
              title: 'Signed In with Google!',
              description: 'Welcome to your dashboard.',
          });
           router.push(onSuccessRedirect);
           router.refresh();
        } else {
           toast({
              title: 'Signed In with Google!',
              description: 'Could not create your profile document, but you are logged in.',
              variant: 'destructive'
          });
           router.push(onSuccessRedirect);
           router.refresh();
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

  const onPasswordReset = async () => {
    startTransition(async () => {
      if (!email) {
          toast({ title: "Email Required", description: "Please enter your email in the login form first.", variant: "destructive" });
          return;
      }
      const result = await handlePasswordReset(email);
      if (result.success) {
        toast({ title: "Check your email", description: result.message });
      } else {
        toast({ title: "Error", description: result.message, variant: "destructive" });
      }
    });
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  
  const anyPending = isPending || isGooglePending;

  return (
    <div className="flex items-center justify-center py-12">
      <Card className="w-full max-w-md shadow-xl relative">
          <Button variant="ghost" asChild className="absolute top-4 left-4 text-muted-foreground hover:text-primary">
              <Link href="/">
                  <Home className="w-4 h-4 mr-2"/>
                  Home
              </Link>
          </Button>
        <CardHeader className="pt-16">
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
              <Input id="email" name="email" type="email" placeholder="you@example.com" required disabled={anyPending} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {mode === 'login' && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                       <Button type="button" variant="link" className="p-0 h-auto text-xs text-primary">Forgot Password?</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Reset Your Password</AlertDialogTitle>
                        <AlertDialogDescription>
                          We will send a password reset link to the email address you entered in the login form: <strong>{email || '...'}</strong>
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={onPasswordReset}>Send Reset Link</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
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