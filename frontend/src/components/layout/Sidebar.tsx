import React, { useState } from 'react';
import {
  LayoutDashboard,
  Wallet,
  BarChart3,
  Target,
  Landmark,
  Compass,
  PlusCircle,
  LogOut,
  Sparkles,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { NavTab } from './Navbar';

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenAddExpense: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  onOpenAddExpense,
}) => {
  const { user, logout, loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const [collapsed, setCollapsed] = useState(false);

  const navItems: Array<{ id: NavTab; label: string; subtitle: string; icon: React.ReactNode }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      subtitle: 'Cash flow overview',
      icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
    },
    {
      id: 'budget',
      label: 'Budget & Spends',
      subtitle: 'Limits & transactions',
      icon: <Wallet className="w-[18px] h-[18px]" />,
    },
    {
      id: 'reports',
      label: 'Reports & Analytics',
      subtitle: 'Trends & breakdowns',
      icon: <BarChart3 className="w-[18px] h-[18px]" />,
    },
    {
      id: 'goals',
      label: 'Savings Goals',
      subtitle: 'Targets & projections',
      icon: <Target className="w-[18px] h-[18px]" />,
    },
    {
      id: 'schemes',
      label: 'Govt. Schemes',
      subtitle: 'Welfare directory',
      icon: <Landmark className="w-[18px] h-[18px]" />,
    },
    {
      id: 'planning',
      label: 'Financial Planning',
      subtitle: '50/30/20 & buffer',
      icon: <Compass className="w-[18px] h-[18px]" />,
    },
  ];

  const handleReloadDemo = async () => {
    try {
      await loginAsDemo();
      showToast('success', 'Demo household workspace reloaded.');
    } catch {
      showToast('error', 'Failed to reload demo workspace.');
    }
  };

  return (
    <aside
      className={`hidden lg:flex lg:flex-col shrink-0 bg-navy-950 dark:bg-gf-secondary text-white border-r border-navy-800/80 dark:border-gf-border sticky top-0 h-screen select-none relative overflow-hidden transition-[width,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        collapsed ? 'lg:w-20' : 'lg:w-64 xl:w-72'
      }`}
    >
      {/* Subtle emerald ambient corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl transition-opacity duration-500"
      />

      {/* Brand Header */}
      <div className={`relative z-10 pt-5 pb-4 border-b border-white/[0.07] ${collapsed ? 'px-3' : 'px-5'}`}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2'}`}>
          <button
            onClick={() => onTabChange('dashboard')}
            className={`flex items-center gap-3 text-left group focus:outline-none ${collapsed ? 'justify-center' : 'min-w-0 flex-1'}`}
            title="GrihaFinance Dashboard"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/25 ring-1 ring-white/15 shrink-0 transition-transform duration-200 group-hover:scale-105">
              <Landmark className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0 animate-fade-in">
                <span className="text-lg font-extrabold tracking-tight text-white block truncate">
                  Griha<span className="text-emerald-400">Finance</span>
                </span>
                <p className="text-[11px] text-navy-300 font-medium truncate">
                  Household Workspace
                </p>
              </div>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="p-1.5 rounded-lg text-navy-400 hover:text-white hover:bg-white/[0.08] transition-all duration-150 active:scale-95"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="mt-3 w-full flex items-center justify-center p-1.5 rounded-lg text-navy-400 hover:text-white hover:bg-white/[0.08] transition-all duration-150 active:scale-95"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        {/* Primary Sidebar CTA */}
        <button
          onClick={onOpenAddExpense}
          title="Add Expense / Income"
          className={`mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gf-accent hover:bg-gf-accent-hover text-white text-sm font-semibold shadow-md shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-navy-950 ${
            collapsed ? 'px-2' : 'px-4'
          }`}
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="truncate animate-fade-in">Add Expense / Income</span>}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="relative z-10 flex-1 px-3 py-5 space-y-1.5 overflow-y-auto" aria-label="Main navigation">
        {!collapsed && (
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-navy-400 animate-fade-in">
            Household Menu
          </p>
        )}

        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative w-full flex items-center rounded-xl text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus:ring-2 focus:ring-emerald-500/50 active:scale-[0.99] ${
                collapsed ? 'justify-center px-2 py-3' : 'gap-3 px-3.5 py-2.5'
              } ${
                isActive
                  ? 'bg-emerald-500/15 dark:bg-emerald-500/20 text-white border border-emerald-400/35 shadow-[inset_0_0_18px_rgba(16,185,129,0.10)]'
                  : 'text-navy-300 dark:text-gf-text-secondary hover:text-white hover:bg-white/[0.06] dark:hover:bg-gf-elevated/70 border border-transparent hover:border-white/[0.06]'
              }`}
            >
              {/* Animated Active Indicator Bar */}
              <span
                aria-hidden="true"
                className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-400 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? 'opacity-100 scale-y-100 shadow-[0_0_10px_rgba(52,211,153,0.6)]'
                    : 'opacity-0 scale-y-0 group-hover:opacity-50 group-hover:scale-y-50'
                }`}
              />

              <span
                className={`shrink-0 transition-all duration-200 ease-out ${
                  isActive
                    ? 'text-emerald-400 scale-105'
                    : 'text-navy-400 dark:text-slate-400 group-hover:text-emerald-300 group-hover:scale-110'
                }`}
              >
                {item.icon}
              </span>

              {!collapsed && (
                <div className="min-w-0 flex-1 transition-transform duration-200 ease-out group-hover:translate-x-0.5">
                  <p className={`text-sm font-semibold leading-tight truncate transition-colors duration-200 ${isActive ? 'text-white' : 'text-navy-100 dark:text-slate-200 group-hover:text-white'}`}>
                    {item.label}
                  </p>
                  <p className={`text-[11px] truncate mt-0.5 transition-colors duration-200 ${isActive ? 'text-emerald-200/85' : 'text-navy-400 dark:text-slate-400 group-hover:text-navy-200'}`}>
                    {item.subtitle}
                  </p>
                </div>
              )}

              {!collapsed && isActive && (
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-fade-in"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Household Profile & Actions */}
      <div className="relative z-10 p-3 border-t border-white/[0.07] dark:border-gf-border bg-navy-900/50 dark:bg-gf-bg/50 space-y-2.5">
        {user && (
          <div
            className={`flex items-center rounded-xl bg-white/[0.04] dark:bg-gf-card/90 border border-white/[0.06] dark:border-gf-border ${
              collapsed ? 'justify-center p-1.5' : 'gap-2.5 px-2.5 py-2'
            }`}
            title={collapsed ? `${user.name} (${user.email})` : undefined}
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-bold flex items-center justify-center text-sm shrink-0">
              {user.name.charAt(0)}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1 animate-fade-in">
                <p className="text-xs font-bold text-white truncate">{user.name}</p>
                <p className="text-[11px] text-navy-300 truncate">{user.email}</p>
              </div>
            )}
          </div>
        )}

        <div className={`grid gap-1.5 ${collapsed ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <button
            onClick={handleReloadDemo}
            className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-semibold text-navy-200 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] transition-all duration-150 active:scale-[0.98]"
            title="Reload Demo Household Data"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            {!collapsed && <span>Demo Data</span>}
          </button>
          <button
            onClick={logout}
            className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-semibold text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 transition-all duration-150 active:scale-[0.98]"
            title="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>

        {!collapsed && (
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-navy-400 pt-0.5">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Encrypted Private Session</span>
          </div>
        )}
      </div>
    </aside>
  );
};
