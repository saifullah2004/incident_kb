'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from 'src/app/actions/auth';
import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  PlusCircle,
  History,
  LogOut,
  Menu,
  X,
  User as UserIcon,
  FileEdit
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: any;
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  user: {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'user';
  };
}

export default function DashboardLayout({ children, user }: DashboardLayoutProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Define navigation items based on role
  const adminNavigation: NavItem[] = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'User Management', href: '/admin/users', icon: Users },
    { name: 'All Reports', href: '/admin/reports', icon: ShieldAlert },
    { name: 'Activity Log', href: '/admin/activity-log', icon: History },
  ];

  const userNavigation: NavItem[] = [
    { name: 'My Dashboard', href: '/user/dashboard', icon: LayoutDashboard },
    { name: 'Knowledge Feed', href: '/user/reports', icon: ShieldAlert },
    { name: 'Log New Incident', href: '/user/reports/new', icon: PlusCircle },
    { name: 'Draft Reports', href: '/user/reports/drafts', icon: FileEdit },
  ];

  const navigation = user.role === 'admin' ? adminNavigation : userNavigation;

  const isNavItemActive = (itemHref: string) => {
    if (pathname === itemHref) return true;
    if (!pathname.startsWith(itemHref + '/')) return false;
    return !navigation.some(
      (other: NavItem) =>
        other.href !== itemHref &&
        (pathname === other.href || pathname.startsWith(other.href + '/')) &&
        other.href.length > itemHref.length
    );
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200/80 shadow-sm z-20">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          {/* Logo Section */}
          <div className="flex items-center justify-center flex-shrink-0 px-2 mb-5 pb-3 border-b border-slate-100/80">
            <img src="/logo.png" alt="Inotech Solution Incident Report" className="h-20 w-full object-contain" />
          </div>

          {/* User Profile Section */}
          <div className="px-4 py-3 mx-4 rounded-xl bg-slate-100/70 border border-slate-200/60 mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                <UserIcon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-slate-800">{user.name}</p>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase mt-0.5 ${
                  user.role === 'admin' 
                    ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                    : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                }`}>
                  {user.role}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-4 space-y-1">
            {navigation.map((item) => {
              const isActive = isNavItemActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all gap-3 ${
                    isActive
                      ? 'bg-orange-50 text-orange-700 font-semibold border-l-4 border-orange-600 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-orange-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout button */}
        <div className="flex-shrink-0 flex p-4 border-t border-slate-200/80">
          <form action={logoutAction} className="w-full">
            <button
              type="submit"
              className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 md:pl-64 h-full relative z-10">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between h-16 px-4 bg-white border-b border-slate-200 shadow-xs">
          <div className="flex items-center">
            <img src="/logo.png" alt="Inotech Solution Incident Report" className="h-11 w-auto max-w-[200px] object-contain" />
          </div>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-slate-600 hover:text-slate-900 focus:outline-none"
          >
            <Menu className="h-6 w-6" />
          </button>
        </header>

        {/* Main Content Section */}
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden focus:outline-none p-4 md:p-8 bg-slate-50">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Menu overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          {/* Overlay backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r border-slate-200 shadow-2xl">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full text-white bg-slate-800"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
              <div className="flex-shrink-0 flex items-center justify-center px-4 mb-6">
                <img src="/logo.png" alt="Inotech Solution Incident Report" className="h-14 w-full object-contain" />
              </div>

              {/* User Profile */}
              <div className="px-4 py-3 mx-4 rounded-xl bg-slate-100 border border-slate-200 mb-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                    <UserIcon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate text-slate-900">{user.name}</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase mt-0.5 ${
                      user.role === 'admin' 
                        ? 'bg-rose-100 text-rose-700' 
                        : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {user.role}
                    </span>
                  </div>
                </div>
              </div>

              <nav className="px-2 space-y-1">
                {navigation.map((item) => {
                  const isActive = isNavItemActive(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`group flex items-center px-4 py-3 text-base font-medium rounded-xl transition-all gap-3 ${
                        isActive
                          ? 'bg-orange-50 text-orange-700 font-semibold border-l-4 border-orange-600'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="h-5 w-5 text-slate-500" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex-shrink-0 flex p-4 border-t border-slate-200">
              <form action={logoutAction} className="w-full">
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 px-4 py-3 text-base font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
