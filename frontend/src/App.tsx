import React, { useState } from 'react';
import { Landmark } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar, NavTab } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { Footer } from './components/layout/Footer';
import { DashboardView } from './components/dashboard/DashboardView';
import { BudgetView } from './components/budget/BudgetView';
import { ReportsView } from './components/reports/ReportsView';
import { GoalsView } from './components/goals/GoalsView';
import { SchemesView } from './components/schemes/SchemesView';
import { PlanningView } from './components/planning/PlanningView';
import { TransactionModal } from './components/budget/TransactionModal';
import { GoalModal } from './components/goals/GoalModal';
import { AuthModal } from './components/auth/AuthModal';
import { AuthPage } from './components/auth/AuthPage';

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [authHolding, setAuthHolding] = useState(false);

  // Global modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [addExpenseModalOpen, setAddExpenseModalOpen] = useState(false);
  const [addGoalModalOpen, setAddGoalModalOpen] = useState(false);

  // Trigger smooth data refresh in active views when modals save changes
  const [refreshKey, setRefreshKey] = useState(0);

  const handleDataChanged = () => {
    setRefreshKey((prev) => prev + 1);
  };

  if (isLoading && !authHolding) {
    return (
      <div className="min-h-screen bg-gf-bg flex flex-col items-center justify-center px-4 text-gf-text transition-colors duration-200">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/25 animate-pulse mb-4">
          <Landmark className="w-6 h-6 text-white" />
        </div>
        <p className="text-sm font-semibold text-gf-text-secondary tracking-wide">
          Verifying your GrihaFinance session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || authHolding) {
    return (
      <AuthPage
        onAuthStart={() => setAuthHolding(true)}
        onAuthComplete={() => setAuthHolding(false)}
        onAuthError={() => setAuthHolding(false)}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-gf-bg text-gf-text font-sans transition-colors duration-200 selection:bg-gf-accent/20 selection:text-gf-accent">
      {/* Desktop Dark Navy Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        onOpenAddExpense={() => setAddExpenseModalOpen(true)}
      />

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
          onOpenAddExpense={() => setAddExpenseModalOpen(true)}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div key={activeTab} className="animate-page-enter">
            {activeTab === 'dashboard' && (
              <DashboardView
                refreshTrigger={refreshKey}
                onNavigate={(tab) => setActiveTab(tab)}
                onOpenAddExpense={() => setAddExpenseModalOpen(true)}
                onOpenAddGoal={() => setAddGoalModalOpen(true)}
              />
            )}

            {activeTab === 'budget' && (
              <BudgetView refreshTrigger={refreshKey} />
            )}

            {activeTab === 'reports' && (
              <ReportsView refreshTrigger={refreshKey} />
            )}

            {activeTab === 'goals' && (
              <GoalsView refreshTrigger={refreshKey} />
            )}

            {activeTab === 'schemes' && (
              <SchemesView key={`schemes-${refreshKey}`} />
            )}

            {activeTab === 'planning' && (
              <PlanningView key={`plan-${refreshKey}`} />
            )}
          </div>
        </main>

        <Footer />
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <MobileNav
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        onOpenAddExpense={() => setAddExpenseModalOpen(true)}
      />

      {/* Global Modals */}
      <TransactionModal
        isOpen={addExpenseModalOpen}
        onClose={() => setAddExpenseModalOpen(false)}
        onSuccess={(msg) => {
          handleDataChanged();
          if (msg) showToast('success', msg);
        }}
        defaultType="EXPENSE"
      />

      <GoalModal
        isOpen={addGoalModalOpen}
        onClose={() => setAddGoalModalOpen(false)}
        onSuccess={(msg) => {
          handleDataChanged();
          if (msg) showToast('success', msg);
        }}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
