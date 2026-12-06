import React, { useState } from 'react';
import {
  LogOut,
  LucideIcon,
  Menu,
  X,
  ArrowLeft,
} from 'lucide-react';
import { AccountRole } from '../../types/database';
import { BrandLogo } from '../ui/BrandLogo';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface DashboardShellProps {
  role: AccountRole;
  userName: string;
  userEmail: string;
  navItems: SidebarNavItem[];
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onNavigatePublic: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const ROLE_LABELS: Record<AccountRole, string> = {
  [AccountRole.WORKER]: 'Worker Account',
  [AccountRole.ADVERTISER]: 'Advertiser Account',
  [AccountRole.ADMIN]: 'Admin Account',
};

export const DashboardShell: React.FC<DashboardShellProps> = ({
  role,
  userName,
  userEmail,
  navItems,
  activeTab,
  onSelectTab,
  onNavigatePublic,
  onLogout,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeNav = navItems.find((item) => item.id === activeTab) || navItems[0];

  const renderNavList = () => (
    <nav className="space-y-1 px-3" aria-label="Dashboard Navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.id === activeTab;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectTab(item.id);
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isActive
                ? 'bg-[#0D9668] text-white font-semibold'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] text-[#243447]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#102A43] text-white border-r border-slate-800">
        <div className="h-16 px-5 flex items-center border-b border-white/10">
          <BrandLogo variant="light" onClick={onNavigatePublic} />
        </div>

        <div className="px-5 py-4 border-b border-white/10">
          <p className="text-[11px] font-semibold text-[#0D9668]">
            {ROLE_LABELS[role]}
          </p>
          <p className="text-sm font-semibold text-white truncate mt-0.5">
            {userName}
          </p>
          <p className="text-xs text-slate-400 truncate">{userEmail}</p>
        </div>

        <div className="flex-1 overflow-y-auto py-4">{renderNavList()}</div>

        <div className="p-4 border-t border-white/10 space-y-3">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Collapsible Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Drawer"
        >
          <div
            className="fixed inset-0 bg-[#102A43]/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#102A43] text-white flex flex-col h-full z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <BrandLogo variant="light" onClick={onNavigatePublic} />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:bg-white/10 cursor-pointer"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-4 border-b border-white/10">
              <p className="text-[11px] font-semibold text-[#0D9668]">
                {ROLE_LABELS[role]}
              </p>
              <p className="text-sm font-semibold text-white truncate mt-0.5">
                {userName}
              </p>
              <p className="text-xs text-slate-400 truncate">{userEmail}</p>
            </div>

            <div className="flex-1 overflow-y-auto py-4">{renderNavList()}</div>

            <div className="p-4 border-t border-white/10 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-[#102A43] hover:bg-[#F5F7FA] shrink-0 cursor-pointer"
              aria-label="Open navigation sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#718096] truncate">
                <span>{ROLE_LABELS[role]}</span>
                <span aria-hidden="true">/</span>
                <span className="font-semibold text-[#102A43] truncate">
                  {activeNav?.label}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-block text-xs text-[#718096]">
              Verified Supabase Session
            </span>
            <button
              type="button"
              onClick={onNavigatePublic}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#102A43] hover:border-[#0D9668] hover:text-[#0D9668] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
