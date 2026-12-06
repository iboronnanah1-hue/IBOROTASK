export enum AccountRole {
  WORKER = 'worker',
  ADVERTISER = 'advertiser',
  ADMIN = 'admin',
}

export enum AccountStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
}

export enum CampaignStatus {
  ACTIVE = 'active',
  PENDING_APPROVAL = 'pending_approval',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended',
}

export enum SubmissionStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum DepositStatus {
  AWAITING_BACKEND = 'awaiting_backend',
  PENDING_VERIFICATION = 'pending_verification',
  VERIFIED = 'verified',
  FAILED = 'failed',
}

export enum WithdrawalStatus {
  PENDING_REVIEW = 'pending_review',
  APPROVED = 'approved',
  PROCESSING = 'processing',
  PAID = 'paid',
  REJECTED = 'rejected',
}

export enum LedgerEntryType {
  DEPOSIT = 'deposit',
  CAMPAIGN_ESCROW = 'campaign_escrow',
  TASK_REWARD = 'task_reward',
  WITHDRAWAL = 'withdrawal',
  CAMPAIGN_REFUND = 'campaign_refund',
}

export type TaskCategorySlug =
  | 'social-media'
  | 'video-music'
  | 'app-website'
  | 'survey-research'
  | 'other-digital';

export interface TaskCategoryDefinition {
  id: string;
  slug: TaskCategorySlug;
  name: string;
  summary: string;
  active: boolean;
}

export interface TaskServicePriceItem {
  id: string;
  categorySlug: TaskCategorySlug;
  categoryName: string;
  serviceName: string;
  description: string;
  verificationStandard: string;
  pricePerTaskNgn: number;
  active: boolean;
}

export interface MarketplaceTask {
  id: string;
  advertiserId: string;
  title: string;
  categorySlug: TaskCategorySlug;
  categoryName: string;
  serviceName: string;
  description: string;
  instructions: string[];
  requirements: string[];
  evidenceRequired: string;
  rewardNgn: number;
  estimatedMinutes: number;
  workersRequired: number;
  completedCount: number;
  deadline: string;
  status: CampaignStatus;
  isPreviewListing: boolean;
  createdAt: string;
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  taskTitle: string;
  categoryName: string;
  workerId: string;
  workerLabel: string;
  advertiserId: string;
  rewardNgn: number;
  proofSummary: string;
  proofReferenceUrl?: string;
  status: SubmissionStatus;
  reviewFeedback?: string;
  rejectionReason?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface AdvertiserCampaign {
  id: string;
  advertiserId: string;
  title: string;
  categorySlug: TaskCategorySlug;
  categoryName: string;
  serviceName: string;
  description: string;
  instructions: string;
  requirements: string;
  evidenceRequired: string;
  workersRequired: number;
  completedTasks: number;
  pricePerTaskNgn: number;
  totalBudgetNgn: number;
  deadline: string;
  status: CampaignStatus;
  createdAt: string;
  isPreviewRecord: boolean;
}

export interface DepositRecord {
  id: string;
  userId: string;
  userLabel: string;
  amountNgn: number;
  paymentMethod: 'Paystack';
  reference: string;
  status: DepositStatus;
  createdAt: string;
  isPreviewRecord: boolean;
}

export interface WithdrawalRecord {
  id: string;
  workerId: string;
  workerLabel: string;
  amountNgn: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: WithdrawalStatus;
  rejectionReason?: string;
  requestedAt: string;
}

export interface LedgerEntry {
  id: string;
  userId: string;
  transactionType: LedgerEntryType;
  creditAmountNgn: number;
  debitAmountNgn: number;
  reference: string;
  transactionDate: string;
  status: string;
}

export interface PlatformUser {
  id: string;
  fullName: string;
  email: string;
  role: AccountRole;
  status: AccountStatus;
  joinedAt: string;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
}

export interface AdminAuditLog {
  id: string;
  actorRole: AccountRole;
  action: string;
  targetType: string;
  details: string;
  createdAt: string;
}

export interface WalletSummary {
  availableBalanceNgn: number;
  pendingBalanceNgn: number;
  reservedBudgetNgn: number;
  totalApprovedNgn: number;
  totalSpentNgn: number;
}
