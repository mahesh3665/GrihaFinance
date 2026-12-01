import React, { useEffect, useRef, useState } from 'react';
import { Sun, Moon, Monitor, Check, ChevronDown } from 'lucide-react';
import { ThemeMode, useTheme } from '../../context/ThemeContext';

interface ThemeOption {
  id: ThemeMode;
  label: string;
  shortLabel: string;
  description: string;
  icon: (active: boolean) => React.ReactNode;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'light',
    label: 'Light',
    shortLabel: 'Light',
    description: 'Bright daylight workspace',
    icon: (active) => (
      <Sun
        className={`w-3.5 h-3.5 transition-transform duration-200 ${
          active ? 'text-amber-500 scale-110' : 'text-gf-text-secondary'
        }`}
      />
    ),
  },
  {
    id: 'dark',
    label: 'Dark',
    shortLabel: 'Dark',
    description: 'Deep navy night workspace',
    icon: (active) => (
      <Moon
        className={`w-3.5 h-3.5 transition-transform duration-200 ${
          active ? 'text-emerald-400 scale-110' : 'text-gf-text-secondary'
        }`}
      />
    ),
  },
  {
    id: 'system',
    label: 'System default',
    shortLabel: 'System',
    description: 'Follow device setting',
    icon: (active) => (
      <Monitor
        className={`w-3.5 h-3.5 transition-transform duration-200 ${
          active ? 'text-sky-500 dark:text-sky-400 scale-110' : 'text-gf-text-secondary'
        }`}
      />
    ),
  },
];

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuItemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const currentOption = THEME_OPTIONS.find((opt) => opt.id === theme) || THEME_OPTIONS[2];

  // WAI-ARIA RadioGroup keyboard navigation for Desktop segmented control
  const handleRadioKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % THEME_OPTIONS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + THEME_OPTIONS.length) % THEME_OPTIONS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = THEME_OPTIONS.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      setTheme(THEME_OPTIONS[nextIdx].id);
      radioRefs.current[nextIdx]?.focus();
    }
  };

  // Keyboard navigation for Mobile dropdown menu
  const handleMenuKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      menuItemRefs.current[(idx + 1) % THEME_OPTIONS.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      menuItemRefs.current[(idx - 1 + THEME_OPTIONS.length) % THEME_OPTIONS.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      menuItemRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      menuItemRefs.current[THEME_OPTIONS.length - 1]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setMenuOpen(false);
    }
  };

  return (
    <div className={`inline-flex items-center ${className}`}>
      {/* Desktop Segmented Light / Dark / System Switcher (md+) */}
      <div
        role="radiogroup"
        aria-label="Color theme"
        className="hidden md:inline-flex items-center p-1 rounded-xl bg-gf-muted border border-gf-border shadow-subtle transition-colors duration-200"
      >
        {THEME_OPTIONS.map((opt, idx) => {
          const isActive = theme === opt.id;
          return (
            <button
              key={opt.id}
              ref={(el) => {
                radioRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-label={`Use ${opt.label.toLowerCase()} theme`}
              title={
                opt.id === 'system'
                  ? `System default (currently ${resolvedTheme})`
                  : `${opt.label} theme`
              }
              tabIndex={isActive ? 0 : -1}
              onClick={() => setTheme(opt.id)}
              onKeyDown={(e) => handleRadioKeyDown(e, idx)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gf-accent active:scale-95 ${
                isActive
                  ? 'bg-gf-card text-gf-text shadow-subtle border border-gf-border/70'
                  : 'text-gf-text-secondary hover:text-gf-text border border-transparent'
              }`}
            >
              {opt.icon(isActive)}
              <span>{opt.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Mobile & Compact Tablet Dropdown Switcher (<md) */}
      <div className="md:hidden relative" ref={dropdownRef}>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={`Theme mode: ${currentOption.label}. Open theme menu`}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-gf-border bg-gf-card hover:bg-gf-muted text-gf-text transition-all duration-200 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gf-accent"
        >
          {currentOption.icon(true)}
          <ChevronDown
            className={`w-3 h-3 text-gf-text-secondary transition-transform duration-200 ${
              menuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div
          role="menu"
          aria-label="Choose color theme"
          aria-hidden={!menuOpen}
          className={`absolute right-0 mt-2 w-48 rounded-2xl bg-gf-card dark:bg-gf-elevated border border-gf-border shadow-elevated py-1.5 z-50 origin-top-right transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            menuOpen
              ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 scale-95 -translate-y-1.5 pointer-events-none'
          }`}
        >
          <div className="px-3 py-1.5 border-b border-gf-border/80">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gf-text-secondary">
              Appearance
            </p>
          </div>
          <div className="p-1 space-y-0.5">
            {THEME_OPTIONS.map((opt, idx) => {
              const isActive = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  ref={(el) => {
                    menuItemRefs.current[idx] = el;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={() => {
                    setTheme(opt.id);
                    setMenuOpen(false);
                  }}
                  onKeyDown={(e) => handleMenuKeyDown(e, idx)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gf-accent ${
                    isActive
                      ? 'bg-gf-accent/10 text-gf-text font-bold'
                      : 'text-gf-text-secondary hover:bg-gf-muted hover:text-gf-text font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {opt.icon(isActive)}
                    <span>{opt.label}</span>
                  </span>
                  {isActive && <Check className="w-3.5 h-3.5 text-gf-accent shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
