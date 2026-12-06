import React from 'react';
import { Modal } from '../ui/Modal';

interface LegalModalProps {
  docType: 'terms' | 'privacy' | null;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ docType, onClose }) => {
  if (!docType) return null;

  const isTerms = docType === 'terms';

  return (
    <Modal
      open={Boolean(docType)}
      onClose={onClose}
      title={isTerms ? 'Terms and Conditions' : 'Privacy Policy'}
      subtitle="IBOROTASK Marketplace Governance · Nigeria"
      maxWidthClass="max-w-2xl"
    >
      {isTerms ? (
        <div className="space-y-4 text-sm text-[#243447] leading-relaxed">
          <section>
            <h3 className="font-display font-bold text-[#102A43] mb-1">
              1. Marketplace Nature
            </h3>
            <p>
              IBOROTASK operates strictly as an online microtask marketplace
              connecting advertisers who publish legitimate digital tasks with
              workers who submit verifiable completion proof. IBOROTASK is not
              an investment platform, gambling service, or fixed-return scheme.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[#102A43] mb-1">
              2. Pricing & Rewards
            </h3>
            <p>
              All initial marketplace tasks carry a fixed, transparent rate of
              ₦20 per approved completion. Rewards are credited only after
              submitted evidence passes review against the advertiser&apos;s
              published instructions.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[#102A43] mb-1">
              3. Acceptable Task & Submission Conduct
            </h3>
            <p>
              Advertisers must publish lawful digital tasks with accurate
              instructions. Workers must submit genuine, original proof and may
              not use automated scripts or duplicate accounts. Administrators
              may suspend accounts or campaigns that violate platform standards.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[#102A43] mb-1">
              4. Wallet Funding & Withdrawals
            </h3>
            <p>
              Campaign budgets and worker payouts are processed exclusively
              through verified server-side payment and ledger records in
              Nigerian Naira (₦). Withdrawal requests require valid Nigerian bank
              account details matching the account holder.
            </p>
          </section>
        </div>
      ) : (
        <div className="space-y-4 text-sm text-[#243447] leading-relaxed">
          <section>
            <h3 className="font-display font-bold text-[#102A43] mb-1">
              1. Information Collected
            </h3>
            <p>
              When live authentication is enabled, IBOROTASK collects account
              registration details (full name, email address, account role),
              task submission evidence, and Nigerian bank payout details solely
              for marketplace operation and payout verification.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[#102A43] mb-1">
              2. Payment Security
            </h3>
            <p>
              Wallet deposits are handled through Paystack&apos;s hosted checkout
              and verified server-side webhooks. IBOROTASK does not store raw
              debit card numbers or bank PINs in the browser.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[#102A43] mb-1">
              3. Financial Ledger Integrity
            </h3>
            <p>
              All wallet credits, campaign escrow reservations, task rewards, and
              payout debits are recorded in an immutable, audit-logged financial
              ledger accessible to authorized administrators for compliance.
            </p>
          </section>
          <section>
            <h3 className="font-display font-bold text-[#102A43] mb-1">
              4. Contact for Privacy Inquiries
            </h3>
            <p>
              Questions regarding account data or deletion requests may be
              directed to support@iborotask.ng.
            </p>
          </section>
        </div>
      )}
    </Modal>
  );
};
