import {
  AccountRole,
  AdminAuditLog,
  AdvertiserCampaign,
  DepositRecord,
  LedgerEntry,
  PlatformUser,
  TaskServicePriceItem,
  TaskSubmission,
  WalletSummary,
  WithdrawalRecord,
} from '../types/database';
import {
  INITIAL_PRICE_LIST,
  INITIAL_TASK_PRICE_NGN,
  MAX_PREVIEW_DEPOSIT_NGN,
} from '../data/pricingCatalog';

/**
 * Supabase-Ready Backend Adapter Contract
 * ---------------------------------------
 * Replace these frontend preview methods with real calls to:
 * - supabase.auth (signInWithPassword, signUp, signOut)
 * - supabase.from('<table>').select(...) protected by Row Level Security (RLS)
 * - supabase.rpc('create_campaign_with_escrow', ...) for atomic wallet reservations
 * - supabase.functions.invoke('paystack-init', ...) for Paystack checkout & webhook verification
 *
 * Security invariants enforced on client & future PostgreSQL backend:
 * 1. Never store secret keys (SUPABASE_SERVICE_ROLE_KEY or PAYSTACK_SECRET_KEY) in frontend code.
 * 2. Never allow direct client-side mutation of wallet balances or ledger tables.
 * 3. Initial task price is strictly ₦20; initial deposit preview displays are capped at ₦500.
 */

export interface BackendCapabilities {
  supabaseConnected: boolean;
  paystackLive: boolean;
  modeLabel: string;
}

export const BACKEND_STATUS: BackendCapabilities = {
  supabaseConnected: false,
  paystackLive: false,
  modeLabel: 'Frontend Design Preview (Supabase & Paystack Integration Ready)',
};

export const EMPTY_WALLET_SUMMARY: WalletSummary = {
  availableBalanceNgn: 0,
  pendingBalanceNgn: 0,
  reservedBudgetNgn: 0,
  totalApprovedNgn: 0,
  totalSpentNgn: 0,
};

export interface PreviewSessionState {
  activeRole: AccountRole;
  userEmail: string;
  userName: string;
  wallet: WalletSummary;
  priceList: TaskServicePriceItem[];
  submissions: TaskSubmission[];
  campaigns: AdvertiserCampaign[];
  deposits: DepositRecord[];
  withdrawals: WithdrawalRecord[];
  ledgerEntries: LedgerEntry[];
  registeredUsers: PlatformUser[];
  auditLogs: AdminAuditLog[];
}

export function createInitialPreviewState(
  role: AccountRole,
  email = '',
  name = ''
): PreviewSessionState {
  return {
    activeRole: role,
    userEmail: email || `${role}@iborotask.ng`,
    userName:
      name ||
      (role === AccountRole.WORKER
        ? 'Worker Preview Account'
        : role === AccountRole.ADVERTISER
          ? 'Advertiser Preview Account'
          : 'Platform Administrator'),
    wallet: { ...EMPTY_WALLET_SUMMARY },
    priceList: INITIAL_PRICE_LIST.map((item) => ({ ...item })),
    submissions: [],
    campaigns: [],
    deposits: [],
    withdrawals: [],
    ledgerEntries: [],
    registeredUsers: [],
    auditLogs: [],
  };
}

export function validateInitialTaskPrice(priceNgn: number): {
  valid: boolean;
  reason?: string;
} {
  if (priceNgn !== INITIAL_TASK_PRICE_NGN) {
    return {
      valid: false,
      reason: `Initial platform rules require exact task pricing of ₦${INITIAL_TASK_PRICE_NGN} per completed task.`,
    };
  }
  return { valid: true };
}

export function validatePreviewDepositAmount(amountNgn: number): {
  valid: boolean;
  reason?: string;
} {
  if (!Number.isFinite(amountNgn) || amountNgn < INITIAL_TASK_PRICE_NGN) {
    return {
      valid: false,
      reason: `Enter a deposit amount between ₦${INITIAL_TASK_PRICE_NGN} and ₦${MAX_PREVIEW_DEPOSIT_NGN}.`,
    };
  }
  if (amountNgn > MAX_PREVIEW_DEPOSIT_NGN) {
    return {
      valid: false,
      reason: `Initial frontend deposit preview is capped at ₦${MAX_PREVIEW_DEPOSIT_NGN} maximum.`,
    };
  }
  return { valid: true };
}

export function generatePreviewReference(prefix: string): string {
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  const timePart = Date.now().toString().slice(-5);
  return `IBR-${prefix}-${timePart}${randomPart}`;
}
