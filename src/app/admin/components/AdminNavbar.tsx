'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LucideLayoutDashboard,
  LucideUsers,
  LucideUserPlus,
  LucideFileSpreadsheet,
  LucideBarChart3,
  LucideKey,
  LucideMail,
  LucideSettings,
  LucideShield,
  LucideChevronLeft,
  LucideChevronRight,
  LucideHome,
  LucideHelpCircle,
  LucideBell,
  LucideFolderTree,
} from 'lucide-react';

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
  badge?: string;
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/admin/dashboard',
    icon: LucideLayoutDashboard,
    description: 'Overview and analytics'
  },
  {
    title: 'User Management',
    href: '/admin/users',
    icon: LucideUsers,
    description: 'Manage all users'
  },
  {
    title: 'Add Single User',
    href: '/admin/users/add',
    icon: LucideUserPlus,
    description: 'Add individual user'
  },
  {
    title: 'Bulk Upload',
    href: '/admin/users/bulk',
    icon: LucideFileSpreadsheet,
    description: 'Upload CSV/Excel files'
  },
  {
    title: 'Profile Management',
    href: '/admin/profiles',
    icon: LucideFolderTree,
    description: 'Manage faculty profiles'
  },
//   {
//     title: 'Statistics',
//     href: '/admin/statistics',
//     icon: LucideBarChart3,
//     description: 'View analytics & reports'
//   },
  {
    title: 'Password Reset',
    href: '/admin/password-reset',
    icon: LucideKey,
    description: 'Reset user passwords'
  },
  {
    title: 'Email Management',
    href: '/admin/email',
    icon: LucideMail,
    description: 'Email templates & bulk'
  },
//   {
//     title: 'System Settings',
//     href: '/admin/settings',
//     icon: LucideSettings,
//     description: 'System configuration'
//   },
//   {
//     title: 'Admin Roles',
//     href: '/admin/roles',
//     icon: LucideShield,
//     description: 'Manage admin permissions'
//   }
];

const secondaryNavItems: NavItem[] = [
  {
    title: 'Back to Home',
    href: '/',
    icon: LucideHome,
    description: 'Return to main site'
  },
  {
    title: 'Help & Support',
    href: '/admin/help',
    icon: LucideHelpCircle,
    description: 'Documentation & support'
  },
  {
    title: 'Notifications',
    href: '/admin/notifications',
    icon: LucideBell,
    description: 'View system alerts'
  }
];

export default function AdminNavbar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      className={`flex flex-col border-r border-border bg-bg-elevated transition-all duration-300 sticky top-0 ${
        isCollapsed ? 'w-[70px]' : 'w-[280px]'
      }`}
      style={{height: '90vh'}}
    >
      {/* Logo & Collapse Toggle */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          {!isCollapsed ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                <LucideShield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-text-primary text-lg">Admin Panel</h2>
                <p className="text-xs text-text-tertiary">Faculty System</p>
              </div>
            </div>
          ) : (
            <div className="mx-auto">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                <LucideShield className="w-6 h-6 text-white" />
              </div>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`p-1.5 rounded-lg border border-border bg-bg-secondary hover:bg-bg-primary transition-colors ${
              isCollapsed && 'absolute bottom-20 left-1/2 -translate-x-1/2'
            }`}
          >
            {isCollapsed ? (
              <LucideChevronRight className="w-4 h-4 text-text-secondary" />
            ) : (
              <LucideChevronLeft className="w-4 h-4 text-text-secondary" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {/* Main Navigation */}
        <div className="space-y-1 mb-6">
          <p
            className={`text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-3 px-3 ${
              isCollapsed ? 'text-center' : ''
            }`}
          >
            {isCollapsed ? '···' : 'Management'}
          </p>

          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 relative group ${
                  isActive
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
                }`}
              >
                <item.icon
                  className={`w-5 h-5 flex-shrink-0 transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-text-tertiary group-hover:text-text-primary'
                  } ${isCollapsed ? 'mx-auto' : 'mr-3'}`}
                />

                {!isCollapsed && (
                  <>
                    <span className="flex-1 truncate">{item.title}</span>
                    {item.badge && (
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-red-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}

                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-2 bg-bg-elevated text-text-primary text-sm rounded-lg shadow-xl border border-border opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap">
                    {item.title}
                    {item.description && (
                      <div className="text-text-tertiary text-xs mt-0.5">{item.description}</div>
                    )}
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* Secondary Navigation */}
        <div className="space-y-1">
          <p
            className={`text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-3 px-3 ${
              isCollapsed ? 'text-center' : ''
            }`}
          >
            {isCollapsed ? '···' : 'Quick Links'}
          </p>

          {secondaryNavItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-secondary-50 text-secondary-600'
                    : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
                }`}
              >
                <item.icon
                  className={`w-5 h-5 flex-shrink-0 ${
                    isActive
                      ? 'text-secondary-600'
                      : 'text-text-tertiary group-hover:text-text-primary'
                  } ${isCollapsed ? 'mx-auto' : 'mr-3'}`}
                />

                {!isCollapsed && (
                  <>
                    <span className="flex-1">{item.title}</span>
                    {item.badge && (
                      <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-warning text-white">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}