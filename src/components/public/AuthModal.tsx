import React, { useState } from 'react';
import { Briefcase, Loader2, MailCheck, UserCheck } from 'lucide-react';
import {
  AuthenticatedProfile,
  fetchUserProfile,
  loginUser,
  logoutUser,
  registerUser,
} from '../../services/authService';
import { AccountRole, AccountStatus } from '../../types/database';
import { Modal } from '../ui/Modal';

interface AuthModalProps {
  open: boolean;
  initialMode: 'login' | 'register';
  initialRole?: AccountRole;
  onClose: () => void;
  onAuthenticated: (profile: AuthenticatedProfile) => void;
}

function normalizeRegisterRole(role?: AccountRole): AccountRole {
  return role === AccountRole.ADVERTISER
    ? AccountRole.ADVERTISER
    : AccountRole.WORKER;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode,
  initialRole = AccountRole.WORKER,
  onClose,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<AccountRole>(() =>
    normalizeRegisterRole(initialRole)
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmationMessage, setConfirmationMessage] = useState('');

  React.useEffect(() => {
    setMode(initialMode);
    setRole(normalizeRegisterRole(initialRole));
    setError('');
    setConfirmationMessage('');
    setSubmitting(false);
  }, [initialMode, initialRole, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setError('');
    setConfirmationMessage('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!acceptedTerms) {
        setError(
          'Please confirm that you accept the IBOROTASK Terms and Privacy Policy.'
        );
        return;
      }

      const registrationRole = normalizeRegisterRole(role);
      setSubmitting(true);

      try {
        const result = await registerUser({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          role: registrationRole,
        });

        if (result.status === 'error') {
          setError(result.message);
          return;
        }

        if (result.status === 'confirmation_required') {
          setConfirmationMessage(result.message);
          setPassword('');
          return;
        }

        const { profile, error: profileError } = await fetchUserProfile(
          result.userId
        );
        if (profileError || !profile) {
          await logoutUser();
          setError(
            profileError ||
              'Account was created, but your profile could not be loaded. Please try signing in.'
          );
          return;
        }

        if (profile.status !== AccountStatus.ACTIVE) {
          await logoutUser();
          setConfirmationMessage(
            profile.status === AccountStatus.PENDING_VERIFICATION
              ? 'Your account has been created and is pending verification before dashboard access is enabled.'
              : 'Your account status does not allow dashboard access. Please contact support@iborotask.ng.'
          );
          setPassword('');
          return;
        }

        onAuthenticated(profile);
      } finally {
        setSubmitting(false);
      }

      return;
    }

    setSubmitting(true);
    try {
      const result = await loginUser({
        email: email.trim(),
        password,
      });

      if (result.status === 'error' || result.status === 'restricted') {
        setError(result.message);
        return;
      }

      onAuthenticated(result.profile);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        mode === 'login'
          ? 'Sign in to IBOROTASK'
          : 'Create Your IBOROTASK Account'
      }
      subtitle="Authenticated Portal Access · Powered by Supabase Auth"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-6">
        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F7FA] border border-slate-200 rounded-xl">
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setMode('login');
              setError('');
              setConfirmationMessage('');
            }}
            className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 ${
              mode === 'login'
                ? 'bg-white text-[#102A43] shadow-xs'
                : 'text-[#718096] hover:text-[#102A43]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setMode('register');
              setRole(normalizeRegisterRole(role));
              setError('');
              setConfirmationMessage('');
            }}
            className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 ${
              mode === 'register'
                ? 'bg-white text-[#102A43] shadow-xs'
                : 'text-[#718096] hover:text-[#102A43]'
            }`}
          >
            Register
          </button>
        </div>

        {/* Account Type Selection (Registration only: Worker or Advertiser) */}
        {mode === 'register' && (
          <div>
            <label className="block text-xs font-semibold text-[#718096] mb-2">
              Select Account Type
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setRole(AccountRole.WORKER)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-60 ${
                  role === AccountRole.WORKER
                    ? 'border-[#0D9668] bg-[#0D9668]/5 text-[#102A43]'
                    : 'border-slate-200 bg-white text-[#243447] hover:border-slate-300'
                }`}
              >
                <UserCheck className="w-4 h-4 text-[#0D9668] mb-1.5" />
                <div className="text-xs font-bold">Worker</div>
                <div className="text-[11px] text-[#718096]">Complete tasks</div>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => setRole(AccountRole.ADVERTISER)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-60 ${
                  role === AccountRole.ADVERTISER
                    ? 'border-[#0D9668] bg-[#0D9668]/5 text-[#102A43]'
                    : 'border-slate-200 bg-white text-[#243447] hover:border-slate-300'
                }`}
              >
                <Briefcase className="w-4 h-4 text-[#102A43] mb-1.5" />
                <div className="text-xs font-bold">Advertiser</div>
                <div className="text-[11px] text-[#718096]">
                  Launch campaigns
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-fullname"
                className="block text-xs font-semibold text-[#243447] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={submitting}
                placeholder="e.g. Chinedu Okafor"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#243447] focus:outline-none focus:border-[#0D9668] disabled:bg-[#F5F7FA]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-[#243447] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#243447] focus:outline-none focus:border-[#0D9668] disabled:bg-[#F5F7FA]"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-[#243447] mb-1.5"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-[#243447] focus:outline-none focus:border-[#0D9668] disabled:bg-[#F5F7FA]"
            />
          </div>

          {mode === 'register' && (
            <label className="flex items-start gap-2.5 text-xs text-[#718096] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                disabled={submitting}
                className="mt-0.5 rounded border-slate-300 text-[#0D9668] focus:ring-[#0D9668]"
              />
              <span>
                I confirm that I agree to the IBOROTASK Terms and Conditions and
                Privacy Policy.
              </span>
            </label>
          )}

          {error && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {confirmationMessage && (
            <div className="flex items-start gap-2.5 text-xs font-medium text-[#102A43] bg-[#0D9668]/10 border border-[#0D9668]/30 rounded-lg px-3.5 py-3 leading-relaxed">
              <MailCheck className="w-4 h-4 text-[#0D9668] shrink-0 mt-0.5" />
              <span>{confirmationMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-[#0D9668] hover:bg-[#0A7B55] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {submitting
                ? mode === 'login'
                  ? 'Signing In...'
                  : 'Creating Account...'
                : mode === 'login'
                  ? 'Sign In to Dashboard'
                  : 'Create Account'}
            </span>
          </button>
        </form>
      </div>
    </Modal>
  );
};
