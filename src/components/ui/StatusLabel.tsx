import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  PauseCircle,
  XCircle,
} from 'lucide-react';

export type StatusTone =
  | 'success'
  | 'pending'
  | 'danger'
  | 'paused'
  | 'neutral';

interface StatusLabelProps {
  label: string;
  tone: StatusTone;
}

export const StatusLabel: React.FC<StatusLabelProps> = ({ label, tone }) => {
  const config: Record<
    StatusTone,
    { text: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    success: { text: 'text-[#0D9668]', Icon: CheckCircle2 },
    pending: { text: 'text-amber-700', Icon: Clock },
    danger: { text: 'text-red-700', Icon: XCircle },
    paused: { text: 'text-slate-600', Icon: PauseCircle },
    neutral: { text: 'text-[#718096]', Icon: AlertCircle },
  };

  const { text, Icon } = config[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${text}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
