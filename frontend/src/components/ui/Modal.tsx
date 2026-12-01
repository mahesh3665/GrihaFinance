import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'md',
}) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let closeTimer: number | undefined;
    let rafId: number | undefined;

    if (isOpen) {
      setShouldRender(true);
      rafId = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
    } else {
      setIsVisible(false);
      closeTimer = window.setTimeout(() => {
        setShouldRender(false);
      }, 200);
    }

    return () => {
      if (closeTimer) window.clearTimeout(closeTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!shouldRender) return null;

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      <div className="flex min-h-screen items-center justify-center p-4 text-center sm:p-0">
        {/* Animated Backdrop */}
        <div
          className={`fixed inset-0 bg-navy-950/60 dark:bg-[#050811]/80 backdrop-blur-sm transition-opacity duration-200 ease-out ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={onClose}
        />

        {/* Animated Modal Dialog Card */}
        <div
          className={`relative transform overflow-hidden rounded-2xl bg-gf-card dark:bg-gf-elevated text-gf-text text-left shadow-elevated transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] sm:my-8 w-full ${
            maxWidthClasses[maxWidth]
          } border border-gf-border z-10 ${
            isVisible
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-3 scale-95'
          }`}
        >
          <div className="flex items-center justify-between border-b border-gf-border px-6 py-4 bg-gf-card dark:bg-gf-elevated">
            <div>
              <h3 className="text-lg font-bold text-gf-text">{title}</h3>
              {description && <p className="text-xs text-gf-text-secondary mt-0.5">{description}</p>}
            </div>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-gf-text-secondary hover:bg-gf-muted hover:text-gf-text transition-all duration-150 hover:rotate-90 active:scale-90"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
};
