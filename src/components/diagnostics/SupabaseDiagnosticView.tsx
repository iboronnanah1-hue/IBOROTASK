import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import {
  DiagnosticCheckItem,
  SupabaseDiagnosticReport,
  runSupabaseDiagnostics,
} from '../../lib/supabaseConnection';

interface SupabaseDiagnosticViewProps {
  onReturnToApp: () => void;
}

const DiagnosticRow: React.FC<{
  label: string;
  item: DiagnosticCheckItem;
}> = ({ label, item }) => {
  const passed = item.status === 'PASS';
  return (
    <div className="py-4 flex items-start justify-between gap-4 border-b border-slate-200 last:border-b-0">
      <div className="space-y-1">
        <div className="font-display text-sm font-bold text-[#102A43]">
          {label}
        </div>
        <p className="text-xs text-[#718096] leading-relaxed">{item.detail}</p>
      </div>
      <span
        className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold shrink-0 ${
          passed ? 'text-[#0D9668]' : 'text-red-700'
        }`}
      >
        {passed ? (
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
        ) : (
          <XCircle className="w-4 h-4" aria-hidden="true" />
        )}
        <span>{item.status}</span>
      </span>
    </div>
  );
};

export const SupabaseDiagnosticView: React.FC<SupabaseDiagnosticViewProps> = ({
  onReturnToApp,
}) => {
  const [report, setReport] = useState<SupabaseDiagnosticReport | null>(null);
  const [running, setRunning] = useState(true);

  const runChecks = async () => {
    setRunning(true);
    const result = await runSupabaseDiagnostics();
    setReport(result);
    setRunning(false);
  };

  useEffect(() => {
    void runChecks();
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#243447] flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="font-display text-xl font-bold text-[#102A43]">
              IBOROTASK Supabase Connection Diagnostic
            </h1>
            <p className="text-xs text-[#718096] mt-1">
              Temporary read-only verification · No credentials or API keys
              displayed
            </p>
          </div>
          <button
            type="button"
            onClick={() => void runChecks()}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#102A43] hover:border-[#0D9668] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${running ? 'animate-spin' : ''}`} />
            <span>{running ? 'Checking...' : 'Re-run'}</span>
          </button>
        </div>

        {report ? (
          <div>
            <DiagnosticRow
              label="Configuration"
              item={report.configuration}
            />
            <DiagnosticRow
              label="Supabase client initialization"
              item={report.clientInitialization}
            />
            <DiagnosticRow label="Auth endpoint" item={report.authEndpoint} />
            <DiagnosticRow label="REST API" item={report.restApi} />
            <p className="mt-4 text-[11px] font-mono text-[#718096]">
              Checked at: {report.checkedAt}
            </p>
          </div>
        ) : (
          <div className="py-10 text-center text-sm text-[#718096]">
            Running Supabase endpoint diagnostics...
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onReturnToApp}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102A43] hover:text-[#0D9668] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to IBOROTASK</span>
          </button>
        </div>
      </div>
    </div>
  );
};
