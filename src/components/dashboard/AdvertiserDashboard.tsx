import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  FilePlus2,
  History,
  Layers,
  LayoutDashboard,
  Lock,
  Megaphone,
  Settings,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import {
  DEPOSIT_PREVIEW_PRESETS_NGN,
  INITIAL_TASK_PRICE_NGN,
  MAX_PREVIEW_DEPOSIT_NGN,
  TASK_CATEGORIES,
  formatNaira,
} from '../../data/pricingCatalog';
import {
  generatePreviewReference,
  validatePreviewDepositAmount,
} from '../../services/marketplaceService';
import {
  AccountRole,
  AdvertiserCampaign,
  CampaignStatus,
  DepositRecord,
  DepositStatus,
  SubmissionStatus,
  TaskCategorySlug,
  TaskServicePriceItem,
  TaskSubmission,
  WalletSummary,
} from '../../types/database';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';
import { StatCard } from '../ui/StatCard';
import { StatusLabel } from '../ui/StatusLabel';
import { DashboardShell, SidebarNavItem } from './DashboardShell';

interface AdvertiserDashboardProps {
  userName: string;
  userEmail: string;
  wallet: WalletSummary;
  priceList: TaskServicePriceItem[];
  campaigns: AdvertiserCampaign[];
  deposits: DepositRecord[];
  submissions: TaskSubmission[];
  onCreatePreviewCampaign: (campaign: AdvertiserCampaign) => void;
  onToggleCampaignPause: (campaignId: string) => void;
  onCreateDepositIntent: (deposit: DepositRecord) => void;
  onReviewSubmission: (
    submissionId: string,
    decision: SubmissionStatus.APPROVED | SubmissionStatus.REJECTED,
    note: string
  ) => void;
  onNavigatePublic: () => void;
  onLogout: () => void;
}

