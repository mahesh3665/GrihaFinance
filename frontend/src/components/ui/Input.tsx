import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  prefixIcon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  suffixAction?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, prefixIcon, suffixIcon, suffixAction, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full group">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs sm:text-sm font-semibold text-gf-text mb-1.5 transition-colors duration-200 group-focus-within:text-gf-accent"
          >
            {label}
          </label>
        )}
        <div className="relative rounded-xl shadow-sm transition-transform duration-200 group-focus-within:-translate-y-[1px]">
          {prefixIcon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gf-text-secondary transition-all duration-200 group-focus-within:text-gf-accent group-focus-within:scale-110">
              {prefixIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full text-sm rounded-xl border transition-all duration-200 py-2.5 px-3.5 bg-gf-secondary text-gf-text placeholder:text-gf-text-secondary/75 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 dark:focus:ring-emerald-400/25 focus:border-gf-accent focus:shadow-sm ${
              prefixIcon ? 'pl-10' : ''
            } ${suffixIcon || suffixAction ? 'pr-10' : ''} ${
              error
                ? 'border-gf-error focus:ring-gf-error/25 focus:border-gf-error'
                : 'border-gf-border hover:border-gf-text-secondary/50'
            } ${className}`}
            {...props}
          />
          {suffixIcon && (
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gf-text-secondary transition-colors duration-200 group-focus-within:text-gf-accent">
              {suffixIcon}
            </div>
          )}
          {suffixAction && (
            <div className="absolute inset-y-0 right-0 pr-2 flex items-center">
              {suffixAction}
            </div>
          )}
        </div>
        {error && (
          <p className="mt-1.5 text-xs text-gf-error font-medium animate-alert-enter">
            {error}
          </p>
        )}
        {helperText && !error && <p className="mt-1 text-xs text-gf-text-secondary">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
