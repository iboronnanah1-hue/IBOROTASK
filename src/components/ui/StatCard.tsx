import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  helperText?: string;
  icon?: LucideIcon;
  accent?: 'navy' | 'emerald' | 'neutral';
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  helperText,
  icon: Icon,
  accent = 'neutral',
}) => {
  const iconTone =
    accent === 'emerald'
      ? 'bg-[#0D9668]/10 text-[#0D9668]'
      : accent === 'navy'
        ? 'bg-[#102A43]/10 text-[#102A43]'
        : 'bg-slate-100 text-[#243447]';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3 transition-colors duration-150 hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-[#718096] leading-snug">
          {label}
        </span>
        {Icon && (
          <span
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <div>
        <div className="font-display text-2xl font-bold text-[#102A43] tabular-nums tracking-tight">
          {value}
        </div>
        {helperText && (
          <p className="mt-1 text-xs text-[#718096] leading-relaxed">
            {helperText}
          </p>
        )}
      </div>
    </div>
  );
};
