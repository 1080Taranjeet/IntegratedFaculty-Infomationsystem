import { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/app/lib/auth';
import AdminNavbar from './components/AdminNavbar';

interface AdminLayoutProps {
  children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const session = await auth();

  // Check if user is admin
  if (!session?.user || session.user.role !== 'admin') {
    redirect('/auth/login');
  }

  return (
    <div className=" bg-gradient-to-br from-bg-primary to-bg-secondary">
      {/* Security Indicator */}
      <div className="fixed top-4 right-4 z-40">
        <div className="px-3 py-1.5 bg-bg-elevated border border-primary-500/20 rounded-full flex items-center gap-2 shadow-lg">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
          <span className="text-xs font-medium text-text-primary">Admin Mode</span>
          <div className="text-xs text-text-tertiary">• Secure</div>
        </div>
      </div>

      <div className="flex" style={{height:"90vh"}}>
        {/* Sidebar */}
        <AdminNavbar />

        {/* Main Content */}
        <main className="flex-1 overflow-hidden flex flex-col">

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-full">{children}</div>
          </div>

          {/* Footer */}
          <footer className="border-t border-border bg-bg-elevated px-6 py-4">
            <div className="flex items-center justify-between text-sm text-text-tertiary">
              <div>
                <span>© {new Date().getFullYear()} Faculty Management System</span>
                <span className="mx-2">•</span>
                <span>Group 26 - IT Department</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                    />
                  </svg>
                  <span>All data encrypted</span>
                </span>
                <span className="w-1 h-1 bg-text-tertiary rounded-full"></span>
                <span>GDPR Compliant</span>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}