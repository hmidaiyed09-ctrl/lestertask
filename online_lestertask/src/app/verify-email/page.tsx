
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
    const [isVerified, setIsVerified] = useState(false);

    // Periodically check verification status
    useEffect(() => {
        const interval = setInterval(async () => {
            if (user && !user.emailVerified) {
                await user.reload();
            } else if (user?.emailVerified && !isVerified) {
                setIsVerified(true);
                toast({
                    title: '✅ Email Verified!',
                    description: 'Your email has been successfully verified. Redirecting to dashboard...',
                });
                clearInterval(interval);
                // The AuthProvider will handle the redirect
            }
        }, 5000); // Check every 5 seconds

        return () => clearInterval(interval);
    }, [user, isVerified, toast]);
    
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

    const handleBackToLogin = () => {
        // Sign out the user first, then redirect to login
        logOut();
    };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4 animate-slideInUp">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo />
          </div>
          <CardTitle className="text-2xl flex items-center justify-center gap-2">
            {isVerified ? '✅ Email Verified!' : '📧 Check Your Email'}
          </CardTitle>
          <CardDescription>
            {isVerified ? (
              <span className="text-green-600 font-medium">Great! Your email has been verified. Redirecting you to the dashboard...</span>
            ) : (
              <>We've sent a verification link to <span className="font-semibold text-primary">{user?.email}</span>. Please click the link to continue.</>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-6">
            <MailCheck className="mx-auto h-16 w-16 text-primary" />
            
            <Alert className="border-orange-200 bg-orange-50 text-orange-800">
              <MailCheck className="h-4 w-4" />
              <AlertTitle>📧 Check Your Spam Folder!</AlertTitle>
              <AlertDescription className="space-y-2">
                <p>Verification emails often end up in <strong>spam/junk folders</strong>.</p>
                <p>Please check:</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Spam/Junk folder</li>
                  <li>Promotions tab (Gmail)</li>
                  <li>All Mail folder</li>
                </ul>
                <p className="text-xs mt-2">💡 <strong>Tip:</strong> Mark our emails as "Not Spam" to receive future emails in your inbox.</p>
              </AlertDescription>
            </Alert>
            
            <div className="space-y-3">
              <p className="text-muted-foreground text-sm">Waiting for verification... This page will automatically redirect once you've verified your email.</p>
              <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
                🕰️ <strong>Still waiting?</strong> It can take up to 5 minutes for emails to arrive. The page checks every 5 seconds for verification.
              </div>
            </div>
            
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
          <Button variant="ghost" onClick={handleBackToLogin}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Login
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
