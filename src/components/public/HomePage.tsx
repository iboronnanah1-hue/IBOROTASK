import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Layers,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  ADVERTISER_IMAGE_PATH,
  FAQ_ITEMS,
  HERO_IMAGE_PATH,
  INITIAL_PRICE_LIST,
  INITIAL_TASK_PRICE_NGN,
  TASK_CATEGORIES,
  formatNaira,
} from '../../data/pricingCatalog';
import { AccountRole, TaskServicePriceItem } from '../../types/database';
import { BrandLogo } from '../ui/BrandLogo';
import { PriceListSection } from '../ui/PriceListSection';
import { LegalModal } from './LegalModal';
import { PublicNavbar } from './PublicNavbar';

interface HomePageProps {
  isAuthenticated?: boolean;
  onOpenAuth: (mode: 'login' | 'register', role?: AccountRole) => void;
  onOpenDashboard?: () => void;
  onLogout?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  isAuthenticated = false,
  onOpenAuth,
  onOpenDashboard,
  onLogout,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [legalDoc, setLegalDoc] = useState<'terms' | 'privacy' | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);
  const [advImgError, setAdvImgError] = useState(false);

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactRole, setContactRole] = useState<'worker' | 'advertiser'>('worker');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');

    if (contactName.trim().length < 2) {
      setContactError('Please enter your full name.');
      return;
    }
    if (!contactEmail.includes('@')) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (contactMessage.trim().length < 10) {
      setContactError('Please include a clear message (at least 10 characters).');
      return;
    }

    setContactSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  const handlePriceListAction = (_service: TaskServicePriceItem) => {
    onOpenAuth('register', AccountRole.ADVERTISER);
  };

  return (
    <div id="home" className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#243447]">
      <PublicNavbar
        isAuthenticated={isAuthenticated}
        onOpenAuth={(mode) => onOpenAuth(mode)}
        onOpenDashboard={onOpenDashboard}
        onLogout={onLogout}
        onNavigateHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-wide text-[#0D9668] mb-3">
                  Nigerian Digital Microtask Marketplace · Transparent Naira Rewards
                </p>
                <h1
                  className="font-display font-extrabold text-[#102A43] tracking-tight leading-[1.12] max-w-2xl"
                  style={{
                    fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                    textWrap: 'balance',
                  }}
                >
                  Complete Simple Tasks. Earn Rewards.
                </h1>
                <p className="mt-5 text-base sm:text-lg text-[#718096] leading-relaxed max-w-xl">
                  Discover simple online tasks, complete them successfully and
                  earn rewards. IBOROTASK connects workers with advertisers who
                  need reliable digital task completion.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register', AccountRole.WORKER)}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Join as a Worker</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register', AccountRole.ADVERTISER)}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#102A43] hover:bg-[#0B1F33] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Become an Advertiser</span>
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#718096]">
                  <span>Fixed initial rate: {formatNaira(INITIAL_TASK_PRICE_NGN)} per task</span>
                  <span aria-hidden="true">·</span>
                  <span>5 structured task categories</span>
                  <span aria-hidden="true">·</span>
                  <span>Nigerian Naira (₦) payouts</span>
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-[#F5F7FA] min-h-[300px] lg:min-h-[420px] flex items-center justify-center">
                  {!heroImgError ? (
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="Nigerian digital workers completing online tasks at a modern workspace"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-8 text-center">
                      <Layers className="w-10 h-10 text-[#102A43] mx-auto mb-3" />
                      <p className="font-display font-bold text-[#102A43]">
                        IBOROTASK Digital Workspace
                      </p>
                      <p className="text-sm text-[#718096] mt-1">
                        Verified digital task delivery across Nigeria
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. HOW IT WORKS */}
        <section id="how-it-works" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102A43] tracking-tight">
                How IBOROTASK Works
              </h2>
              <p className="mt-2.5 text-base text-[#718096]">
                Clear operational steps for workers completing verified tasks and
                advertisers managing digital campaigns.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* For Workers */}
              <div
                id="for-workers"
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200">
                    <div>
                      <span className="text-xs font-semibold text-[#0D9668]">
                        Worker Workflow
                      </span>
                      <h3 className="font-display text-xl font-bold text-[#102A43] mt-0.5">
                        For Workers
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#102A43] tabular-nums">
                      01 — 04
                    </span>
                  </div>

                  <ol className="mt-6 space-y-5">
                    {[
                      {
                        step: '01',
                        title: 'Create an account',
                        desc: 'Register a Worker Account with your valid email and personal details.',
                      },
                      {
                        step: '02',
                        title: 'Browse available tasks',
                        desc: 'Explore open microtasks across social, media, testing, research, and data categories.',
                      },
                      {
                        step: '03',
                        title: 'Complete tasks and submit proof',
                        desc: 'Follow advertiser instructions carefully and submit verifiable completion evidence.',
                      },
                      {
                        step: '04',
                        title: 'Get approved and receive your rewards',
                        desc: 'Approved submissions credit ₦20 per task directly to your Available Balance for Naira withdrawal.',
                      },
                    ].map((item) => (
                      <li key={item.step} className="flex items-start gap-4">
                        <span className="font-mono text-xs font-bold text-[#0D9668] bg-[#0D9668]/10 w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                          {item.step}
                        </span>
                        <div>
                          <h4 className="font-display text-sm font-bold text-[#102A43]">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-sm text-[#718096] leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register', AccountRole.WORKER)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <span>Start as a Worker</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* For Advertisers */}
              <div
                id="for-advertisers"
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200">
                    <div>
                      <span className="text-xs font-semibold text-[#102A43]">
                        Advertiser Workflow
                      </span>
                      <h3 className="font-display text-xl font-bold text-[#102A43] mt-0.5">
                        For Advertisers
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#102A43] tabular-nums">
                      01 — 04
                    </span>
                  </div>

                  <ol className="mt-6 space-y-5">
                    {[
                      {
                        step: '01',
                        title: 'Create an advertiser account',
                        desc: 'Register your Advertiser Account to access campaign setup and submission review tools.',
                      },
                      {
                        step: '02',
                        title: 'Fund your wallet',
                        desc: 'Deposit Nigerian Naira into your campaign wallet through verified Paystack funding.',
                      },
                      {
                        step: '03',
                        title: 'Create and publish tasks',
                        desc: 'Choose a task category, define proof requirements, set worker count at ₦20/task, and launch.',
                      },
                      {
                        step: '04',
                        title: 'Review submissions and manage campaigns',
                        desc: 'Inspect submitted worker evidence, approve valid work, or reject incomplete entries with clear reasons.',
                      },
                    ].map((item) => (
                      <li key={item.step} className="flex items-start gap-4">
                        <span className="font-mono text-xs font-bold text-[#102A43] bg-[#102A43]/10 w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                          {item.step}
                        </span>
                        <div>
                          <h4 className="font-display text-sm font-bold text-[#102A43]">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-sm text-[#718096] leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register', AccountRole.ADVERTISER)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#102A43] hover:bg-[#0B1F33] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <span>Launch a Campaign</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. BENEFITS & PLATFORM GUARANTEES */}
        <section className="py-16 bg-white border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-[#F5F7FA] aspect-[4/3] flex items-center justify-center">
                  {!advImgError ? (
                    <img
                      src={ADVERTISER_IMAGE_PATH}
                      alt="Nigerian marketing lead reviewing digital microtask campaign performance"
                      referrerPolicy="no-referrer"
                      onError={() => setAdvImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-6 text-center text-sm text-[#718096]">
                      IBOROTASK Advertiser Campaign Control
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102A43] tracking-tight">
                  Built for Fair Work and Verifiable Campaigns
                </h2>
                <p className="mt-3 text-base text-[#718096] leading-relaxed">
                  Every part of IBOROTASK is structured around clear instructions,
                  predictable Naira pricing, and accountable submission review.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[
                    {
                      icon: Wallet,
                      title: 'Transparent ₦20 Flat Task Rate',
                      desc: 'No guesswork or hidden deductions. Both workers and advertisers see the exact ₦20 reward per completed task upfront.',
                    },
                    {
                      icon: CheckCircle2,
                      title: 'Evidence-First Verification',
                      desc: 'Workers submit concrete proof for every task, and advertisers review evidence before approving campaign payouts.',
                    },
                    {
                      icon: ShieldCheck,
                      title: 'Dedicated Account Roles',
                      desc: 'Separate Worker, Advertiser, and Administrator portals enforce clear access control and financial auditability.',
                    },
                    {
                      icon: Lock,
                      title: 'Escrow-Ready Campaign Budgets',
                      desc: 'Advertiser budgets are calculated transparently before launch and tracked against completed task counts.',
                    },
                  ].map((benefit) => {
                    const Icon = benefit.icon;
                    return (
                      <div key={benefit.title} className="space-y-2">
                        <div className="w-9 h-9 rounded-lg bg-[#F5F7FA] border border-slate-200 flex items-center justify-center text-[#0D9668]">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <h3 className="font-display text-base font-bold text-[#102A43]">
                          {benefit.title}
                        </h3>
                        <p className="text-sm text-[#718096] leading-relaxed">
                          {benefit.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. TASK CATEGORY & PRICE LIST */}
        <section id="task-pricing" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102A43] tracking-tight">
                  Task Categories & Standard Price List
                </h2>
                <p className="mt-2.5 text-base text-[#718096]">
                  Explore every supported digital task category on IBOROTASK. All
                  initial services are standardized at{' '}
                  <span className="font-semibold text-[#102A43] tabular-nums">
                    {formatNaira(INITIAL_TASK_PRICE_NGN)}
                  </span>{' '}
                  per completed task with zero hidden fees.
                </p>
              </div>
              <div className="text-xs font-medium text-[#718096] whitespace-nowrap">
                {TASK_CATEGORIES.length} Categories · {INITIAL_PRICE_LIST.length}{' '}
                Services
              </div>
            </div>

            <PriceListSection
              services={INITIAL_PRICE_LIST}
              onSelectService={handlePriceListAction}
              actionButtonLabel="Launch Campaign"
            />
          </div>
        </section>

        {/* 5. FAQ SECTION */}
        <section id="faq" className="py-16 bg-white border-y border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102A43] tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="mt-2.5 text-base text-[#718096]">
                Straightforward answers about tasks, Naira pricing, verification,
                and platform accounts.
              </p>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F5F7FA] transition-colors cursor-pointer"
                    >
                      <span className="font-display text-sm sm:text-base font-bold text-[#102A43]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#718096] shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#0D9668]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-[#718096] leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. CONTACT US */}
        <section id="contact" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102A43] tracking-tight">
                  Contact IBOROTASK Support
                </h2>
                <p className="text-base text-[#718096] leading-relaxed">
                  Have questions about launching a microtask campaign, task
                  verification standards, or account setup? Send a message to our
                  operations desk.
                </p>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#0D9668] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-[#718096]">
                        Support Email
                      </div>
                      <div className="text-sm font-semibold text-[#102A43]">
                        support@iborotask.ng
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#0D9668] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-[#718096]">
                        Operating Region
                      </div>
                      <div className="text-sm font-semibold text-[#102A43]">
                        Lagos, Nigeria (NGN ₦ Marketplace)
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-[#243447] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#243447] focus:outline-none focus:border-[#0D9668]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#243447] mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#243447] focus:outline-none focus:border-[#0D9668]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-role"
                      className="block text-xs font-semibold text-[#243447] mb-1.5"
                    >
                      Inquiry Category
                    </label>
                    <select
                      id="contact-role"
                      value={contactRole}
                      onChange={(e) =>
                        setContactRole(e.target.value as 'worker' | 'advertiser')
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#243447] bg-white focus:outline-none focus:border-[#0D9668]"
                    >
                      <option value="worker">Worker Account & Task Inquiry</option>
                      <option value="advertiser">
                        Advertiser Campaign & Wallet Inquiry
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#243447] mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Describe how our team can help you..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#243447] focus:outline-none focus:border-[#0D9668]"
                    />
                  </div>

                  {contactError && (
                    <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {contactError}
                    </p>
                  )}

                  {contactSubmitted && (
                    <div className="text-xs font-medium text-[#0D9668] bg-[#0D9668]/10 border border-[#0D9668]/20 rounded-lg px-3.5 py-2.5">
                      Inquiry received in preview mode. Connect a live email
                      endpoint in production to route tickets to support@iborotask.ng.
                    </div>
                  )}

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#102A43] hover:bg-[#0B1F33] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. FOOTER */}
      <footer className="bg-[#102A43] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-700/60">
            <div className="md:col-span-5 space-y-3">
              <BrandLogo variant="light" />
              <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
                Nigerian online microtask marketplace connecting verified
                advertisers with workers for transparent digital task
                completion in Nigerian Naira (₦).
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <h3 className="text-xs font-semibold text-white">Platform</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#how-it-works" className="hover:text-white transition-colors">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#task-pricing" className="hover:text-white transition-colors">
                    Task Price List (₦20)
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition-colors">
                    FAQ
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-white transition-colors">
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <h3 className="text-xs font-semibold text-white">
                Accounts & Legal
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register', AccountRole.WORKER)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Join as a Worker
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register', AccountRole.ADVERTISER)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Become an Advertiser
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('terms')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Terms and Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('privacy')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} IBOROTASK Nigeria. All rights reserved.</p>
            <p>Currency: Nigerian Naira (₦) · support@iborotask.ng</p>
          </div>
        </div>
      </footer>

      <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
};
