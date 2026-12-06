import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  LayoutDashboard,
  Lock,
  Search,
  Settings,
  Shield,
  Users,
  Wallet,
} from 'lucide-react';
import {
  INITIAL_TASK_PRICE_NGN,
  TASK_CATEGORIES,
  formatNaira,
} from '../../data/pricingCatalog';
import {
  AccountRole,
  AdminAuditLog,
  AdvertiserCampaign,
  CampaignStatus,
  DepositRecord,
  LedgerEntry,
  PlatformUser,
  TaskServicePriceItem,
  WithdrawalRecord,
} from '../../types/database';
import { EmptyState } from '../ui/EmptyState';
import { PriceListSection } from '../ui/PriceListSection';
import { StatCard } from '../ui/StatCard';
import { StatusLabel } from '../ui/StatusLabel';
import { DashboardShell, SidebarNavItem } from './DashboardShell';

interface AdminDashboardProps {
  userName: string;
  userEmail: string;
  workers: PlatformUser[];
  advertisers: PlatformUser[];
  campaigns: AdvertiserCampaign[];
  deposits: DepositRecord[];
  withdrawals: WithdrawalRecord[];
  ledgerEntries: LedgerEntry[];
  priceList: TaskServicePriceItem[];
  auditLogs: AdminAuditLog[];
  onApproveCampaign: (campaignId: string) => void;
  onRejectCampaign: (campaignId: string) => void;
  onSuspendCampaign: (campaignId: string) => void;
  onToggleServiceActive: (serviceId: string) => void;
  onNavigatePublic: () => void;
  onLogout: () => void;
}

