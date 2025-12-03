'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useState } from 'react';
import { Menu } from '@headlessui/react';
import { 
  LucideMenu, 
  LucideUser, 
  LucideLogOut, 
  LucideLogIn,
  LucideUserPlus,
  LucideChevronDown,
  LucideHome,
  LucideFileText,
  LucideBarChart3,
  LucideSettings
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Don't show navbar on login/signup pages
  if (pathname === '/auth/login' || pathname === '/auth/signup') return null;

  return (
    <nav className="bg-bg-elevated border-b border-border shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left side: Logo & Navigation */}
          <div className="flex items-center">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 text-white flex items-center justify-center rounded-xl shadow-md">
                <span className="font-bold text-lg">FM</span>
              </div>
              <div className="hidden md:block">
                <div className="font-display text-xl font-bold text-primary-600">
                  FacultyManagement
                </div>
                <div className="text-xs text-text-tertiary font-medium">
                  SDG Research Platform
                </div>
              </div>
            </Link>
          </div>

          {/* Right side: User/Auth */}
          <div className="flex items-center gap-4">
            {session?.user ? (
              <>
                {/* User Info - Desktop */}
                <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-lg bg-bg-secondary">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={session.user.image || ''} />
                    <AvatarFallback className="bg-primary-500 text-white">
                      {session.user.name?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-sm">
                    <div className="font-semibold text-text-primary">
                      {session.user.name}
                    </div>
                    <div className="text-xs text-text-tertiary">
                      {session.user.role || 'Faculty'}
                    </div>
                  </div>
                </div>

                {/* Desktop Logout */}
                <button
                  onClick={() => signOut({ callbackUrl: '/auth/login' })}
                  className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-error hover:bg-error/10 transition-colors"
                >
                  <LucideLogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                {/* Desktop Auth Buttons */}
                <div className="hidden md:flex items-center gap-2">
                  <Link
                    href="/auth/login"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
                  >
                    <LucideLogIn className="w-4 h-4" />
                    Login
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="flex items-center gap-2 btn-primary px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    <LucideUserPlus className="w-4 h-4" />
                    Sign Up
                  </Link>
                </div>
              </>
            )}

            {/* Mobile Menu Button */}
            <Menu as="div" className="md:hidden relative">
              <Menu.Button className="p-2 rounded-lg hover:bg-bg-secondary transition-colors">
                {session?.user ? (
                  <div className="flex items-center gap-2">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={session.user.image || ''} />
                      <AvatarFallback className="bg-primary-500 text-white">
                        {session.user.name?.[0]?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <LucideChevronDown className="w-4 h-4 text-text-tertiary" />
                  </div>
                ) : (
                  <LucideMenu className="w-6 h-6 text-primary-600" />
                )}
              </Menu.Button>

              <Menu.Items className="absolute right-0 mt-2 w-64 bg-bg-elevated border border-border rounded-xl shadow-lg py-2 z-50 divide-y divide-border">

                {/* User/Auth Section */}
                <div className="px-2 py-2">
                  {session?.user ? (
                    <>
                      <div className="px-3 py-2 mb-2">
                        <div className="font-semibold text-text-primary">
                          {session.user.name}
                        </div>
                        <div className="text-xs text-text-tertiary">
                          {session.user.email}
                        </div>
                      </div>
                      <Menu.Item>
                        {({ active }: { active: boolean }) => (
                          <button
                            onClick={() => signOut({ callbackUrl: '/auth/login' })}
                            className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm ${
                              active ? 'bg-error/10' : ''
                            } text-error`}
                          >
                            <LucideLogOut className="w-4 h-4" />
                            Logout
                          </button>
                        )}
                      </Menu.Item>
                    </>
                  ) : (
                    <>
                      <Menu.Item>
                        {({ active }: { active: boolean }) => (
                          <Link
                            href="/auth/login"
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${
                              active ? 'bg-primary-50 dark:bg-primary-900/30' : ''
                            }`}
                          >
                            <LucideLogIn className="w-4 h-4" />
                            Login
                          </Link>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }: { active: boolean }) => (
                          <Link
                            href="/auth/signup"
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm btn-primary ${
                              active ? 'opacity-90' : ''
                            }`}
                          >
                            <LucideUserPlus className="w-4 h-4" />
                            Sign Up
                          </Link>
                        )}
                      </Menu.Item>
                    </>
                  )}
                </div>
              </Menu.Items>
            </Menu>
          </div>
        </div>
      </div>
    </nav>
  );
}