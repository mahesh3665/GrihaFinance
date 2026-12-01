import React from 'react';
import {
  Home,
  ShoppingBasket,
  Zap,
  HeartPulse,
  GraduationCap,
  Car,
  Sparkles,
  PiggyBank,
  Briefcase,
  TrendingUp,
  CreditCard,
  Wallet,
  Building2,
  Landmark,
} from 'lucide-react';

interface CategoryVisual {
  icon: React.ReactNode;
  bgClass: string;
  textClass: string;
}

export function getCategoryVisual(category: string, type?: 'INCOME' | 'EXPENSE'): CategoryVisual {
  switch (category) {
    case 'Housing & Rent':
    case 'Rental Income':
      return {
        icon: <Home className="w-4 h-4" />,
        bgClass: 'bg-navy-50 border-navy-200/70 dark:bg-slate-500/15 dark:border-slate-500/30',
        textClass: 'text-navy-700 dark:text-slate-200',
      };
    case 'Groceries & Essentials':
      return {
        icon: <ShoppingBasket className="w-4 h-4" />,
        bgClass: 'bg-emerald-50 border-emerald-200/70 dark:bg-emerald-500/15 dark:border-emerald-500/30',
        textClass: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'Utilities & Bills':
      return {
        icon: <Zap className="w-4 h-4" />,
        bgClass: 'bg-amber-50 border-amber-200/70 dark:bg-amber-500/15 dark:border-amber-500/30',
        textClass: 'text-amber-700 dark:text-amber-300',
      };
    case 'Healthcare & Medical':
      return {
        icon: <HeartPulse className="w-4 h-4" />,
        bgClass: 'bg-rose-50 border-rose-200/70 dark:bg-rose-500/15 dark:border-rose-500/30',
        textClass: 'text-rose-700 dark:text-rose-300',
      };
    case 'Education & Children':
      return {
        icon: <GraduationCap className="w-4 h-4" />,
        bgClass: 'bg-sky-50 border-sky-200/70 dark:bg-sky-500/15 dark:border-sky-500/30',
        textClass: 'text-sky-700 dark:text-sky-300',
      };
    case 'Transport & Fuel':
      return {
        icon: <Car className="w-4 h-4" />,
        bgClass: 'bg-slate-100 border-slate-200/80 dark:bg-slate-500/15 dark:border-slate-500/30',
        textClass: 'text-slate-700 dark:text-slate-300',
      };
    case 'Discretionary & Leisure':
    case 'Personal & Clothing':
      return {
        icon: <Sparkles className="w-4 h-4" />,
        bgClass: 'bg-purple-50 border-purple-200/70 dark:bg-purple-500/15 dark:border-purple-500/30',
        textClass: 'text-purple-700 dark:text-purple-300',
      };
    case 'Investment & Savings':
    case 'Investments & Dividends':
      return {
        icon: <PiggyBank className="w-4 h-4" />,
        bgClass: 'bg-emerald-50 border-emerald-200/80 dark:bg-emerald-500/15 dark:border-emerald-500/30',
        textClass: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'Salary':
      return {
        icon: <Briefcase className="w-4 h-4" />,
        bgClass: 'bg-emerald-50 border-emerald-200/80 dark:bg-emerald-500/15 dark:border-emerald-500/30',
        textClass: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'Business & Freelance':
      return {
        icon: <Building2 className="w-4 h-4" />,
        bgClass: 'bg-emerald-50 border-emerald-200/80 dark:bg-emerald-500/15 dark:border-emerald-500/30',
        textClass: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'Pension / Government Transfer':
      return {
        icon: <Landmark className="w-4 h-4" />,
        bgClass: 'bg-emerald-50 border-emerald-200/80 dark:bg-emerald-500/15 dark:border-emerald-500/30',
        textClass: 'text-emerald-700 dark:text-emerald-300',
      };
    default:
      if (type === 'INCOME') {
        return {
          icon: <TrendingUp className="w-4 h-4" />,
          bgClass: 'bg-emerald-50 border-emerald-200/70 dark:bg-emerald-500/15 dark:border-emerald-500/30',
          textClass: 'text-emerald-700 dark:text-emerald-300',
        };
      }
      if (type === 'EXPENSE') {
        return {
          icon: <CreditCard className="w-4 h-4" />,
          bgClass: 'bg-gf-muted border-gf-border',
          textClass: 'text-gf-text-secondary',
        };
      }
      return {
        icon: <Wallet className="w-4 h-4" />,
        bgClass: 'bg-gf-muted border-gf-border',
        textClass: 'text-gf-text-secondary',
      };
  }
}
