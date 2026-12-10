import {
  MarketplaceTask,
  TaskCategoryDefinition,
  TaskServicePriceItem,
} from '../types/database';

export const CURRENCY_SYMBOL = '₦';
export const INITIAL_TASK_PRICE_NGN = 20;
export const MAX_PREVIEW_DEPOSIT_NGN = 500;
export const DEPOSIT_PREVIEW_PRESETS_NGN = [100, 200, 300, 500] as const;

export const HERO_IMAGE_PATH =
  '/src/assets/images/hero_workspace_nigeria_1795186848802.jpg';
export const ADVERTISER_IMAGE_PATH =
  '/src/assets/images/advertiser_campaign_team_1795186847746.jpg';

export const NIGERIAN_BANKS = [
  'Access Bank',
  'Fidelity Bank',
  'First Bank of Nigeria',
  'First City Monument Bank (FCMB)',
  'Guaranty Trust Bank (GTBank)',
  'Kuda Microfinance Bank',
  'Moniepoint Microfinance Bank',
  'OPay Digital Services',
  'PalmPay',
  'Stanbic IBTC Bank',
  'Sterling Bank',
  'United Bank for Africa (UBA)',
  'Union Bank of Nigeria',
  'Wema Bank',
  'Zenith Bank',
] as const;

export const TASK_CATEGORIES: TaskCategoryDefinition[] = [
  {
    id: 'cat-social',
    slug: 'social-media',
    name: 'Social Media Tasks',
    summary: 'Structured social channel discovery, content feedback, and engagement review tasks.',
    active: true,
  },
  {
    id: 'cat-video-music',
    slug: 'video-music',
    name: 'Video and Music Tasks',
    summary: 'Audience feedback for video releases, audio tracks, and creator media review.',
    active: true,
  },
  {
    id: 'cat-app-website',
    slug: 'app-website',
    name: 'App and Website Tasks',
    summary: 'Functional product testing, navigation checks, and usability observations.',
    active: true,
  },
  {
    id: 'cat-survey-research',
    slug: 'survey-research',
    name: 'Survey and Research Tasks',
    summary: 'Structured questionnaires, consumer research, and verified data gathering.',
    active: true,
  },
  {
    id: 'cat-other-digital',
    slug: 'other-digital',
    name: 'Other Digital Tasks',
    summary: 'Precision data entry, image categorization, and structured content checks.',
    active: true,
  },
];

