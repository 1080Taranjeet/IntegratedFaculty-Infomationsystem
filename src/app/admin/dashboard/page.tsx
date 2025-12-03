import { redirect } from 'next/navigation';
import { auth } from '@/app/lib/auth';
import { Card, CardTitle, CardDescription, CardContent } from '@/app/components/ui/card';
import { PendingRequestsBell } from '@/app/components/pending-requests-bell';
import { connectDB } from '@/app/lib/db/mongoose';
import User from '@/app/lib/db/models/User';
import { Users, Clock, CheckCircle2, Settings } from 'lucide-react';

export default async function AdminDashboard() {
  const session = await auth();
  
  if (!session?.user || session.user.role !== 'admin') {
    redirect('/auth/login');
  }

  await connectDB();
  
  // Get dashboard stats
  const [totalUsers, pendingUsers, approvedUsers] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isApproved: false }),
    User.countDocuments({ isApproved: true })
  ]);

  return (
    <div className="min-h-screen bg-bg-primary p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-semibold text-text-primary">
              Admin Dashboard
            </h1>
            <p className="text-text-secondary mt-1">
              Manage users and monitor system activity
            </p>
          </div>
          
          {/* Pending Requests Bell - Component with built-in API calls */}
          <PendingRequestsBell />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">Total Users</p>
                  <p className="text-2xl font-bold text-text-primary mt-1">{totalUsers}</p>
                </div>
                <Users className="h-8 w-8 text-primary-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">Pending Approval</p>
                  <p className="text-2xl font-bold text-warning mt-1">{pendingUsers}</p>
                </div>
                <Clock className="h-8 w-8 text-warning" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">Approved Users</p>
                  <p className="text-2xl font-bold text-success mt-1">{approvedUsers}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">System Status</p>
                  <p className="text-2xl font-bold text-success mt-1">Active</p>
                </div>
                <Settings className="h-8 w-8 text-info" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardContent className="p-6">
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system events and user actions</CardDescription>
            <div className="mt-4 space-y-4">
              <div className="text-center text-text-secondary text-sm py-8">
                No recent activity to display
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}