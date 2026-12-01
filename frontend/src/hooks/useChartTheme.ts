import { useMemo, createElement } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Provides theme-synchronized color tokens for Recharts components so gridlines,
 * axes, tooltips, and series maintain crisp contrast in both light and dark themes.
 */
export function useChartTheme() {
  const { isDark } = useTheme();

  return useMemo(
    () => ({
      isDark,
      plotContainerClass:
        'rounded-xl bg-gf-bg/70 dark:bg-gf-secondary/80 border border-gf-border/70 p-2.5 sm:p-3 transition-colors duration-200',
      gridStroke: isDark ? '#293548' : '#E2E8F0',
      axisStroke: isDark ? '#334155' : '#CBD5E1',
      tickColor: isDark ? '#CBD5E1' : '#475569',
      labelColor: isDark ? '#F8FAFC' : '#172033',
      cursorFill: isDark ? 'rgba(148, 163, 184, 0.10)' : 'rgba(15, 23, 42, 0.04)',
      cursorStroke: isDark ? '#64748B' : '#94A3B8',
      tooltipStyle: {
        backgroundColor: isDark ? 'rgba(17, 24, 39, 0.96)' : 'rgba(15, 23, 42, 0.96)',
        backdropFilter: 'blur(10px)',
        borderRadius: '12px',
        color: '#F8FAFC',
        fontSize: '12px',
        padding: '10px 14px',
        border: isDark ? '1px solid rgba(59, 76, 102, 0.9)' : '1px solid rgba(255, 255, 255, 0.14)',
        boxShadow: 'var(--gf-shadow-elevated)',
      },
      tooltipLabelStyle: {
        color: '#F8FAFC',
        fontWeight: 700,
        marginBottom: '4px',
      },
      tooltipItemStyle: {
        color: '#E2E8F0',
        fontWeight: 600,
        paddingTop: '1px',
        paddingBottom: '1px',
      },
      accent: isDark ? '#10B981' : '#059669',
      accentHover: isDark ? '#059669' : '#047857',
      success: isDark ? '#22C55E' : '#16A34A',
      warning: '#F59E0B',
      error: isDark ? '#F87171' : '#F43F5E',
      neutralSeries: isDark ? '#94A3B8' : '#1E293B',
      dotStroke: isDark ? '#111827' : '#FFFFFF',
      pieStroke: isDark ? '#111827' : '#FFFFFF',
      piePalette: isDark
        ? ['#10B981', '#38BDF8', '#F59E0B', '#A78BFA', '#F87171', '#94A3B8', '#2DD4BF', '#FB923C']
        : ['#059669', '#0284C7', '#D97706', '#7C3AED', '#E11D48', '#4B5563', '#0D9488', '#EA580C'],
    }),
    [isDark]
  );
}

/**
 * Renders readable slice percentage labels around donut/pie charts in both themes.
 */
export function renderPiePercentLabel(
  props: {
    cx?: number;
    cy?: number;
    midAngle?: number;
    outerRadius?: number;
    percent?: number;
  },
  fillColor: string
) {
  const { cx = 0, cy = 0, midAngle = 0, outerRadius = 0, percent = 0 } = props;
  if (percent < 0.06) return null;

  const RADIAN = Math.PI / 180;
  const radius = outerRadius + 15;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return createElement(
    'text',
    {
      x,
      y,
      fill: fillColor,
      textAnchor: x >= cx ? 'start' : 'end',
      dominantBaseline: 'central',
      fontSize: 11,
      fontWeight: 700,
    },
    `${Math.round(percent * 100)}%`
  );
}
