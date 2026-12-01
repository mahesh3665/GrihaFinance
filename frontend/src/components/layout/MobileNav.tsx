import React from 'react';
import { LayoutDashboard, Wallet, BarChart3, Target, Landmark, Compass, Plus } from 'lucide-react';
import { NavTab } from './Navbar';

interface MobileNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenAddExpense: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeTab,
  onTabChange,
  onOpenAddExpense,
}) => {
  const tabs: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Home', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'budget', label: 'Budget', icon: <Wallet className="w-5 h-5" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'goals', label: 'Goals', icon: <Target className="w-5 h-5" /> },
    { id: 'schemes', label: 'Schemes', icon: <Landmark className="w-5 h-5" /> },
    { id: 'planning', label: 'Plan', icon: <Compass className="w-5 h-5" /> },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-gf-secondary/95 backdrop-blur-md border-t border-gf-border pb-safe transition-colors duration-200 shadow-[0_-8px_24px_rgba(2,6,23,0.18)]"
    >
      <div className="flex items-center justify-around h-16 px-2 relative">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex flex-col items-center justify-center flex-1 py-1.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-90 ${
                isActive ? 'text-gf-accent font-bold' : 'text-gf-text-secondary hover:text-gf-text'
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-0 w-7 h-0.5 rounded-full bg-gf-accent transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? 'opacity-100 scale-x-100 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                    : 'opacity-0 scale-x-0'
                }`}
              />
              <span
                className={`px-2.5 py-0.5 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? '-translate-y-0.5 scale-105 bg-gf-accent/15 text-gf-accent'
                    : 'group-hover:bg-gf-muted/80 group-hover:scale-105'
                }`}
              >
                {tab.icon}
              </span>
              <span
                className={`text-[10px] mt-0.5 tracking-tight transition-all duration-200 ${
                  isActive ? 'text-gf-accent' : 'text-gf-text-secondary group-hover:text-gf-text'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}

        {/* Floating Quick Add Button for Mobile */}
        <button
          onClick={onOpenAddExpense}
          className="group absolute -top-5 right-5 bg-gf-accent hover:bg-gf-accent-hover text-white rounded-full p-3 shadow-lg shadow-emerald-600/30 hover:shadow-emerald-glow-lg hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus:ring-2 focus:ring-gf-accent focus:ring-offset-2 focus:ring-offset-gf-bg"
          aria-label="Add transaction"
        >
          <Plus className="w-6 h-6 transition-transform duration-300 ease-out group-hover:rotate-90" />
        </button>
      </div>
    </nav>
  );
};
