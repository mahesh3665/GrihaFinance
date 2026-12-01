import React from 'react';
import { Landmark, ShieldCheck, PieChart, Target, CheckCircle2 } from 'lucide-react';
import { AuthForm } from './AuthForm';
import { ThemeToggle } from '../ui/ThemeToggle';

interface AuthPageProps {
  onAuthStart?: () => void;
  onAuthComplete?: () => void;
  onAuthError?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  onAuthStart,
  onAuthComplete,
  onAuthError,
}) => {
  const highlights = [
    {
      icon: <PieChart className="w-4 h-4 text-gf-accent" />,
      title: 'Calm Monthly Budgeting',
      desc: 'Track income, essentials, and category alerts before limits are crossed.',
    },
    {
      icon: <Target className="w-4 h-4 text-gf-accent" />,
      title: 'Goal Milestones & Projections',
      desc: 'Forecast completion dates for education, home upgrades, and emergency reserves.',
    },
    {
      icon: <CheckCircle2 className="w-4 h-4 text-gf-accent" />,
      title: 'Government Schemes Directory',
      desc: 'Explore educational summaries and official portals for household welfare programs.',
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-gf-bg dark:bg-[#0B1120] text-gf-text flex flex-col justify-between transition-colors duration-300 selection:bg-gf-accent/20 selection:text-gf-accent">
      {/* Soft Layered Fintech Gradient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(5,150,105,0.12),_transparent_52%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.1),_transparent_52%)] dark:bg-[radial-gradient(ellipse_at_top_left,_rgba(16,185,129,0.22),_transparent_52%),radial-gradient(ellipse_at_bottom_right,_rgba(5,150,105,0.18),_transparent_52%),radial-gradient(circle_at_center,_rgba(30,41,59,0.6),_transparent_75%)]"
      />

      {/* Subtle Architectural Grid Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-fintech-grid opacity-75 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_85%)]"
      />

      {/* Subtle Animated Floating Ambient Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/15 blur-3xl animate-float-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 w-[28rem] h-[28rem] rounded-full bg-emerald-400/10 blur-3xl animate-float-reverse"
      />

      {/* Top Bar with Theme Switcher */}
      <div className="relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 flex justify-end">
        <ThemeToggle />
      </div>

      {/* Main Content Wrapper */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Animated Logo & Value Narrative */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            {/* Animated Logo Entrance */}
            <div className="inline-flex items-center gap-3 animate-logo-enter">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25 ring-1 ring-white/20">
                <Landmark className="w-6 h-6" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gf-text">
                    Griha<span className="text-gf-accent">Finance</span>
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                    Household
                  </span>
                </div>
                <p className="text-xs text-gf-text-secondary font-medium">
                  Budgets, Savings Goals & Financial Planning
                </p>
              </div>
            </div>

            {/* Editorial Fintech Headline */}
            <div className="space-y-3 animate-fade-up" style={{ animationDelay: '80ms' }}>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight leading-[1.15] text-gf-text">
                Clarity and calm for your{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-emerald-500 dark:from-emerald-300 dark:to-emerald-500">
                  household finances.
                </span>
              </h1>
              <p className="text-sm sm:text-base text-gf-text-secondary max-w-lg mx-auto lg:mx-0 leading-relaxed">
                Organize monthly family budgets, plan emergency buffers with the 50/30/20 framework, and discover relevant welfare schemes in one serene workspace.
              </p>
            </div>

            {/* Feature Highlights (Visible on md+ for clean mobile density) */}
            <div
              className="hidden sm:grid grid-cols-1 gap-3 max-w-lg mx-auto lg:mx-0 animate-fade-up"
              style={{ animationDelay: '150ms' }}
            >
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-gf-card/85 dark:bg-white/[0.04] border border-gf-border dark:border-white/[0.08] shadow-subtle backdrop-blur-sm text-left transition-colors duration-200 hover:bg-gf-card dark:hover:bg-white/[0.07]"
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center shrink-0 mt-0.5">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gf-text">{item.title}</h3>
                    <p className="text-xs text-gf-text-secondary leading-relaxed mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Theme-aware Elevated Login / Registration Card */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto lg:ml-auto lg:mr-0">
            <div className="bg-gf-card dark:bg-gf-elevated text-gf-text rounded-3xl p-6 sm:p-8 shadow-elevated dark:shadow-auth-card border border-gf-border animate-auth-card-enter transition-colors duration-200">
              <AuthForm
                onAuthStart={onAuthStart}
                onAuthComplete={onAuthComplete}
                onAuthError={onAuthError}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Subtle Bottom Transparency Bar */}
      <footer className="relative z-10 py-4 px-4 text-center text-[11px] text-gf-text-secondary border-t border-gf-border/70">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-gf-accent" />
            GrihaFinance never accesses bank credentials or external government logins.
          </span>
          <span>© {new Date().getFullYear()} GrihaFinance Household Companion</span>
        </div>
      </footer>
    </div>
  );
};
