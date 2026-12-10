import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  FileText,
  History,
  LayoutDashboard,
  Lock,
  Search,
  Settings,
  User,
  Wallet,
} from 'lucide-react';
import {
  NIGERIAN_BANKS,
  TASK_CATEGORIES,
  formatNaira,
} from '../../data/pricingCatalog';
import {
  AccountRole,
  MarketplaceTask,
  SubmissionStatus,
  TaskCategorySlug,
  TaskSubmission,
  WalletSummary,
  WithdrawalRecord,
} from '../../types/database';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';
import { StatCard } from '../ui/StatCard';
import { StatusLabel } from '../ui/StatusLabel';
import { DashboardShell, SidebarNavItem } from './DashboardShell';

interface WorkerDashboardProps {
  userName: string;
  userEmail: string;
  wallet: WalletSummary;
  availableTasks: MarketplaceTask[];
  submissions: TaskSubmission[];
  withdrawals: WithdrawalRecord[];
  onSubmitTaskProof: (
    task: MarketplaceTask,
    proofSummary: string,
    proofUrl: string
  ) => void;
  onNavigatePublic: () => void;
  onLogout: () => void;
}

const WORKER_NAV: SidebarNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'available-tasks', label: 'Available Tasks', icon: Briefcase },
  { id: 'my-submissions', label: 'My Submissions', icon: ClipboardList },
  { id: 'earnings', label: 'Earnings', icon: Wallet },
  { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
  { id: 'transactions', label: 'Transactions', icon: History },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const WorkerDashboard: React.FC<WorkerDashboardProps> = ({
  userName,
  userEmail,
  wallet,
  availableTasks,
  submissions,
  withdrawals,
  onSubmitTaskProof,
  onNavigatePublic,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TaskCategorySlug>('all');
  const [taskSearch, setTaskSearch] = useState('');
  const [submissionFilter, setSubmissionFilter] = useState<'all' | SubmissionStatus>('all');

  const [detailTask, setDetailTask] = useState<MarketplaceTask | null>(null);
  const [startTask, setStartTask] = useState<MarketplaceTask | null>(null);
  const [proofSummary, setProofSummary] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [proofError, setProofError] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState('');

  // Profile & Withdrawal Form State
  const [profileName, setProfileName] = useState(userName);
  const [bankName, setBankName] = useState<string>(NIGERIAN_BANKS[0]);
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawNotice, setWithdrawNotice] = useState('');

  const [passwordNotice, setPasswordNotice] = useState('');

  const filteredTasks = useMemo(() => {
    return availableTasks.filter((task) => {
      const matchCategory =
        categoryFilter === 'all' || task.categorySlug === categoryFilter;
      const q = taskSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q) ||
        task.categoryName.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [availableTasks, categoryFilter, taskSearch]);

  const filteredSubmissions = useMemo(() => {
    if (submissionFilter === 'all') return submissions;
    return submissions.filter((s) => s.status === submissionFilter);
  }, [submissions, submissionFilter]);

  const approvedCount = submissions.filter(
    (s) => s.status === SubmissionStatus.APPROVED
  ).length;

  const handleOpenStartTask = (task: MarketplaceTask) => {
    setDetailTask(null);
    setStartTask(task);
    setProofSummary('');
    setProofUrl('');
    setProofError('');
  };

  const handleProofSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTask) return;
    setProofError('');
    if (proofSummary.trim().length < 15) {
      setProofError(
        'Please provide detailed completion proof (minimum 15 characters) matching the task requirements.'
      );
      return;
    }
    onSubmitTaskProof(startTask, proofSummary.trim(), proofUrl.trim());
    setStartTask(null);
    setFeedbackBanner(
      `Preview submission recorded for "${startTask.title}". Live reward approval activates when connected to Supabase.`
    );
    setActiveTab('my-submissions');
  };

  const handleWithdrawalAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(withdrawAmount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setWithdrawNotice('Enter a valid withdrawal amount in Nigerian Naira.');
      return;
    }
    if (accountNumber.replace(/\D/g, '').length !== 10 || !accountName.trim()) {
      setWithdrawNotice(
        'Please enter a valid 10-digit Nigerian NUBAN account number and account name.'
      );
      return;
    }
    if (wallet.availableBalanceNgn < numericAmount) {
      setWithdrawNotice(
        `Insufficient Available Balance (${formatNaira(wallet.availableBalanceNgn, true)}). Withdrawals are processed server-side once tasks are approved on the live Supabase backend.`
      );
      return;
    }
  };

  return (
    <DashboardShell
      role={AccountRole.WORKER}
      userName={profileName}
      userEmail={userEmail}
      navItems={WORKER_NAV}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        setFeedbackBanner('');
      }}
      onNavigatePublic={onNavigatePublic}
      onLogout={onLogout}
    >
      {feedbackBanner && (
        <div className="mb-6 bg-[#0D9668]/10 border border-[#0D9668]/25 text-[#102A43] rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-4">
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner('')}
            className="text-xs font-semibold text-[#0D9668] hover:underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 1. DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#102A43]">
                Worker Overview
              </h1>
              <p className="text-sm text-[#718096] mt-1">
                Track your task submissions, verified Naira rewards, and withdrawal status.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('available-tasks')}
              className="px-4 py-2.5 rounded-xl bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Browse Available Tasks
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <StatCard
              label="Available Balance"
              value={formatNaira(wallet.availableBalanceNgn, true)}
              helperText="Ready for Naira withdrawal"
              icon={Wallet}
              accent="emerald"
            />
            <StatCard
              label="Pending Earnings"
              value={formatNaira(wallet.pendingBalanceNgn, true)}
              helperText="Awaiting advertiser review"
              icon={Clock}
              accent="neutral"
            />
            <StatCard
              label="Total Approved Earnings"
              value={formatNaira(wallet.totalApprovedNgn, true)}
              helperText="Lifetime verified payouts"
              icon={CheckCircle2}
              accent="navy"
            />
            <StatCard
              label="Completed Tasks"
              value={String(approvedCount)}
              helperText="Approved task completions"
              icon={ClipboardList}
              accent="neutral"
            />
            <StatCard
              label="Available Tasks"
              value={String(availableTasks.length)}
              helperText="Open marketplace tasks (₦20)"
              icon={Briefcase}
              accent="emerald"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <h2 className="font-display text-base font-bold text-[#102A43]">
                  Recent Task Submissions
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('my-submissions')}
                  className="text-xs font-semibold text-[#0D9668] hover:underline cursor-pointer"
                >
                  View All
                </button>
              </div>
              {submissions.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-semibold text-[#102A43]">
                    No live task submissions yet
                  </p>
                  <p className="text-xs text-[#718096] mt-1 max-w-sm mx-auto">
                    Browse available ₦20 tasks and submit proof to test the
                    submission workflow in preview mode.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {submissions.slice(0, 4).map((sub) => (
                    <div
                      key={sub.id}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#102A43] truncate">
                          {sub.taskTitle}
                        </p>
                        <p className="text-xs text-[#718096]">
                          {sub.categoryName} · {sub.submittedAt}
                        </p>
                      </div>
                      <StatusLabel
                        label={
                          sub.status === SubmissionStatus.APPROVED
                            ? 'Approved'
                            : sub.status === SubmissionStatus.REJECTED
                              ? 'Rejected'
                              : 'Pending Review'
                        }
                        tone={
                          sub.status === SubmissionStatus.APPROVED
                            ? 'success'
                            : sub.status === SubmissionStatus.REJECTED
                              ? 'danger'
                              : 'pending'
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#102A43]">
                Worker Payout Guidelines
              </h2>
              <ul className="space-y-3 text-sm text-[#243447]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9668] mt-0.5 shrink-0" />
                  <span>
                    Every initial marketplace task pays{' '}
                    <strong className="font-mono tabular-nums">₦20</strong> upon
                    advertiser approval.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9668] mt-0.5 shrink-0" />
                  <span>
                    Submit clear, accurate completion proof matching the listed
                    evidence rules.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9668] mt-0.5 shrink-0" />
                  <span>
                    Live wallet balances and Naira bank payouts are verified and
                    executed server-side via PostgreSQL transactions.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 2. AVAILABLE TASKS */}
      {activeTab === 'available-tasks' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#102A43]">
                Available Tasks Marketplace
              </h1>
              <p className="text-sm text-[#718096] mt-1">
                Browse active advertiser tasks with clear instructions and exact
                ₦20 rewards.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                placeholder="Search available tasks..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#0D9668]"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-[#102A43] text-white'
                  : 'text-[#243447] hover:bg-[#F5F7FA]'
              }`}
            >
              All Categories
            </button>
            {TASK_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.slug)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat.slug
                    ? 'bg-[#102A43] text-white'
                    : 'text-[#243447] hover:bg-[#F5F7FA]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {availableTasks.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No tasks available yet. Please check back later."
              description="Approved microtasks published by advertisers will appear here automatically when available."
            />
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching tasks found"
              description="Try clearing your search filter or switching to All Categories."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredTasks.map((task) => (
                <article
                  key={task.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#718096]">
                      <span>{task.categoryName}</span>
                      <span className="font-mono font-bold text-[#0D9668] text-sm tabular-nums">
                        {formatNaira(task.rewardNgn)}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-bold text-[#102A43] leading-snug">
                      {task.title}
                    </h2>

                    <p className="text-sm text-[#243447] leading-relaxed">
                      {task.description}
                    </p>

                    <div className="text-xs text-[#718096] space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span>Estimated time</span>
                        <span className="font-semibold text-[#102A43] tabular-nums">
                          {task.estimatedMinutes} mins
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#102A43]">
                          Requirements:{' '}
                        </span>
                        <span>{task.requirements.join(' · ')}</span>
                      </div>
                      {task.isPreviewListing && (
                        <div className="text-[11px] text-[#718096]">
                          Catalog Preview Listing · Deadline {task.deadline}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setDetailTask(task)}
                      className="py-2.5 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-[#102A43] hover:border-[#102A43] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenStartTask(task)}
                      className="py-2.5 px-3 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Start Task
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. MY SUBMISSIONS */}
      {activeTab === 'my-submissions' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#102A43]">
                My Submissions
              </h1>
              <p className="text-sm text-[#718096] mt-1">
                Review pending, approved, and rejected submissions along with
                advertiser feedback.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: SubmissionStatus.PENDING, label: 'Pending' },
                  { id: SubmissionStatus.APPROVED, label: 'Approved' },
                  { id: SubmissionStatus.REJECTED, label: 'Rejected' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubmissionFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    submissionFilter === tab.id
                      ? 'bg-[#102A43] text-white'
                      : 'text-[#243447] hover:bg-[#F5F7FA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredSubmissions.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No task submissions recorded"
              description="Submitted tasks, review dates, approval status, and any rejection feedback will appear here once you complete tasks."
              actionLabel="Browse Available Tasks"
              onAction={() => setActiveTab('available-tasks')}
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
                        Submitted Date
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Status
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Review Feedback / Rejection Reason
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096] text-right">
                        Reward
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredSubmissions.map((sub) => (
                      <tr key={sub.id} className="hover:bg-[#F5F7FA]/60">
                        <td className="py-3.5 px-4">
                          <div className="text-sm font-semibold text-[#102A43]">
                            {sub.taskTitle}
                          </div>
                          <div className="text-xs text-[#718096]">
                            {sub.categoryName}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#718096] font-mono tabular-nums whitespace-nowrap">
                          {sub.submittedAt}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusLabel
                            label={
                              sub.status === SubmissionStatus.APPROVED
                                ? 'Approved'
                                : sub.status === SubmissionStatus.REJECTED
                                  ? 'Rejected'
                                  : 'Pending'
                            }
                            tone={
                              sub.status === SubmissionStatus.APPROVED
                                ? 'success'
                                : sub.status === SubmissionStatus.REJECTED
                                  ? 'danger'
                                  : 'pending'
                            }
                          />
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#243447] max-w-xs">
                          {sub.rejectionReason ||
                            sub.reviewFeedback ||
                            'Awaiting advertiser verification (preview mode).'}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-sm font-bold text-[#0D9668] tabular-nums whitespace-nowrap">
                          {formatNaira(sub.rewardNgn)}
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

      {/* 4. EARNINGS */}
      {activeTab === 'earnings' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Worker Earnings
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Transparent Naira summary of pending rewards, available balance,
              and approved earnings history.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard
              label="Available Balance"
              value={formatNaira(wallet.availableBalanceNgn, true)}
              helperText="Cleared for withdrawal"
              icon={Wallet}
              accent="emerald"
            />
            <StatCard
              label="Pending Earnings"
              value={formatNaira(wallet.pendingBalanceNgn, true)}
              helperText="Submissions under review"
              icon={Clock}
            />
            <StatCard
              label="Approved Earnings"
              value={formatNaira(wallet.totalApprovedNgn, true)}
              helperText="Total verified rewards"
              icon={CheckCircle2}
              accent="navy"
            />
          </div>

          <EmptyState
            icon={FileText}
            title="No verified earnings history yet"
            description="Your approved ₦20 task reward credits will appear here chronologically once live Supabase verification is connected."
          />
        </div>
      )}

      {/* 5. WITHDRAWALS */}
      {activeTab === 'withdrawals' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Withdrawal Requests
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Request Naira payouts to your verified Nigerian bank account once
              your Available Balance is funded by approved tasks.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleWithdrawalAttempt}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <h2 className="font-display text-base font-bold text-[#102A43]">
                  Request Bank Payout
                </h2>
                <span className="font-mono text-xs font-semibold text-[#0D9668] tabular-nums">
                  Bal: {formatNaira(wallet.availableBalanceNgn, true)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Withdrawal Amount (₦)
                </label>
                <input
                  type="number"
                  min={20}
                  step={20}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="e.g. 200"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0D9668]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Nigerian Bank Name
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D9668]"
                >
                  {NIGERIAN_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Account Number (10-digit NUBAN)
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) =>
                    setAccountNumber(e.target.value.replace(/\D/g, ''))
                  }
                  placeholder="0123456789"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0D9668]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Full name on bank account"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
                />
              </div>

              {withdrawNotice && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 leading-relaxed">
                  {withdrawNotice}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#102A43] hover:bg-[#0B1F33] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Submit Withdrawal Request
              </button>
            </form>

            <div className="lg:col-span-7">
              {withdrawals.length === 0 ? (
                <EmptyState
                  icon={CreditCard}
                  title="No withdrawal requests yet"
                  description="Your payout requests, Nigerian bank destination details, and admin verification statuses will appear here."
                />
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* 6. TRANSACTIONS */}
      {activeTab === 'transactions' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Worker Transactions
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Read-only ledger of reward credits and withdrawal debits for your
              account.
            </p>
          </div>
          <EmptyState
            icon={History}
            title="No ledger transactions recorded"
            description="All approved task reward credits and payout debits will display with transaction references once connected to Supabase."
          />
        </div>
      )}

      {/* 7. PROFILE */}
      {activeTab === 'profile' && (
        <div className="space-y-6 max-w-2xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Worker Profile & Bank Details
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Manage your personal contact information and Nigerian bank account
              for future payouts.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setProfileSaved(true);
            }}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                Registered Email
              </label>
              <input
                type="email"
                value={userEmail}
                readOnly
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-[#F5F7FA] text-sm text-[#718096]"
              />
            </div>

            <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Preferred Payout Bank
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D9668]"
                >
                  {NIGERIAN_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Account Number
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) =>
                    setAccountNumber(e.target.value.replace(/\D/g, ''))
                  }
                  placeholder="10-digit NUBAN"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0D9668]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                Bank Account Name
              </label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Account name matching your bank"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
              />
            </div>

            {profileSaved && (
              <p className="text-xs font-medium text-[#0D9668] bg-[#0D9668]/10 border border-[#0D9668]/20 rounded-lg px-3 py-2">
                Profile preferences updated in local session preview.
              </p>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Save Profile Details
            </button>
          </form>
        </div>
      )}

      {/* 8. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="space-y-6 max-w-2xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Account Security & Settings
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Manage password credentials and account security preferences.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPasswordNotice(
                'Password updates will be handled securely via Supabase Auth reset flows once connected.'
              );
            }}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-[#102A43] pb-3 border-b border-slate-200">
              <Lock className="w-4 h-4 text-[#0D9668]" />
              <h2 className="font-display text-base font-bold">
                Password Management
              </h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  placeholder="Repeat new password"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
                />
              </div>
            </div>

            {passwordNotice && (
              <p className="text-xs text-[#102A43] bg-[#F5F7FA] border border-slate-200 rounded-lg px-3 py-2">
                {passwordNotice}
              </p>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#0B1F33] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Update Password
            </button>
          </form>
        </div>
      )}

      {/* Task Details Modal */}
      <Modal
        open={Boolean(detailTask)}
        onClose={() => setDetailTask(null)}
        title={detailTask?.title || ''}
        subtitle={
          detailTask
            ? `${detailTask.categoryName} · Reward: ${formatNaira(detailTask.rewardNgn)}`
            : ''
        }
      >
        {detailTask && (
          <div className="space-y-5 text-sm text-[#243447]">
            <p className="leading-relaxed">{detailTask.description}</p>

            <div>
              <h3 className="font-display font-bold text-[#102A43] mb-2">
                Step-by-Step Instructions
              </h3>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm">
                {detailTask.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="font-display font-bold text-[#102A43] mb-2">
                Requirements & Evidence Needed
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-[#718096]">
                {detailTask.requirements.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs font-semibold text-[#102A43] bg-[#F5F7FA] border border-slate-200 rounded-lg p-3">
                Required Submission Proof: {detailTask.evidenceRequired}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <div className="text-xs text-[#718096]">
                Reward:{' '}
                <span className="font-mono font-bold text-[#0D9668] text-sm tabular-nums">
                  {formatNaira(detailTask.rewardNgn)}
                </span>{' '}
                · Est. {detailTask.estimatedMinutes} mins
              </div>
              <button
                type="button"
                onClick={() => handleOpenStartTask(detailTask)}
                className="px-4 py-2 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-xs font-semibold cursor-pointer"
              >
                Start Task
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Start Task / Submit Proof Modal */}
      <Modal
        open={Boolean(startTask)}
        onClose={() => setStartTask(null)}
        title="Submit Task Completion Proof"
        subtitle={
          startTask
            ? `${startTask.title} · Reward: ${formatNaira(startTask.rewardNgn)}`
            : ''
        }
      >
        {startTask && (
          <form onSubmit={handleProofSubmit} className="space-y-4">
            <div className="text-xs text-[#243447] bg-[#F5F7FA] border border-slate-200 rounded-lg p-3.5">
              <span className="font-semibold text-[#102A43]">
                Required Evidence:{' '}
              </span>
              {startTask.evidenceRequired}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                Completion Proof Details
              </label>
              <textarea
                rows={4}
                value={proofSummary}
                onChange={(e) => setProofSummary(e.target.value)}
                placeholder="Write your verification notes, handle, or completion summary clearly..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                Reference URL or Username Handle (Optional)
              </label>
              <input
                type="text"
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
                placeholder="https://... or @username"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
              />
            </div>

            {proofError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {proofError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStartTask(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#243447] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-xs font-semibold cursor-pointer"
              >
                Submit Proof (Preview)
              </button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardShell>
  );
};
