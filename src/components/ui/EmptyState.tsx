import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="py-12 px-6 text-center flex flex-col items-center justify-center bg-white border border-slate-200 rounded-xl">
      <div className="w-11 h-11 rounded-lg bg-[#F5F7FA] border border-slate-200 flex items-center justify-center text-[#102A43] mb-4">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-bold text-[#102A43]">
        {title}
      </h3>
      <p className="mt-1.5 text-sm text-[#718096] max-w-md leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-4 py-2.5 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