const ADMIN_NAV: SidebarNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'workers', label: 'Workers', icon: Users },
  { id: 'advertisers', label: 'Advertisers', icon: Briefcase },
  { id: 'task-management', label: 'Task Management', icon: ClipboardList },
  { id: 'deposits', label: 'Deposits', icon: Wallet },
  { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
  { id: 'financial-ledger', label: 'Financial Ledger', icon: BookOpen },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'pricing-management', label: 'Pricing Management', icon: DollarSign },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  userName,
  userEmail,
  workers,
  advertisers,
  campaigns,
  deposits,
  withdrawals,
  ledgerEntries,
  priceList,
  auditLogs,
  onApproveCampaign,
  onRejectCampaign,
  onSuspendCampaign,
  onToggleServiceActive,
  onNavigatePublic,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [userSearch, setUserSearch] = useState('');
  const [categoryStates, setCategoryStates] = useState(
    TASK_CATEGORIES.map((c) => ({ ...c }))
  );

  const activeTasksCount = campaigns.filter(
    (c) => c.status === CampaignStatus.ACTIVE
  ).length;
  const pendingTaskApprovals = campaigns.filter(
    (c) => c.status === CampaignStatus.PENDING_APPROVAL
  ).length;

  const filteredWorkers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return workers;
    return workers.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [workers, userSearch]);

  const filteredAdvertisers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return advertisers;
    return advertisers.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [advertisers, userSearch]);

  return (
    <DashboardShell
      role={AccountRole.ADMIN}
      userName={userName}
      userEmail={userEmail}
      navItems={ADMIN_NAV}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onNavigatePublic={onNavigatePublic}
      onLogout={onLogout}
    >
      {/* 1. ADMIN OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Platform Administration Overview
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Operational governance, user moderation, task approvals, and
              read-only financial audit overview. Zero fabricated statistics are
              displayed.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Registered Workers"
              value={String(workers.length)}
              helperText="Awaiting live Supabase Auth records"
              icon={Users}
              accent="navy"
            />
            <StatCard
              label="Total Advertisers"
              value={String(advertisers.length)}
              helperText="Awaiting live Supabase Auth records"
              icon={Briefcase}
              accent="navy"
            />
            <StatCard
              label="Active Tasks"
              value={String(activeTasksCount)}
              helperText="Approved live campaigns"
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              label="Pending Task Approvals"
              value={String(pendingTaskApprovals)}
              helperText="Campaigns awaiting moderation"
              icon={Clock}
            />
            <StatCard
              label="Pending Withdrawals"
              value={String(withdrawals.length)}
              helperText="Worker payout queue"
              icon={ArrowUpRight}
            />
            <StatCard
              label="Pending Deposits"
              value={String(deposits.length)}
              helperText="Paystack verification queue"
              icon={Wallet}
            />
            <StatCard
              label="Platform Transaction Activity"
              value={String(ledgerEntries.length)}
              helperText="Immutable ledger entries"
              icon={Activity}
              accent="emerald"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#102A43]">
              Backend Integration Readiness
            </h2>
            <p className="text-sm text-[#718096] leading-relaxed">
              This Admin Console connects directly to Supabase PostgreSQL tables
              and Row Level Security (RLS) policies in the next stage. All counts
              above reflect actual session records (starting at zero) rather
              than fabricated metrics.
            </p>
          </div>
        </div>
      )}

      {/* 2. WORKERS MANAGEMENT */}
      {activeTab === 'workers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#102A43]">
                Worker Account Management
              </h1>
              <p className="text-sm text-[#718096] mt-1">
                Search worker accounts, inspect profiles, review activity, and
                suspend or reactivate accounts.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search workers by name or email..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0D9668]"
              />
            </div>
          </div>

          {filteredWorkers.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No registered worker records yet"
              description="Live worker profiles, bank verification details, account status controls (Suspend / Reactivate), and submission histories will appear here once connected to Supabase Auth."
            />
          ) : null}
        </div>
      )}

      {/* 3. ADVERTISERS MANAGEMENT */}
      {activeTab === 'advertisers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#102A43]">
                Advertiser Account Management
              </h1>
              <p className="text-sm text-[#718096] mt-1">
                Inspect registered advertisers, campaign activity, and account
                moderation status.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search advertisers..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0D9668]"
              />
            </div>
          </div>

          {filteredAdvertisers.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No registered advertiser records yet"
              description="Registered advertiser organizations, wallet funding history, and Suspend / Reactivate controls will populate from PostgreSQL."
            />
          ) : null}
        </div>
      )}

      {/* 4. TASK MANAGEMENT */}
      {activeTab === 'task-management' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Task & Category Moderation
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Approve, reject, or suspend submitted advertiser tasks and manage
              active marketplace categories.
            </p>
          </div>

          {/* Task Categories Control */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#102A43] mb-4">
              Marketplace Task Categories
            </h2>
            <div className="divide-y divide-slate-200">
              {categoryStates.map((cat) => (
                <div
                  key={cat.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#102A43]">
                      {cat.name}
                    </p>
                    <p className="text-xs text-[#718096]">{cat.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCategoryStates((prev) =>
                        prev.map((item) =>
                          item.id === cat.id
                            ? { ...item, active: !item.active }
                            : item
                        )
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                      cat.active
                        ? 'border-[#0D9668] text-[#0D9668] bg-[#0D9668]/5'
                        : 'border-slate-200 text-[#718096]'
                    }`}
                  >
                    {cat.active ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Submitted Tasks Moderation */}
          {campaigns.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No submitted advertiser tasks awaiting moderation"
              description="Tasks created in the Advertiser portal (or submitted in live production) appear here with Approve, Reject, and Suspend actions."
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#F5F7FA]">
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Task Title
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Budget
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Status
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096] text-right">
                        Moderation Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {campaigns.map((cmp) => (
                      <tr key={cmp.id}>
                        <td className="py-3.5 px-4">
                          <div className="text-sm font-semibold text-[#102A43]">
                            {cmp.title}
                          </div>
                          <div className="text-xs text-[#718096]">
                            {cmp.categoryName} · {cmp.workersRequired} workers @{' '}
                            {formatNaira(cmp.pricePerTaskNgn)}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-sm font-bold text-[#102A43] tabular-nums">
                          {formatNaira(cmp.totalBudgetNgn)}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusLabel
                            label={cmp.status.replace('_', ' ')}
                            tone={
                              cmp.status === CampaignStatus.ACTIVE
                                ? 'success'
                                : cmp.status === CampaignStatus.REJECTED ||
                                    cmp.status === CampaignStatus.SUSPENDED
                                  ? 'danger'
                                  : 'pending'
                            }
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onApproveCampaign(cmp.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#0D9668] text-white text-xs font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => onRejectCampaign(cmp.id)}
                            className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => onSuspendCampaign(cmp.id)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-[#243447] text-xs font-semibold cursor-pointer"
                          >
                            Suspend
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. DEPOSITS */}
      {activeTab === 'deposits' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Deposit Management
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Monitor Paystack wallet funding references and verification
              status. Initial preview deposits remain capped at ₦500 or less.
            </p>
          </div>

          {deposits.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="No deposit records in queue"
              description="User deposit requests, Paystack payment references, payment dates, and verification statuses will appear here once backend webhooks are active."
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#F5F7FA]">
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        User
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Payment Reference
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Payment Date
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Verification Status
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096] text-right">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {deposits.map((dep) => (
                      <tr key={dep.id}>
                        <td className="py-3.5 px-4 text-sm font-semibold text-[#102A43]">
                          {dep.userLabel}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#243447]">
                          {dep.reference}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#718096] tabular-nums">
                          {dep.createdAt}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusLabel label="Awaiting Backend" tone="pending" />
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-sm font-bold text-[#102A43] tabular-nums">
                          {formatNaira(dep.amountNgn)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. WITHDRAWALS */}
      {activeTab === 'withdrawals' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Withdrawal Management
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Review worker payout requests, approve valid disbursements, or
              reject with explicit reasons.
            </p>
          </div>
          <EmptyState
            icon={ArrowUpRight}
            title="No pending worker withdrawal requests"
            description="Pending payout requests, destination Nigerian bank details, Approve/Reject actions, and payout status tracking will appear here once connected to Supabase."
          />
        </div>
      )}

      {/* 7. FINANCIAL LEDGER (STRICTLY READ-ONLY) */}
      {activeTab === 'financial-ledger' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#102A43]">
                Financial Ledger
              </h1>
              <p className="text-sm text-[#718096] mt-1">
                Immutable, read-only financial audit record of every platform
                credit and debit.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102A43] bg-white border border-slate-200 px-3 py-2 rounded-lg self-start sm:self-auto">
              <Lock className="w-3.5 h-3.5 text-[#0D9668]" />
              <span>Read-Only Audit Record</span>
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F5F7FA]">
                    <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                      Transaction ID
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                      User ID
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                      Transaction Type
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-[#718096] text-right">
                      Credit Amount
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-[#718096] text-right">
                      Debit Amount
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                      Reference
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                      Transaction Date
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ledgerEntries.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-12 px-4 text-center text-sm text-[#718096]"
                      >
                        No read-only financial ledger entries recorded yet.
                        PostgreSQL triggers and RPC functions will append
                        immutable ledger rows automatically in production.
                      </td>
                    </tr>
                  ) : (
                    ledgerEntries.map((entry) => (
                      <tr key={entry.id} className="border-t border-slate-200">
                        <td className="py-3 px-4 font-mono text-xs">
                          {entry.id}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs">
                          {entry.userId}
                        </td>
                        <td className="py-3 px-4 text-xs font-medium">
                          {entry.transactionType}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-[#0D9668] tabular-nums">
                          {formatNaira(entry.creditAmountNgn, true)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-red-700 tabular-nums">
                          {formatNaira(entry.debitAmountNgn, true)}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs">
                          {entry.reference}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums">
                          {entry.transactionDate}
                        </td>
                        <td className="py-3 px-4 text-xs">{entry.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 8. REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Platform Operational Reports
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Reporting summaries generated strictly from verified PostgreSQL
              records.
            </p>
          </div>
          <EmptyState
            icon={BarChart3}
            title="No live reporting metrics available yet"
            description="Daily task completion volumes, verified deposit totals, and payout reconciliation summaries will compute here once live database transactions begin."
          />
        </div>
      )}

      {/* 9. PRICING MANAGEMENT */}
      {activeTab === 'pricing-management' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#102A43]">
                Task Pricing Management
              </h1>
              <p className="text-sm text-[#718096] mt-1">
                Centralized service catalog priced strictly at{' '}
                <strong className="text-[#0D9668] font-mono tabular-nums">
                  {formatNaira(INITIAL_TASK_PRICE_NGN)}
                </strong>{' '}
                per completed task during initial platform launch.
              </p>
            </div>
            <div className="text-xs font-semibold text-[#102A43] bg-[#F5F7FA] border border-slate-200 px-3.5 py-2 rounded-lg whitespace-nowrap">
              Initial Price Cap: {formatNaira(INITIAL_TASK_PRICE_NGN)} / Task
            </div>
          </div>

          {/* Toggle service availability */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="font-display text-sm font-bold text-[#102A43] mb-3">
              Service Visibility Controls
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {priceList.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => onToggleServiceActive(srv.id)}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 text-left hover:border-[#102A43] transition-colors cursor-pointer"
                >
                  <span className="text-xs font-medium text-[#243447] truncate">
                    {srv.serviceName}
                  </span>
                  <span
                    className={`text-[11px] font-semibold shrink-0 ${
                      srv.active ? 'text-[#0D9668]' : 'text-[#718096]'
                    }`}
                  >
                    {srv.active ? 'Active · ₦20' : 'Hidden'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <PriceListSection services={priceList} compact />
        </div>
      )}

      {/* 10. SETTINGS & ROLE PERMISSIONS */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Admin Settings & Governance
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Platform configuration, role permissions matrix, and
              administrative audit logs.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Shield className="w-4 h-4 text-[#0D9668]" />
                <h2 className="font-display text-base font-bold text-[#102A43]">
                  Role Permissions Matrix
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[#718096]">
                      <th className="py-2.5 pr-4 font-semibold">Capability</th>
                      <th className="py-2.5 px-3 font-semibold">Worker</th>
                      <th className="py-2.5 px-3 font-semibold">Advertiser</th>
                      <th className="py-2.5 pl-3 font-semibold">Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-[#243447]">
                    {[
                      ['Browse & Submit Tasks', 'Yes', 'No', 'Audit Only'],
                      ['Create Campaigns & Review Proof', 'No', 'Yes', 'Moderate'],
                      ['Direct Wallet Balance Edits', 'Blocked', 'Blocked', 'Blocked (RPC Only)'],
                      ['Approve/Reject Withdrawals', 'No', 'No', 'Yes'],
                      ['Inspect Read-Only Financial Ledger', 'Own Only', 'Own Only', 'Full Read-Only'],
                    ].map(([cap, w, adv, adm]) => (
                      <tr key={cap}>
                        <td className="py-2.5 pr-4 font-medium">{cap}</td>
                        <td className="py-2.5 px-3">{w}</td>
                        <td className="py-2.5 px-3">{adv}</td>
                        <td className="py-2.5 pl-3 font-semibold text-[#102A43]">
                          {adm}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#102A43] pb-3 border-b border-slate-200">
                Administrative Activity Logs
              </h2>
              {auditLogs.length === 0 ? (
                <p className="text-sm text-[#718096] py-6 text-center">
                  No administrative actions recorded in this preview session
                  yet.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 text-xs">
                  {auditLogs.map((log) => (
                    <li key={log.id} className="py-2.5 space-y-0.5">
                      <div className="font-semibold text-[#102A43]">
                        {log.action}
                      </div>
                      <div className="text-[#718096]">{log.details}</div>
                      <div className="font-mono text-[11px] text-[#718096]">
                        {log.createdAt}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
