import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  badge,
  actions,
}) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-200/80">
    <div className="space-y-1">
      <div className="flex items-center gap-2.5 flex-wrap">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
        {badge && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/70">
            {badge}
          </span>
        )}
      </div>
      {description && <p className="text-sm text-slate-500">{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
  </div>
);

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: React.ReactNode;
  tone?: 'default' | 'teal' | 'emerald' | 'amber' | 'rose';
}

const TONE_MAP = {
  default: {
    card: 'bg-white border-slate-200/90',
    icon: 'bg-slate-100 text-slate-600',
    value: 'text-slate-900',
  },
  teal: {
    card: 'bg-white border-teal-200/80',
    icon: 'bg-teal-50 text-teal-700',
    value: 'text-teal-700',
  },
  emerald: {
    card: 'bg-white border-emerald-200/80',
    icon: 'bg-emerald-50 text-emerald-700',
    value: 'text-emerald-700',
  },
  amber: {
    card: 'bg-white border-amber-200/80',
    icon: 'bg-amber-50 text-amber-700',
    value: 'text-amber-700',
  },
  rose: {
    card: 'bg-white border-rose-200/80',
    icon: 'bg-rose-50 text-rose-700',
    value: 'text-rose-700',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  tone = 'default',
}) => {
  const styles = TONE_MAP[tone];
  return (
    <div className={`rounded-xl border p-5 shadow-sm transition-colors ${styles.card}`}>
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-xs font-semibold text-slate-500">{title}</span>
        {icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${styles.icon}`}>
            {icon}
          </div>
        )}
      </div>
      <div className={`text-xl sm:text-2xl font-bold tracking-tight tabular-nums ${styles.value}`}>
        {value}
      </div>
      {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
    </div>
  );
};