const ADVERTISER_NAV: SidebarNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'fund-wallet', label: 'Fund Wallet', icon: Wallet },
  { id: 'create-task', label: 'Create Task', icon: FilePlus2 },
  { id: 'my-campaigns', label: 'My Campaigns', icon: Megaphone },
  { id: 'review-submissions', label: 'Review Submissions', icon: ClipboardCheck },
  { id: 'spending-history', label: 'Spending History', icon: History },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdvertiserDashboard: React.FC<AdvertiserDashboardProps> = ({
  userName,
  userEmail,
  wallet,
  priceList,
  campaigns,
  deposits,
  submissions,
  onCreatePreviewCampaign,
  onToggleCampaignPause,
  onCreateDepositIntent,
  onReviewSubmission,
  onNavigatePublic,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [banner, setBanner] = useState('');

  // Fund Wallet State (strictly <= ₦500)
  const [depositAmount, setDepositAmount] = useState<string>('200');
  const [depositError, setDepositError] = useState('');
  const [pendingConfirmation, setPendingConfirmation] =
    useState<DepositRecord | null>(null);

  // Create Task Form State
  const [taskTitle, setTaskTitle] = useState('');
  const [categorySlug, setCategorySlug] =
    useState<TaskCategorySlug>('social-media');
  const [serviceId, setServiceId] = useState('srv-sm-1');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [requirements, setRequirements] = useState('');
  const [workersRequired, setWorkersRequired] = useState<string>('10');
  const [deadline, setDeadline] = useState('2026-12-20');
  const [evidenceRequired, setEvidenceRequired] = useState('');
  const [taskFormError, setTaskFormError] = useState('');

  // Campaigns Filter
  const [campaignFilter, setCampaignFilter] = useState<'all' | CampaignStatus>(
    'all'
  );

  // Rejection Reason Modal
  const [rejectTarget, setRejectTarget] = useState<TaskSubmission | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Profile / Settings
  const [orgName, setOrgName] = useState(userName);
  const [profileSaved, setProfileSaved] = useState(false);
  const [securityNotice, setSecurityNotice] = useState('');

  const categoryServices = useMemo(() => {
    return priceList.filter(
      (item) => item.categorySlug === categorySlug && item.active
    );
  }, [priceList, categorySlug]);

  const handleCategoryChange = (slug: TaskCategorySlug) => {
    setCategorySlug(slug);
    const firstMatch = priceList.find(
      (item) => item.categorySlug === slug && item.active
    );
    if (firstMatch) setServiceId(firstMatch.id);
  };

  const selectedService =
    priceList.find((item) => item.id === serviceId) || categoryServices[0];

  const parsedWorkers = Math.max(1, Number(workersRequired) || 0);
  const totalCampaignBudget = parsedWorkers * INITIAL_TASK_PRICE_NGN;

  const activeCampaignCount = campaigns.filter(
    (c) => c.status === CampaignStatus.ACTIVE
  ).length;
  const pendingSubmissionCount = submissions.filter(
    (s) => s.status === SubmissionStatus.PENDING
  ).length;
  const approvedSubmissionCount = submissions.filter(
    (s) => s.status === SubmissionStatus.APPROVED
  ).length;

  const filteredCampaigns = useMemo(() => {
    if (campaignFilter === 'all') return campaigns;
    return campaigns.filter((c) => c.status === campaignFilter);
  }, [campaigns, campaignFilter]);

  const handlePreparePaystackDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    setDepositError('');
    const numeric = Number(depositAmount);
    const validation = validatePreviewDepositAmount(numeric);
    if (!validation.valid) {
      setDepositError(validation.reason || 'Invalid deposit amount.');
      return;
    }

    const previewDeposit: DepositRecord = {
      id: `dep-${Date.now()}`,
      userId: userEmail,
      userLabel: orgName,
      amountNgn: numeric,
      paymentMethod: 'Paystack',
      reference: generatePreviewReference('PAY'),
      status: DepositStatus.AWAITING_BACKEND,
      createdAt: new Date().toISOString().slice(0, 10),
      isPreviewRecord: true,
    };

    setPendingConfirmation(previewDeposit);
  };

  const handleConfirmDepositPreview = () => {
    if (!pendingConfirmation) return;
    onCreateDepositIntent(pendingConfirmation);
    setBanner(
      `Paystack deposit reference ${pendingConfirmation.reference} (${formatNaira(pendingConfirmation.amountNgn)}) queued as Awaiting Backend Integration. No live charge was processed.`
    );
    setPendingConfirmation(null);
  };

  const handleCreateCampaignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTaskFormError('');

    if (taskTitle.trim().length < 5) {
      setTaskFormError('Enter a clear task title (at least 5 characters).');
      return;
    }
    if (description.trim().length < 15) {
      setTaskFormError('Enter a clear task description (at least 15 characters).');
      return;
    }
    if (instructions.trim().length < 10) {
      setTaskFormError('Provide step-by-step instructions for workers.');
      return;
    }
    if (evidenceRequired.trim().length < 5) {
      setTaskFormError('Specify the required submission evidence.');
      return;
    }
    if (!Number.isInteger(parsedWorkers) || parsedWorkers < 1) {
      setTaskFormError('Number of workers required must be at least 1.');
      return;
    }

    const categoryObj = TASK_CATEGORIES.find((c) => c.slug === categorySlug);

    const newCampaign: AdvertiserCampaign = {
      id: `cmp-${Date.now()}`,
      advertiserId: userEmail,
      title: taskTitle.trim(),
      categorySlug,
      categoryName: categoryObj?.name || 'Digital Tasks',
      serviceName: selectedService?.serviceName || 'Standard Task',
      description: description.trim(),
      instructions: instructions.trim(),
      requirements: requirements.trim() || 'Follow instructions accurately',
      evidenceRequired: evidenceRequired.trim(),
      workersRequired: parsedWorkers,
      completedTasks: 0,
      pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
      totalBudgetNgn: totalCampaignBudget,
      deadline,
      status: CampaignStatus.PENDING_APPROVAL,
      createdAt: new Date().toISOString().slice(0, 10),
      isPreviewRecord: true,
    };

    onCreatePreviewCampaign(newCampaign);
    setTaskTitle('');
    setDescription('');
    setInstructions('');
    setRequirements('');
    setEvidenceRequired('');
    setBanner(
      `Preview campaign "${newCampaign.title}" created (${formatNaira(newCampaign.totalBudgetNgn)} calculated budget at ₦20/task). Live publication & wallet escrow require Supabase backend connection.`
    );
    setActiveTab('my-campaigns');
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectReason.trim().length < 5) return;
    onReviewSubmission(
      rejectTarget.id,
      SubmissionStatus.REJECTED,
      rejectReason.trim()
    );
    setRejectTarget(null);
    setRejectReason('');
  };

  return (
    <DashboardShell
      role={AccountRole.ADVERTISER}
      userName={orgName}
      userEmail={userEmail}
      navItems={ADVERTISER_NAV}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        setBanner('');
      }}
      onNavigatePublic={onNavigatePublic}
      onLogout={onLogout}
    >
      {banner && (
        <div className="mb-6 bg-[#102A43]/5 border border-[#102A43]/20 text-[#102A43] rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-4">
          <span>{banner}</span>
          <button
            type="button"
            onClick={() => setBanner('')}
            className="text-xs font-semibold text-[#0D9668] hover:underline shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 1. DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#102A43]">
                Advertiser Overview
              </h1>
              <p className="text-sm text-[#718096] mt-1">
                Manage campaign funding, task launches at ₦20/task, and worker
                submission reviews.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('fund-wallet')}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#102A43] text-[#102A43] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Fund Wallet
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('create-task')}
                className="px-4 py-2.5 rounded-xl bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Create Task
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Available Wallet Balance"
              value={formatNaira(wallet.availableBalanceNgn, true)}
              helperText="Unallocated campaign funds"
              icon={Wallet}
              accent="emerald"
            />
            <StatCard
              label="Reserved Campaign Budget"
              value={formatNaira(wallet.reservedBudgetNgn, true)}
              helperText="Held in campaign escrow"
              icon={Lock}
              accent="navy"
            />
            <StatCard
              label="Active Campaigns"
              value={String(activeCampaignCount)}
              helperText="Currently running tasks"
              icon={Megaphone}
            />
            <StatCard
              label="Total Tasks Created"
              value={String(campaigns.length)}
              helperText="Preview & live campaigns"
              icon={Layers}
            />
            <StatCard
              label="Pending Submissions"
              value={String(pendingSubmissionCount)}
              helperText="Awaiting your review"
              icon={Clock}
            />
            <StatCard
              label="Approved Submissions"
              value={String(approvedSubmissionCount)}
              helperText="Verified completions"
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              label="Campaign Spending"
              value={formatNaira(wallet.totalSpentNgn, true)}
              helperText="Total approved payout spend"
              icon={CreditCard}
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#102A43]">
                Standard Initial Campaign Rate: ₦20 per Task
              </h2>
              <p className="text-sm text-[#718096] mt-1">
                Every new task created during the initial rollout uses the
                standardized ₦20 per-completion pricing across all 5 categories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('create-task')}
              className="px-4 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#0B1F33] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Launch Campaign
            </button>
          </div>
        </div>
      )}

      {/* 2. FUND WALLET (STRICT <= ₦500 DISPLAY LIMIT) */}
      {activeTab === 'fund-wallet' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Fund Advertiser Wallet
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Prepare a Nigerian Naira deposit via Paystack. Initial frontend
              deposit examples and preview amounts are capped at{' '}
              <strong className="text-[#102A43] font-mono tabular-nums">
                {formatNaira(MAX_PREVIEW_DEPOSIT_NGN)}
              </strong>{' '}
              or less.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-base font-bold text-[#102A43]">
                    Paystack Wallet Deposit
                  </h2>
                  <p className="text-xs text-[#718096] mt-0.5">
                    Gateway integration executes server-side in production
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#102A43] tabular-nums">
                  Max Preview: {formatNaira(MAX_PREVIEW_DEPOSIT_NGN)}
                </span>
              </div>

              <form onSubmit={handlePreparePaystackDeposit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#243447] mb-2">
                    Suggested Deposit Amounts (₦500 Maximum Preview)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {DEPOSIT_PREVIEW_PRESETS_NGN.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setDepositAmount(String(preset));
                          setDepositError('');
                        }}
                        className={`py-2 px-3 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                          Number(depositAmount) === preset
                            ? 'border-[#0D9668] bg-[#0D9668]/10 text-[#0D9668]'
                            : 'border-slate-200 text-[#102A43] hover:border-slate-300'
                        }`}
                      >
                        {formatNaira(preset)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="deposit-amount-input"
                    className="block text-xs font-semibold text-[#243447] mb-1.5"
                  >
                    Deposit Amount (Nigerian Naira ₦20 – ₦500)
                  </label>
                  <input
                    id="deposit-amount-input"
                    type="number"
                    min={INITIAL_TASK_PRICE_NGN}
                    max={MAX_PREVIEW_DEPOSIT_NGN}
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0D9668]"
                  />
                </div>

                {/* Paystack Payment Option Box */}
                <div className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#0D9668]" />
                      <span className="text-sm font-bold text-[#102A43]">
                        Paystack Checkout (NGN)
                      </span>
                    </div>
                    <p className="text-xs text-[#718096] mt-1 leading-relaxed">
                      Supports Nigerian debit cards, bank transfer, and USSD via
                      Paystack Edge Function verification. Live payment
                      processing is intentionally disabled in this frontend
                      preview.
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-[#102A43] whitespace-nowrap">
                    Selected
                  </span>
                </div>

                {depositError && (
                  <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {depositError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Review Deposit Confirmation
                </button>
              </form>
            </div>

            {/* Confirmation Card + Payment History */}
            <div className="lg:col-span-6 space-y-6">
              {pendingConfirmation ? (
                <div className="bg-white border border-[#0D9668] rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-[#102A43]">
                      Deposit Confirmation Preview
                    </h2>
                    <StatusLabel label="Awaiting Backend" tone="pending" />
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-sm pt-2 border-t border-slate-200">
                    <div>
                      <dt className="text-xs text-[#718096]">Amount</dt>
                      <dd className="font-mono font-bold text-[#102A43] tabular-nums mt-0.5">
                        {formatNaira(pendingConfirmation.amountNgn, true)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#718096]">Payment Method</dt>
                      <dd className="font-semibold text-[#102A43] mt-0.5">
                        Paystack (Nigeria)
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-xs text-[#718096]">
                        Preview Reference
                      </dt>
                      <dd className="font-mono text-xs font-semibold text-[#102A43] mt-0.5">
                        {pendingConfirmation.reference}
                      </dd>
                    </div>
                  </dl>
                  <p className="text-xs text-[#718096] bg-[#F5F7FA] border border-slate-200 rounded-lg p-3 leading-relaxed">
                    No fake payment success will be simulated. Recording this
                    preview reference prepares the payload structure for
                    server-side Paystack initialization.
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleConfirmDepositPreview}
                      className="px-4 py-2 rounded-lg bg-[#102A43] hover:bg-[#0B1F33] text-white text-xs font-semibold cursor-pointer"
                    >
                      Save Preview Reference
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingConfirmation(null)}
                      className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#243447] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                  <h2 className="font-display text-base font-bold text-[#102A43]">
                    Deposit Verification Policy
                  </h2>
                  <p className="text-sm text-[#718096] mt-2 leading-relaxed">
                    Wallet balances are credited solely by verified Paystack
                    webhooks on the backend. For initial frontend previews,
                    deposit examples are strictly bounded to ₦500 or less (for
                    instance, ₦100, ₦200, ₦300, or ₦500).
                  </p>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#102A43]">
                    Payment History
                  </h2>
                  <span className="text-xs text-[#718096] tabular-nums">
                    {deposits.length} records
                  </span>
                </div>
                {deposits.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#718096]">
                    No verified wallet deposits yet. Prepared Paystack preview
                    references will appear here.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-[#F5F7FA]">
                          <th className="py-2.5 px-4 text-xs font-semibold text-[#718096]">
                            Reference
                          </th>
                          <th className="py-2.5 px-4 text-xs font-semibold text-[#718096]">
                            Date
                          </th>
                          <th className="py-2.5 px-4 text-xs font-semibold text-[#718096]">
                            Status
                          </th>
                          <th className="py-2.5 px-4 text-xs font-semibold text-[#718096] text-right">
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {deposits.map((dep) => (
                          <tr key={dep.id}>
                            <td className="py-3 px-4 font-mono text-xs font-semibold text-[#102A43]">
                              {dep.reference}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-[#718096] tabular-nums">
                              {dep.createdAt}
                            </td>
                            <td className="py-3 px-4">
                              <StatusLabel
                                label="Awaiting Backend"
                                tone="pending"
                              />
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-sm font-bold text-[#102A43] tabular-nums">
                              {formatNaira(dep.amountNgn)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. CREATE TASK (STRICT ₦20 PER TASK) */}
      {activeTab === 'create-task' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Create New Microtask Campaign
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Configure task details and calculate campaign budget. Initial
              pricing is fixed at{' '}
              <strong className="text-[#0D9668] font-mono tabular-nums">
                {formatNaira(INITIAL_TASK_PRICE_NGN)}
              </strong>{' '}
              per completed task.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleCreateCampaignSubmit}
              className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Task Title
                </label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Review Lagos Storefront Checkout Flow"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                    Task Category
                  </label>
                  <select
                    value={categorySlug}
                    onChange={(e) =>
                      handleCategoryChange(e.target.value as TaskCategorySlug)
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D9668]"
                  >
                    {TASK_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                    Service Type (Catalog)
                  </label>
                  <select
                    value={serviceId}
                    onChange={(e) => setServiceId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D9668]"
                  >
                    {categoryServices.map((srv) => (
                      <option key={srv.id} value={srv.id}>
                        {srv.serviceName} — {formatNaira(srv.pricePerTaskNgn)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Task Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize the goal of this microtask clearly..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                  Step-by-Step Task Instructions
                </label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="1. Visit the specified page... 2. Check..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                    Task Requirements
                  </label>
                  <input
                    type="text"
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="e.g. Mobile browser, clear English"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                    Submission Evidence Requirements
                  </label>
                  <input
                    type="text"
                    value={evidenceRequired}
                    onChange={(e) => setEvidenceRequired(e.target.value)}
                    placeholder="e.g. Written observation + page handle"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                    Number of Workers Required
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={workersRequired}
                    onChange={(e) => setWorkersRequired(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0D9668]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                    Price per Completed Task
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`${formatNaira(INITIAL_TASK_PRICE_NGN)} (Fixed Initial Rate)`}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-[#F5F7FA] text-sm font-mono font-bold text-[#0D9668] tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#243447] mb-1.5">
                    Campaign Deadline
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0D9668]"
                  />
                </div>
              </div>

              {taskFormError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {taskFormError}
                </p>
              )}

              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Create Campaign Preview
              </button>
            </form>

            {/* Real-time Campaign Budget Calculation Panel */}
            <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#102A43] pb-3 border-b border-slate-200">
                Campaign Budget Calculation
              </h2>
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#718096]">Selected Service</dt>
                  <dd className="font-semibold text-[#102A43] text-right">
                    {selectedService?.serviceName}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#718096]">Rate per Task</dt>
                  <dd className="font-mono font-bold text-[#0D9668] tabular-nums">
                    {formatNaira(INITIAL_TASK_PRICE_NGN)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#718096]">Workers Required</dt>
                  <dd className="font-mono font-semibold text-[#102A43] tabular-nums">
                    {parsedWorkers}
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                  <dt className="font-bold text-[#102A43]">
                    Total Campaign Budget
                  </dt>
                  <dd className="font-mono text-lg font-extrabold text-[#102A43] tabular-nums">
                    {formatNaira(totalCampaignBudget, true)}
                  </dd>
                </div>
              </dl>
              <p className="text-xs text-[#718096] bg-[#F5F7FA] border border-slate-200 rounded-lg p-3 leading-relaxed">
                Budget equals Workers Required × ₦20 per task with zero hidden
                fees. Live campaigns reserve budget atomically in PostgreSQL
                from your funded Advertiser Wallet.
              </p>
            </aside>
          </div>
        </div>
      )}

      {/* 4. MY CAMPAIGNS */}
      {activeTab === 'my-campaigns' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#102A43]">
                Manage Campaigns
              </h1>
              <p className="text-sm text-[#718096] mt-1">
                Track active, pending, completed, and paused campaigns.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: CampaignStatus.ACTIVE, label: 'Active' },
                  { id: CampaignStatus.PENDING_APPROVAL, label: 'Pending' },
                  { id: CampaignStatus.COMPLETED, label: 'Completed' },
                  { id: CampaignStatus.PAUSED, label: 'Paused' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCampaignFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    campaignFilter === tab.id
                      ? 'bg-[#102A43] text-white'
                      : 'text-[#243447] hover:bg-[#F5F7FA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredCampaigns.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No campaigns in this view"
              description="Create a task campaign at ₦20 per completion to preview campaign budget tracking and status controls."
              actionLabel="Create Task"
              onAction={() => setActiveTab('create-task')}
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#F5F7FA]">
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Campaign
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Workers
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Budget
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096]">
                        Status
                      </th>
                      <th className="py-3 px-4 text-xs font-semibold text-[#718096] text-right">
                        Controls
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredCampaigns.map((cmp) => (
                      <tr key={cmp.id} className="hover:bg-[#F5F7FA]/60">
                        <td className="py-3.5 px-4">
                          <div className="text-sm font-semibold text-[#102A43]">
                            {cmp.title}
                          </div>
                          <div className="text-xs text-[#718096]">
                            {cmp.categoryName} · {cmp.serviceName} · Deadline{' '}
                            {cmp.deadline}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#243447] tabular-nums whitespace-nowrap">
                          {cmp.completedTasks} / {cmp.workersRequired}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-sm font-bold text-[#102A43] tabular-nums whitespace-nowrap">
                          {formatNaira(cmp.totalBudgetNgn)}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusLabel
                            label={
                              cmp.status === CampaignStatus.ACTIVE
                                ? 'Active'
                                : cmp.status === CampaignStatus.PAUSED
                                  ? 'Paused'
                                  : cmp.status === CampaignStatus.COMPLETED
                                    ? 'Completed'
                                    : 'Pending Approval'
                            }
                            tone={
                              cmp.status === CampaignStatus.ACTIVE
                                ? 'success'
                                : cmp.status === CampaignStatus.PAUSED
                                  ? 'paused'
                                  : cmp.status === CampaignStatus.COMPLETED
                                    ? 'neutral'
                                    : 'pending'
                            }
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onToggleCampaignPause(cmp.id)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#102A43] hover:border-[#0D9668] cursor-pointer"
                          >
                            {cmp.status === CampaignStatus.PAUSED
                              ? 'Resume'
                              : 'Pause'}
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

      {/* 5. REVIEW SUBMISSIONS */}
      {activeTab === 'review-submissions' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Review Worker Submissions
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Inspect submitted completion evidence, approve valid work, or
              reject invalid entries with clear reasons.
            </p>
          </div>

          {submissions.length === 0 ? (
            <EmptyState
              icon={ClipboardCheck}
              title="No worker submissions to review yet"
              description="When workers submit proof for your tasks, their evidence, submission timestamps, and Approve/Reject actions will appear here."
            />
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#102A43]">
                        {sub.taskTitle}
                      </h2>
                      <p className="text-xs text-[#718096]">
                        Worker: {sub.workerLabel} · Submitted {sub.submittedAt} ·
                        Rate: {formatNaira(sub.rewardNgn)}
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

                  <div className="bg-[#F5F7FA] border border-slate-200 rounded-lg p-3.5 text-sm text-[#243447]">
                    <span className="text-xs font-semibold text-[#718096] block mb-1">
                      Submitted Evidence
                    </span>
                    <p>{sub.proofSummary}</p>
                    {sub.proofReferenceUrl && (
                      <p className="text-xs text-[#0D9668] mt-1 font-mono break-all">
                        Ref: {sub.proofReferenceUrl}
                      </p>
                    )}
                  </div>

                  {sub.status === SubmissionStatus.PENDING && (
                    <div className="flex items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onReviewSubmission(
                            sub.id,
                            SubmissionStatus.APPROVED,
                            'Evidence verified against task instructions.'
                          )
                        }
                        className="px-4 py-2 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-xs font-semibold cursor-pointer"
                      >
                        Approve Submission
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRejectTarget(sub);
                          setRejectReason('');
                        }}
                        className="px-4 py-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                      >
                        Reject with Reason
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. SPENDING HISTORY */}
      {activeTab === 'spending-history' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Campaign Spending History
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Read-only record of campaign budget allocations and approved
              payout spend.
            </p>
          </div>
          <EmptyState
            icon={History}
            title="No campaign spending transactions yet"
            description="Campaign name, amount spent in Naira, transaction date, reference, and status will populate once live campaigns settle."
          />
        </div>
      )}

      {/* 7. PROFILE */}
      {activeTab === 'profile' && (
        <div className="space-y-6 max-w-2xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Advertiser Profile
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Manage your brand or advertiser contact details.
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
                Advertiser / Business Name
              </label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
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
            {profileSaved && (
              <p className="text-xs font-medium text-[#0D9668] bg-[#0D9668]/10 border border-[#0D9668]/20 rounded-lg px-3 py-2">
                Advertiser profile updated in local session preview.
              </p>
            )}
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold cursor-pointer"
            >
              Save Profile
            </button>
          </form>
        </div>
      )}

      {/* 8. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="space-y-6 max-w-2xl">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#102A43]">
              Advertiser Account Settings
            </h1>
            <p className="text-sm text-[#718096] mt-1">
              Password management and wallet security controls.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSecurityNotice(
                'Password reset and 2FA policies will execute through Supabase Auth once connected.'
              );
            }}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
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
            {securityNotice && (
              <p className="text-xs text-[#102A43] bg-[#F5F7FA] border border-slate-200 rounded-lg px-3 py-2">
                {securityNotice}
              </p>
            )}
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#0B1F33] text-white text-sm font-semibold cursor-pointer"
            >
              Update Security Settings
            </button>
          </form>
        </div>
      )}

      {/* Rejection Reason Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Submission"
        subtitle={rejectTarget?.taskTitle}
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#243447] mb-1.5">
              Rejection Reason (Visible to Worker)
            </label>
            <textarea
              rows={3}
              required
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Explain clearly why the submitted proof did not meet requirements..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#0D9668]"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
};
