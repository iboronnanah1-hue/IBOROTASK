import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { AdvertiserDashboard } from './components/dashboard/AdvertiserDashboard';
import { WorkerDashboard } from './components/dashboard/WorkerDashboard';
import { SupabaseDiagnosticView } from './components/diagnostics/SupabaseDiagnosticView';
import { AuthModal } from './components/public/AuthModal';
import { HomePage } from './components/public/HomePage';
import {
  INITIAL_PRICE_LIST,
  PREVIEW_MARKETPLACE_TASKS,
} from './data/pricingCatalog';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';
import {
  AuthenticatedProfile,
  fetchUserProfile,
  logoutUser,
} from './services/authService';
import {
  EMPTY_WALLET_SUMMARY,
  PreviewSessionState,
  createInitialPreviewState,
} from './services/marketplaceService';
import {
  AccountRole,
  AccountStatus,
  AdvertiserCampaign,
  CampaignStatus,
  DepositRecord,
  MarketplaceTask,
  SubmissionStatus,
  TaskSubmission,
} from './types/database';

export default function App() {
  const [diagnosticMode, setDiagnosticMode] = useState(() =>
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('diagnostic') === 'supabase'
  );
  const [viewMode, setViewMode] = useState<'public' | 'dashboard'>('public');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [authInitialRole, setAuthInitialRole] = useState<AccountRole>(
    AccountRole.WORKER
  );

  // Real Supabase Auth & Database Profile State
  const [authSession, setAuthSession] = useState<Session | null>(null);
  const [authProfile, setAuthProfile] = useState<AuthenticatedProfile | null>(
    null
  );
  const [authInitializing, setAuthInitializing] = useState<boolean>(
    isSupabaseConfigured
  );
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [session, setSession] = useState<PreviewSessionState>(() =>
    createInitialPreviewState(AccountRole.WORKER)
  );
  const [priceList, setPriceList] = useState(INITIAL_PRICE_LIST);

  // 1. Check initial Supabase session and subscribe to auth changes (synchronous callback only to avoid deadlocks)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthInitializing(false);
      return;
    }

    let isMounted = true;

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted) return;
      if (error) {
        setAuthSession(null);
        setAuthProfile(null);
        setViewMode('public');
        setAuthInitializing(false);
        return;
      }

      setAuthSession(data.session ?? null);
      if (!data.session) {
        setAuthInitializing(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      // Only perform synchronous React state updates here to prevent Supabase auth lock deadlocks
      setAuthSession(nextSession);

      if (event === 'SIGNED_OUT' || !nextSession) {
        setAuthProfile(null);
        setViewMode('public');
        setSession(createInitialPreviewState(AccountRole.WORKER));
        setAuthInitializing(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // 2. Load real profile from public.profiles whenever the authenticated Supabase user changes
  useEffect(() => {
    const userId = authSession?.user?.id;
    if (!userId) {
      setAuthProfile(null);
      setViewMode('public');
      return;
    }

    // If profile for this exact user is already loaded & active, no need to refetch
    if (
      authProfile &&
      authProfile.id === userId &&
      authProfile.status === AccountStatus.ACTIVE
    ) {
      setAuthInitializing(false);
      return;
    }

    let cancelled = false;
    setAuthInitializing(true);

    void (async () => {
      const { profile, error } = await fetchUserProfile(userId);
      if (cancelled) return;

      if (error || !profile) {
        setAuthProfile(null);
        setViewMode('public');
        setAuthNotice(
          error ||
            'Unable to verify your account profile. You have been signed out.'
        );
        setAuthInitializing(false);
        await logoutUser();
        return;
      }

      if (profile.status !== AccountStatus.ACTIVE) {
        setAuthProfile(null);
        setViewMode('public');
        setAuthNotice(
          profile.status === AccountStatus.SUSPENDED
            ? 'Your account has been suspended and cannot access dashboard features.'
            : 'Your account is pending verification and cannot access restricted dashboard features yet.'
        );
        setAuthInitializing(false);
        await logoutUser();
        return;
      }

      setAuthNotice(null);
      setAuthProfile(profile);
      setSession((prev) => ({
        ...prev,
        activeRole: profile.role,
        userEmail: profile.email,
        userName: profile.fullName,
        wallet: { ...EMPTY_WALLET_SUMMARY },
      }));
      setViewMode('dashboard');
      setAuthInitializing(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [authSession?.user?.id]);

  if (diagnosticMode) {
    return (
      <SupabaseDiagnosticView
        onReturnToApp={() => {
          const url = new URL(window.location.href);
          url.searchParams.delete('diagnostic');
          window.history.replaceState({}, '', url.toString());
          setDiagnosticMode(false);
        }}
      />
    );
  }

  const handleOpenAuth = (
    mode: 'login' | 'register',
    role: AccountRole = AccountRole.WORKER
  ) => {
    const safeRole =
      role === AccountRole.ADVERTISER
        ? AccountRole.ADVERTISER
        : AccountRole.WORKER;
    setAuthMode(mode);
    setAuthInitialRole(safeRole);
    setAuthModalOpen(true);
  };

  const handleAuthenticated = (profile: AuthenticatedProfile) => {
    if (profile.status !== AccountStatus.ACTIVE) {
      setAuthProfile(null);
      setViewMode('public');
      return;
    }

    setAuthNotice(null);
    setAuthProfile(profile);
    setSession((prev) => ({
      ...prev,
      activeRole: profile.role,
      userEmail: profile.email,
      userName: profile.fullName,
      wallet: { ...EMPTY_WALLET_SUMMARY },
    }));
    setAuthModalOpen(false);
    setViewMode('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigatePublic = () => {
    setViewMode('public');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDashboard = () => {
    if (
      authSession?.user &&
      authProfile &&
      authProfile.status === AccountStatus.ACTIVE
    ) {
      setViewMode('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleOpenAuth('login');
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setAuthSession(null);
    setAuthProfile(null);
    setSession(createInitialPreviewState(AccountRole.WORKER));
    setViewMode('public');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Worker submits task proof in preview session (does NOT fabricate wallet balance)
  const handleWorkerSubmitProof = (
    task: MarketplaceTask,
    proofSummary: string,
    proofUrl: string
  ) => {
    if (!authProfile) return;
    const newSubmission: TaskSubmission = {
      id: `sub-${Date.now()}`,
      taskId: task.id,
      taskTitle: task.title,
      categoryName: task.categoryName,
      workerId: authProfile.id,
      workerLabel: authProfile.fullName,
      advertiserId: task.advertiserId,
      rewardNgn: task.rewardNgn,
      proofSummary,
      proofReferenceUrl: proofUrl || undefined,
      status: SubmissionStatus.PENDING,
      submittedAt: new Date().toISOString().slice(0, 10),
    };

    setSession((prev) => ({
      ...prev,
      submissions: [newSubmission, ...prev.submissions],
    }));
  };

  // Advertiser creates preview campaign
  const handleCreatePreviewCampaign = (campaign: AdvertiserCampaign) => {
    setSession((prev) => ({
      ...prev,
      campaigns: [campaign, ...prev.campaigns],
    }));
  };

  const handleToggleCampaignPause = (campaignId: string) => {
    setSession((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((cmp) => {
        if (cmp.id !== campaignId) return cmp;
        return {
          ...cmp,
          status:
            cmp.status === CampaignStatus.PAUSED
              ? CampaignStatus.ACTIVE
              : CampaignStatus.PAUSED,
        };
      }),
    }));
  };

  const handleCreateDepositIntent = (deposit: DepositRecord) => {
    setSession((prev) => ({
      ...prev,
      deposits: [deposit, ...prev.deposits],
    }));
  };

  const handleReviewSubmission = (
    submissionId: string,
    decision: SubmissionStatus.APPROVED | SubmissionStatus.REJECTED,
    note: string
  ) => {
    setSession((prev) => ({
      ...prev,
      submissions: prev.submissions.map((sub) =>
        sub.id === submissionId
          ? {
              ...sub,
              status: decision,
              reviewFeedback:
                decision === SubmissionStatus.APPROVED ? note : undefined,
              rejectionReason:
                decision === SubmissionStatus.REJECTED ? note : undefined,
              reviewedAt: new Date().toISOString().slice(0, 10),
            }
          : sub
      ),
    }));
  };

  // Admin actions (strictly gated on verified active admin profile)
  const handleAdminCampaignAction = (
    campaignId: string,
    nextStatus: CampaignStatus,
    actionLabel: string
  ) => {
    if (
      !authProfile ||
      authProfile.role !== AccountRole.ADMIN ||
      authProfile.status !== AccountStatus.ACTIVE
    ) {
      return;
    }

    setSession((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId ? { ...c, status: nextStatus } : c
      ),
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          actorRole: AccountRole.ADMIN,
          action: actionLabel,
          targetType: 'Campaign',
          details: `Campaign ${campaignId} updated to ${nextStatus}`,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const handleToggleServiceActive = (serviceId: string) => {
    if (
      !authProfile ||
      authProfile.role !== AccountRole.ADMIN ||
      authProfile.status !== AccountStatus.ACTIVE
    ) {
      return;
    }

    setPriceList((prev) =>
      prev.map((srv) =>
        srv.id === serviceId ? { ...srv, active: !srv.active } : srv
      )
    );
  };

  const isAuthenticatedAndActive = Boolean(
    authSession?.user &&
      authProfile &&
      authSession.user.id === authProfile.id &&
      authProfile.status === AccountStatus.ACTIVE
  );

  if (authInitializing && authSession?.user) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl px-8 py-6 text-center space-y-2 max-w-sm w-full">
          <p className="font-display text-base font-bold text-[#102A43]">
            Verifying Session
          </p>
          <p className="text-xs text-[#718096]">
            Loading your verified account profile from Supabase...
          </p>
        </div>
      </div>
    );
  }

  if (viewMode === 'dashboard' && isAuthenticatedAndActive && authProfile) {
    if (authProfile.role === AccountRole.WORKER) {
      return (
        <WorkerDashboard
          userName={authProfile.fullName}
          userEmail={authProfile.email}
          wallet={session.wallet}
          availableTasks={PREVIEW_MARKETPLACE_TASKS}
          submissions={session.submissions}
          withdrawals={session.withdrawals}
          onSubmitTaskProof={handleWorkerSubmitProof}
          onNavigatePublic={handleNavigatePublic}
          onLogout={() => void handleLogout()}
        />
      );
    }

    if (authProfile.role === AccountRole.ADVERTISER) {
      return (
        <AdvertiserDashboard
          userName={authProfile.fullName}
          userEmail={authProfile.email}
          wallet={session.wallet}
          priceList={priceList}
          campaigns={session.campaigns}
          deposits={session.deposits}
          submissions={session.submissions}
          onCreatePreviewCampaign={handleCreatePreviewCampaign}
          onToggleCampaignPause={handleToggleCampaignPause}
          onCreateDepositIntent={handleCreateDepositIntent}
          onReviewSubmission={handleReviewSubmission}
          onNavigatePublic={handleNavigatePublic}
          onLogout={() => void handleLogout()}
        />
      );
    }

    if (
      authProfile.role === AccountRole.ADMIN &&
      authProfile.status === AccountStatus.ACTIVE
    ) {
      return (
        <AdminDashboard
          userName={authProfile.fullName}
          userEmail={authProfile.email}
          workers={[]}
          advertisers={[]}
          campaigns={session.campaigns}
          deposits={session.deposits}
          withdrawals={session.withdrawals}
          ledgerEntries={session.ledgerEntries}
          priceList={priceList}
          auditLogs={session.auditLogs}
          onApproveCampaign={(id) =>
            handleAdminCampaignAction(
              id,
              CampaignStatus.ACTIVE,
              'Approved Campaign'
            )
          }
          onRejectCampaign={(id) =>
            handleAdminCampaignAction(
              id,
              CampaignStatus.REJECTED,
              'Rejected Campaign'
            )
          }
          onSuspendCampaign={(id) =>
            handleAdminCampaignAction(
              id,
              CampaignStatus.SUSPENDED,
              'Suspended Campaign'
            )
          }
          onToggleServiceActive={handleToggleServiceActive}
          onNavigatePublic={handleNavigatePublic}
          onLogout={() => void handleLogout()}
        />
      );
    }
  }

  return (
    <>
      {authNotice && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 text-xs text-amber-900">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <span className="font-medium">{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="font-semibold text-[#102A43] hover:underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
      <HomePage
        isAuthenticated={isAuthenticatedAndActive}
        onOpenAuth={handleOpenAuth}
        onOpenDashboard={handleOpenDashboard}
        onLogout={() => void handleLogout()}
      />
      <AuthModal
        open={authModalOpen}
        initialMode={authMode}
        initialRole={authInitialRole}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </>
  );
}
