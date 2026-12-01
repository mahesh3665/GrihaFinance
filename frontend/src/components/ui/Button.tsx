import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses =
    'group relative overflow-hidden inline-flex items-center justify-center whitespace-nowrap font-semibold rounded-xl transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gf-bg disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 select-none hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-6 py-3 gap-2.5',
  };

  const variantClasses = {
    primary:
      'bg-gf-accent hover:bg-gf-accent-hover text-white shadow-sm hover:shadow-emerald-glow focus:ring-gf-accent',
    secondary:
      'bg-navy-800 hover:bg-navy-900 dark:bg-gf-elevated dark:hover:bg-slate-700 text-white border border-transparent dark:border-gf-border shadow-sm hover:shadow-md focus:ring-navy-500',
    outline:
      'border border-gf-border hover:border-gf-accent/50 bg-gf-card hover:bg-gf-muted text-gf-text hover:shadow-sm focus:ring-gf-accent/50',
    danger:
      'bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 text-white shadow-sm hover:shadow-md focus:ring-rose-500',
    ghost:
      'text-gf-text-secondary hover:text-gf-text hover:bg-gf-muted hover:translate-y-0 focus:ring-gf-border',
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer-slide"
        />
      )}
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        icon && <span className="inline-flex shrink-0 transition-transform duration-200 group-hover:scale-105">{icon}</span>
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </button>
  );
};
