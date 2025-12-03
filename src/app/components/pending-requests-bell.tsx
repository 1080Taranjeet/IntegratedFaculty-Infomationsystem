'use client';

import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { Bell, User, Check, X, Clock, AlertCircle } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent } from '@/app/components/ui/card';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface PendingUser {
  _id: string;
  email: string;
  role: string;
  createdAt: string;
}

export function PendingRequestsBell() {
  const [open, setOpen] = useState(false);
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const router = useRouter();

  // Fetch pending users
  const fetchPendingUsers = async () => {
    try {
      const response = await fetch('/api/users?isApproved=false');
      if (response.ok) {
        const data = await response.json();
        setPendingUsers(data.users || []);
      }
    } catch (error) {
      console.error('Failed to fetch pending users:', error);
    }
  };

  // Poll for updates every 30 seconds
  useEffect(() => {
    fetchPendingUsers();
    const interval = setInterval(fetchPendingUsers, 30000);
    return () => clearInterval(interval);
  }, []);

  // Approve user
  const approveUser = async (userId: string) => {
    setApprovingId(userId);
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isApproved: true }),
      });

      if (response.ok) {
        toast.success('User approved successfully');
        // Remove from list
        setPendingUsers(prev => prev.filter(user => user._id !== userId));
        // Refresh page stats
        router.refresh();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to approve user');
      }
    } catch (error) {
      toast.error('An error occurred');
      console.error('Approve error:', error);
    } finally {
      setApprovingId(null);
    }
  };

  const pendingCount = pendingUsers.length;

  if (pendingCount === 0) {
    return (
      <div className="relative">
        <div className="w-12 h-12 rounded-full bg-bg-secondary flex items-center justify-center cursor-not-allowed opacity-50">
          <Bell className="h-6 w-6 text-text-secondary" />
        </div>
      </div>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="relative w-12 h-12 rounded-full bg-primary-500 hover:bg-primary-600 flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ring-offset-bg-primary">
          <Bell className="h-6 w-6 text-white" />
          <span className="absolute -top-1 -right-1 bg-error text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center animate-pulse">
            {pendingCount}
          </span>
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg max-h-[90vh] overflow-y-auto z-50 p-4">
          <Card className="w-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Bell className="h-6 w-6 text-primary-500" />
                  <h2 className="text-xl font-display font-semibold text-text-primary">
                    Pending Approval Requests
                  </h2>
                </div>
                <Dialog.Close asChild>
                  <button className="rounded-full p-2 hover:bg-bg-secondary transition-colors" aria-label="Close">
                    <X className="h-5 w-5 text-text-secondary" />
                  </button>
                </Dialog.Close>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
                </div>
              ) : pendingUsers.length === 0 ? (
                <div className="text-center py-8">
                  <Check className="h-12 w-12 text-success mx-auto mb-3" />
                  <p className="text-text-secondary">No pending requests</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingUsers.map((user) => (
                    <Card key={user._id} className="p-4 bg-bg-secondary">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <User className="h-4 w-4 text-text-secondary" />
                            <p className="font-medium text-text-primary">{user.email}</p>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
                            <span className="inline-flex items-center gap-1">
                              Role: {user.role}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(user.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <AlertDialog.Root>
                          <AlertDialog.Trigger asChild>
                            <Button size="sm" disabled={approvingId === user._id}>
                              {approvingId === user._id ? (
                                <span className="flex items-center gap-2">
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                  Approving...
                                </span>
                              ) : (
                                <span className="flex items-center gap-2">
                                  <Check className="h-4 w-4" />
                                  Approve
                                </span>
                              )}
                            </Button>
                          </AlertDialog.Trigger>
                          <AlertDialog.Portal>
                            <AlertDialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
                            <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 p-4">
                              <Card className="p-6">
                                <AlertDialog.Title className="text-lg font-display font-semibold text-text-primary mb-2">
                                  Approve User
                                </AlertDialog.Title>
                                <AlertDialog.Description className="text-sm text-text-secondary mb-4">
                                  Are you sure you want to approve {user.email}? This will grant them access to the system.
                                </AlertDialog.Description>
                                <div className="flex justify-end gap-3">
                                  <AlertDialog.Cancel asChild>
                                    <Button variant="outline" size="sm">
                                      Cancel
                                    </Button>
                                  </AlertDialog.Cancel>
                                  <AlertDialog.Action asChild>
                                    <Button size="sm" onClick={() => approveUser(user._id)}>
                                      Approve
                                    </Button>
                                  </AlertDialog.Action>
                                </div>
                              </Card>
                            </AlertDialog.Content>
                          </AlertDialog.Portal>
                        </AlertDialog.Root>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}