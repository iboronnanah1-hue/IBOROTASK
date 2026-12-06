import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';

interface PublicNavbarProps {
  isAuthenticated?: boolean;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenDashboard?: () => void;
  onLogout?: () => void;
  onNavigateHome: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Task Categories', href: '#task-pricing' },
  { label: 'For Workers', href: '#for-workers' },
  { label: 'For Advertisers', href: '#for-advertisers' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact Us', href: '#contact' },
];

export const PublicNavbar: React.FC<PublicNavbarProps> = ({
  isAuthenticated = false,
  onOpenAuth,
  onOpenDashboard,
  onLogout,
  onNavigateHome,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <BrandLogo onClick={onNavigateHome} />

        {/* Zone 2: Clean single-line text links */}
        <nav
          className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#243447]"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#0D9668] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Auth Actions + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={onLogout}
                className="hidden sm:inline-flex px-3.5 py-2 text-sm font-semibold text-[#102A43] hover:text-[#0D9668] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Out
              </button>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Dashboard
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="hidden sm:inline-flex px-3.5 py-2 text-sm font-semibold text-[#102A43] hover:text-[#0D9668] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Register
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-[#102A43] hover:bg-[#F5F7FA] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#243447] hover:bg-[#F5F7FA] hover:text-[#0D9668] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:hidden gap-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout?.();
                }}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-200 text-sm font-semibold text-[#102A43]"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login');
                }}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-200 text-sm font-semibold text-[#102A43]"
              >
                Login
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
