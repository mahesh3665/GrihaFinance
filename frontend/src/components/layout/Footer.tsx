import React from 'react';
import { Landmark, ShieldAlert, ExternalLink, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gf-secondary border-t border-gf-border mt-20 pb-20 lg:pb-12 text-gf-text-secondary transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gf-accent flex items-center justify-center text-white">
                <Landmark className="w-4 h-4" />
              </div>
              <span className="text-base font-extrabold text-gf-text">
                Griha<span className="text-gf-accent">Finance</span>
              </span>
            </div>
            <p className="text-xs text-gf-text-secondary leading-relaxed">
              A private, thoughtful household finance management companion designed to help families balance budgets, achieve milestones, and discover beneficial government schemes.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gf-text mb-3">
              Official Portals & Resources
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://www.myscheme.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-gf-text-secondary hover:text-gf-accent transition-colors"
                >
                  myScheme National Platform <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmay-urban.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-gf-text-secondary hover:text-gf-accent transition-colors"
                >
                  Pradhan Mantri Awas Yojana <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmjay.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-gf-text-secondary hover:text-gf-accent transition-colors"
                >
                  Ayushman Bharat PM-JAY <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmsuryaghar.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-gf-text-secondary hover:text-gf-accent transition-colors"
                >
                  PM Surya Ghar: Muft Bijli <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 text-xs text-amber-950 dark:text-amber-100">
              <div className="flex items-center gap-1.5 font-bold mb-1 text-amber-900 dark:text-amber-300">
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                Educational Prototype Notice
              </div>
              <p className="leading-relaxed text-[11px] text-amber-900/90 dark:text-amber-200/85">
                GrihaFinance does not connect to banks or government systems without explicit API configurations. All scheme data is provided for informational and educational discovery. Please verify eligibility rules directly on official government portals.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-gf-border flex flex-col sm:flex-row items-center justify-between text-xs text-gf-text-secondary gap-3">
          <p>© {new Date().getFullYear()} GrihaFinance. Household Financial Planning & Budgeting.</p>
          <p className="flex items-center gap-1">
            Built with care for household financial security <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};
