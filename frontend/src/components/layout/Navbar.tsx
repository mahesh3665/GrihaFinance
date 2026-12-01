import React, { useEffect, useRef, useState } from 'react';
import {
  Landmark,
  PlusCircle,
  LogOut,
  UserCheck,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';
import { ThemeToggle } from '../ui/ThemeToggle';

export type NavTab = 'dashboard' | 'budget' | 'reports' | 'goals' | 'schemes' | 'planning';

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenAddExpense: () => void;
  onOpenAuth: () => void;
}

const TAB_META: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Household Overview',
    subtitle: 'Real-time cash flow, budgets & upcoming bills',
  },
  budget: {
    title: 'Budget & Spends',
    subtitle: 'Category limits, alerts & transaction records',
  },
  reports: {
    title: 'Reports & Analytics',
    subtitle: 'Trend lines, date-range cash flow & category insights',
  },
  goals: {
    title: 'Savings Goals',
    subtitle: 'Milestones, deposits & completion projections',
  },
  schemes: {
    title: 'Government Schemes',
    subtitle: 'Educational welfare directory & household bookmarks',
  },
  planning: {
    title: 'Financial Planning',
    subtitle: '50/30/20 breakdown & emergency fund calculator',
  },
};

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onOpenAddExpense,
  onOpenAuth,
}) => {
  const { user, isAuthenticated, logout, loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const meta = TAB_META[activeTab];

  const handleDemoReload = async () => {
    setUserMenuOpen(false);
    try {
      await loginAsDemo();
      showToast('success', 'Demo household workspace reloaded.');
    } catch {
      showToast('error', 'Failed to reload demo household.');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-gf-secondary/90 backdrop-blur-md border-b border-gf-border transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Mobile/Tablet Logo (<lg) */}
          <div className="flex items-center gap-3 lg:hidden min-w-0">
            <button
              onClick={() => onTabChange('dashboard')}
              className="flex items-center gap-2.5 text-left group focus:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-gf-accent flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-extrabold tracking-tight text-gf-text font-sans">
                    Griha<span className="text-gf-accent">Finance</span>
                  </span>
                </div>
                <p className="text-[10px] font-medium text-gf-text-secondary hidden sm:block">
                  {meta.title}
                </p>
              </div>
            </button>
          </div>

          {/* Desktop Active View Context (lg+) */}
          <div className="hidden lg:flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
            <div key={activeTab} className="animate-fade-in min-w-0 w-full">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-sm font-extrabold text-gf-text tracking-tight whitespace-nowrap shrink-0">
                  {meta.title}
                </h2>
                <span className="w-1 h-1 rounded-full bg-gf-border shrink-0 hidden xl:inline-block" />
                <p className="text-xs text-gf-text-secondary font-medium truncate hidden xl:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />

            {isAuthenticated && (
              <Button
                variant="primary"
                size="sm"
                icon={<PlusCircle className="w-4 h-4" />}
                onClick={onOpenAddExpense}
                className="hidden sm:inline-flex"
              >
                Add Spend
              </Button>
            )}

            {isAuthenticated && user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-gf-border bg-gf-card hover:bg-gf-muted transition-all duration-150 text-left active:scale-[0.98]"
                >
                  <div className="w-7 h-7 rounded-lg bg-navy-900 dark:bg-gf-accent/20 text-white dark:text-emerald-300 font-bold flex items-center justify-center text-xs">
                    {user.name.charAt(0)}
                  </div>
                  <div className="hidden md:block leading-tight pr-1">
                    <p className="text-xs font-bold text-gf-text truncate max-w-[140px]">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-gf-accent font-semibold">
                      Household Admin
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-gf-text-secondary hidden sm:block transition-transform duration-200 ${
                      userMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Animated Dropdown Menu */}
                <div
                  role="menu"
                  aria-hidden={!userMenuOpen}
                  className={`absolute right-0 mt-2 w-56 rounded-2xl bg-gf-card dark:bg-gf-elevated shadow-elevated border border-gf-border py-2 z-50 origin-top-right transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    userMenuOpen
                      ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 scale-95 -translate-y-1.5 pointer-events-none'
                  }`}
                >
                  <div className="px-4 py-2.5 border-b border-gf-border">
                    <p className="text-xs text-gf-text-secondary font-medium">Signed in as</p>
                    <p className="text-sm font-bold text-gf-text truncate">{user.email}</p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 rounded-md">
                      <UserCheck className="w-3 h-3" /> Household Active
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleDemoReload}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-gf-text hover:bg-gf-muted transition-colors flex items-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Reload Demo Household Data
                    </button>
                  </div>

                  <div className="border-t border-gf-border pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={loginAsDemo}>
                  Demo Mode
                </Button>
                <Button variant="primary" size="sm" onClick={onOpenAuth}>
                  Sign In
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
