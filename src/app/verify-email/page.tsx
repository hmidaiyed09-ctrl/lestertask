
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { ArrowLeft, MailCheck, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function VerifyEmailPage() {
    const { user, sendVerificationEmail, logOut } = useAuth();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    // Periodically check verification status
    useEffect(() => {
        const interval = setInterval(async () => {
            if (user && !user.emailVerified) {
                await user.reload();
            } else if (user?.emailVerified) {
                clearInterval(interval);
                // The AuthProvider will handle the redirect
            }
        }, 5000); // Check every 5 seconds

        return () => clearInterval(interval);
    }, [user]);
    
    // Cooldown timer effect
    useEffect(() => {
        if (resendCooldown > 0) {
            const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendCooldown]);

    const handleResendEmail = async () => {
        if (resendCooldown > 0) return;
        
        setIsLoading(true);
        try {
            await sendVerificationEmail();
            toast({
                title: 'Verification Email Sent',
                description: 'A new verification link has been sent to your email address.',
            });
            setResendCooldown(60); // Start 60-second cooldown
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error Sending Email',
                description: error.message,
            });
            setResendCooldown(0); // Reset cooldown on error
        }
        setIsLoading(false);
    };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4 animate-slideInUp">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <CardTitle className="text-2xl">Check Your Email</CardTitle>
          <CardDescription>
            We've sent a verification link to <span className="font-semibold text-primary">{user?.email}</span>. Please click the link to continue.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-6">
            <MailCheck className="mx-auto h-16 w-16 text-primary" />
            
            <Alert>
              <AlertTitle>Didn't receive the email?</AlertTitle>
              <AlertDescription>
                Please check your spam or junk mail folder. It can sometimes take a few minutes to arrive.
              </AlertDescription>
            </Alert>
            
            <p className="text-muted-foreground text-sm">Waiting for verification... This page will automatically redirect once you've verified your email.</p>
            
            <Button onClick={handleResendEmail} disabled={isLoading || resendCooldown > 0} className="w-full">
                {isLoading && <Loader2 className="mr-2 animate-spin" />}
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Verification Email'}
            </Button>
            
            <div className="mt-6 text-center text-sm text-muted-foreground">
                Wrong account?{' '}
                <Button variant="link" className="p-0 h-auto" onClick={logOut}>
                    Sign Out
                </Button>
            </div>
        </CardContent>
        <CardFooter className="justify-center">
          <Button variant="ghost" asChild>
            <Link href="/login">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Login
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
