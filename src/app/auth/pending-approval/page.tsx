// src/app/auth/pending-approval/page.tsx
'use client';

import { signOut } from 'next-auth/react';
import { Button } from '@/app/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/app/components/ui/card';
import { Clock, LogOut } from 'lucide-react';

export default function PendingApprovalPage() {
  const handleLogout = async () => {
    await signOut({ callbackUrl: '/auth/login' });
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-warning/15">
              <Clock className="h-8 w-8 text-warning" />
            </div>
            <CardTitle>Approval Pending</CardTitle>
            <CardDescription>
              Your account is awaiting admin approval
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-text-secondary mb-4">
              Thank you for registering! An administrator needs to review and approve your account before you can access the system. You'll receive an email once approved.
            </p>
            <p className="text-xs text-text-tertiary">
              This process typically takes 1-2 business days.
            </p>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}