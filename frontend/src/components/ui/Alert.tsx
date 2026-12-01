import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

interface AlertProps {
  type?: 'info' | 'success' | 'warning' | 'danger';
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({
  type = 'info',
  title,
  children,
  action,
  className = '',
}) => {
  const styles = {
    info: {
      bg: 'bg-blue-50/70 border-blue-200 text-blue-950 dark:bg-sky-500/10 dark:border-sky-500/30 dark:text-sky-100',
      icon: <Info className="w-5 h-5 text-blue-600 dark:text-sky-400 shrink-0 mt-0.5" />,
    },
    success: {
      bg: 'bg-emerald-50/70 border-emerald-200 text-emerald-950 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-100',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />,
    },
    warning: {
      bg: 'bg-amber-50/80 border-amber-200 text-amber-950 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-100',
      icon: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />,
    },
    danger: {
      bg: 'bg-rose-50/85 border-rose-200 text-rose-950 dark:bg-rose-500/15 dark:border-rose-400/35 dark:text-rose-100',
      icon: <AlertCircle className="w-5 h-5 text-rose-600 dark:text-gf-error shrink-0 mt-0.5" />,
    },
  };

  const { bg, icon } = styles[type];

  return (
    <div
      role="alert"
      className={`p-4 rounded-xl border flex items-start gap-3.5 animate-alert-enter transition-all duration-200 ${bg} ${className}`}
    >
      {icon}
      <div className="flex-1 text-sm">
        {title && <h4 className="font-bold text-gf-text mb-0.5">{title}</h4>}
        <div className="leading-relaxed text-xs sm:text-sm opacity-95">
          {children}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