export const INITIAL_PRICE_LIST: TaskServicePriceItem[] = [
  // SOCIAL MEDIA TASKS
  {
    id: 'srv-sm-1',
    categorySlug: 'social-media',
    categoryName: 'Social Media Tasks',
    serviceName: 'Social media content feedback',
    description: 'Review brand posts or campaign visuals and submit concise clarity and tone feedback.',
    verificationStandard: 'Written observation summary + post reference handle',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-sm-2',
    categorySlug: 'social-media',
    categoryName: 'Social Media Tasks',
    serviceName: 'Social media page research',
    description: 'Inspect a public business page and verify bio details, contact links, and niche alignment.',
    verificationStandard: 'Checklist response + public page handle confirmation',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-sm-3',
    categorySlug: 'social-media',
    categoryName: 'Social Media Tasks',
    serviceName: 'Content engagement research',
    description: 'Evaluate audience responsiveness and comment themes on designated public campaigns.',
    verificationStandard: 'Structured engagement notes submitted in task form',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-sm-4',
    categorySlug: 'social-media',
    categoryName: 'Social Media Tasks',
    serviceName: 'Social media account discovery',
    description: 'Locate and verify public creator or business profiles matching advertiser criteria.',
    verificationStandard: 'Verified public handle and category match',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },

  // VIDEO AND MUSIC TASKS
  {
    id: 'srv-vm-1',
    categorySlug: 'video-music',
    categoryName: 'Video and Music Tasks',
    serviceName: 'Video viewing and feedback',
    description: 'Watch a short product or explainer video and answer comprehension and quality questions.',
    verificationStandard: 'Timestamp note + 2-sentence quality evaluation',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-vm-2',
    categorySlug: 'video-music',
    categoryName: 'Video and Music Tasks',
    serviceName: 'Music discovery and feedback',
    description: 'Listen to an audio preview and report genre fit, audio clarity, and listener impression.',
    verificationStandard: 'Audio clarity rating + brief listener notes',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-vm-3',
    categorySlug: 'video-music',
    categoryName: 'Video and Music Tasks',
    serviceName: 'Content review',
    description: 'Assess media captions, thumbnail readability, and alignment with campaign guidelines.',
    verificationStandard: 'Completed review rubric and improvement note',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },

  // APP AND WEBSITE TASKS
  {
    id: 'srv-aw-1',
    categorySlug: 'app-website',
    categoryName: 'App and Website Tasks',
    serviceName: 'App testing',
    description: 'Test core mobile app flows on Android or iOS and report crashes or layout defects.',
    verificationStandard: 'Device model + tested flow summary',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-aw-2',
    categorySlug: 'app-website',
    categoryName: 'App and Website Tasks',
    serviceName: 'Website testing',
    description: 'Check page load behavior, broken links, and mobile responsiveness across key pages.',
    verificationStandard: 'Browser name + verified URL checklist',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-aw-3',
    categorySlug: 'app-website',
    categoryName: 'App and Website Tasks',
    serviceName: 'Website usability feedback',
    description: 'Walk through signup or checkout navigation and document confusing labels or friction.',
    verificationStandard: 'Step-by-step usability observation',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-aw-4',
    categorySlug: 'app-website',
    categoryName: 'App and Website Tasks',
    serviceName: 'App feature testing',
    description: 'Verify a newly released feature works as expected under normal user inputs.',
    verificationStandard: 'Pass/fail check + reproducible notes',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },

  // SURVEY AND RESEARCH TASKS
  {
    id: 'srv-sr-1',
    categorySlug: 'survey-research',
    categoryName: 'Survey and Research Tasks',
    serviceName: 'Online surveys',
    description: 'Complete short market-research questionnaires with honest, consistent responses.',
    verificationStandard: 'Completion confirmation code or response summary',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-sr-2',
    categorySlug: 'survey-research',
    categoryName: 'Survey and Research Tasks',
    serviceName: 'Product research',
    description: 'Compare product descriptions or pricing presentation and answer buyer-clarity prompts.',
    verificationStandard: 'Written comparison notes',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-sr-3',
    categorySlug: 'survey-research',
    categoryName: 'Survey and Research Tasks',
    serviceName: 'Customer feedback',
    description: 'Provide structured input on service messaging, onboarding copy, or support clarity.',
    verificationStandard: 'Structured feedback response',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-sr-4',
    categorySlug: 'survey-research',
    categoryName: 'Survey and Research Tasks',
    serviceName: 'Data collection',
    description: 'Gather publicly available business directory details into a clean structured submission.',
    verificationStandard: 'Verified source URL + formatted entry',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },

  // OTHER DIGITAL TASKS
  {
    id: 'srv-od-1',
    categorySlug: 'other-digital',
    categoryName: 'Other Digital Tasks',
    serviceName: 'Data entry',
    description: 'Transcribe or standardize short text snippets into structured fields accurately.',
    verificationStandard: 'Formatted text submission verified against prompt',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-od-2',
    categorySlug: 'other-digital',
    categoryName: 'Other Digital Tasks',
    serviceName: 'Content review',
    description: 'Check short product listings or blog drafts for spelling, formatting, and policy fit.',
    verificationStandard: 'List of spotted corrections or approval note',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-od-3',
    categorySlug: 'other-digital',
    categoryName: 'Other Digital Tasks',
    serviceName: 'Simple research',
    description: 'Answer factual web verification questions with an authoritative public source link.',
    verificationStandard: 'Answer text + verifiable source link',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
  {
    id: 'srv-od-4',
    categorySlug: 'other-digital',
    categoryName: 'Other Digital Tasks',
    serviceName: 'Image classification',
    description: 'Label product or scene images according to clearly defined advertiser categories.',
    verificationStandard: 'Selected category tags + confirmation note',
    pricePerTaskNgn: INITIAL_TASK_PRICE_NGN,
    active: true,
  },
];

// Sample preview tasks removed so the worker marketplace starts empty until live campaigns exist
export const PREVIEW_MARKETPLACE_TASKS: MarketplaceTask[] = [];

export const FAQ_ITEMS = [
  {
    question: 'What is IBOROTASK?',
    answer:
      'IBOROTASK is a Nigerian online microtask marketplace that connects verified advertisers who need small digital tasks completed with workers who earn transparent Naira rewards when their submissions are approved.',
  },
  {
    question: 'How much does each task pay initially?',
    answer:
      'Every task listed in the initial IBOROTASK service catalog pays a fixed, transparent rate of ₦20 per approved completion across all five digital task categories, with zero hidden deductions.',
  },
  {
    question: 'Is IBOROTASK an investment or get-rich-quick scheme?',
    answer:
      'No. IBOROTASK is strictly a task-completion marketplace. Workers earn rewards only by completing legitimate digital tasks and submitting verifiable proof that passes advertiser review.',
  },
  {
    question: 'How do advertisers fund campaigns?',
    answer:
      'Advertisers fund their campaign wallet in Nigerian Naira via Paystack. Campaign budgets are calculated transparently before launch (Number of Workers × ₦20 per task) so funds are reserved specifically for approved submissions.',
  },
  {
    question: 'How do worker withdrawals work?',
    answer:
      'Once your completed task submissions are reviewed and approved, rewards move from Pending Earnings to your Available Balance. You can then request a payout to your verified Nigerian bank account.',
  },
  {
    question: 'Can administrators review campaigns and ledger records?',
    answer:
      'Yes. Dedicated platform administrators review task listings, verify deposits and withdrawal requests, manage categories and pricing policies, and inspect a read-only financial ledger.',
  },
];

export function formatNaira(amount: number, showDecimals = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${CURRENCY_SYMBOL}${safe.toLocaleString('en-NG', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  })}`;
}
