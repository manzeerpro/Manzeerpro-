import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LogOut, Mail, RefreshCw, X } from 'lucide-react';
import type { AuthUser } from '../types/study';
import { TOTAL_LESSONS } from '../data/curriculum';
import { generateOtpCode, getInitials, isValidEmail } from '../utils/studyLogic';
import { hashPassword, loadAccounts, saveAccount } from '../utils/storage';
import { BrandLogo } from './BrandLogo';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
  onNotify: (msg: string) => void;
}

export function AuthModal({ isOpen, onClose, onAuthenticated, onNotify }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [showOtpBanner, setShowOtpBanner] = useState(false);
  const [pendingUser, setPendingUser] = useState<{
    name: string;
    email: string;
    passwordHash: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode('signin');
      setStep(1);
      setError(null);
      setOtpInput('');
      setShowOtpBanner(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!showOtpBanner) return;
    const t = window.setTimeout(() => setShowOtpBanner(false), 18000);
    return () => window.clearTimeout(t);
  }, [showOtpBanner, generatedOtp]);

  if (!isOpen) return null;

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = email.trim().toLowerCase();
    const cleanedName = fullName.trim();

    if (!isValidEmail(cleanedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const accounts = loadAccounts();
      const passwordHash = await hashPassword(password);

      if (mode === 'signup') {
        if (cleanedName.length < 2) {
          setError('Please enter your full name.');
          setIsSubmitting(false);
          return;
        }
        setPendingUser({ name: cleanedName, email: cleanedEmail, passwordHash });
      } else {
        const existing = accounts[cleanedEmail];
        if (existing && existing.passwordHash !== passwordHash) {
          setError('Incorrect password for this email.');
          setIsSubmitting(false);
          return;
        }
        setPendingUser({
          name: existing ? existing.name : cleanedEmail.split('@')[0],
          email: cleanedEmail,
          passwordHash,
        });
      }

      setError(null);
      const otp = generateOtpCode();
      setGeneratedOtp(otp);
      setOtpInput('');
      setStep(2);
      setShowOtpBanner(true);
      onNotify(`Verification code sent to ${cleanedEmail}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = otpInput.trim();
    if (!/^\d{6}$/.test(entered) || entered !== generatedOtp || !pendingUser) {
      setError('Invalid 6-digit verification code.');
      return;
    }
    setError(null);
    setShowOtpBanner(false);
    saveAccount(pendingUser.email, pendingUser);
    onAuthenticated({
      name: pendingUser.name,
      email: pendingUser.email,
      isGuest: false,
      loggedInAt: new Date().toISOString(),
    });
    onClose();
  };

  const handleResend = () => {
    const otp = generateOtpCode();
    setGeneratedOtp(otp);
    setShowOtpBanner(true);
    setError(null);
    onNotify('New verification code sent');
  };

  const handleContinueGuest = () => {
    setShowOtpBanner(false);
    onAuthenticated({
      name: 'Guest Student',
      email: 'guest',
      isGuest: true,
      loggedInAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <>
      {showOtpBanner && (
        <div
          role="region"
          aria-label="Simulated verification code inbox"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[95] w-[92vw] max-w-sm rounded-2xl bg-navy-900 text-white shadow-2xl border border-blue-400/50 p-3.5"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-blue-200">Inbox · Email Code</span>
                <button
                  type="button"
                  onClick={() => setShowOtpBanner(false)}
                  aria-label="Dismiss code banner"
                  className="text-blue-200 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-white/95 mt-0.5 leading-snug">
                Your <strong>AI 2K27</strong> verification code is{' '}
                <span className="inline-block px-1.5 py-0.5 rounded bg-white/15 font-mono font-bold tracking-widest text-amber-200">
                  {generatedOtp}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setOtpInput(generatedOtp);
                  setShowOtpBanner(false);
                  setError(null);
                  onNotify('Code auto-filled');
                }}
                className="mt-2 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Tap to Auto-Fill Code
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="fixed inset-0 z-[75] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-br from-brand-600 via-brand-700 to-navy-900 p-5 text-white relative">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign-in dialog"
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3.5">
              <BrandLogo size="md" />
              <div>
                <div className="text-xs font-semibold text-blue-200">Email Portal</div>
                <h2 id="auth-modal-title" className="text-lg font-extrabold leading-tight">
                  AI 2K27: Learn AI
                </h2>
                <p className="text-xs text-blue-100 mt-0.5">
                  by <strong>tutor_manzeerpro</strong>
                </p>
              </div>
            </div>
          </div>

          <div className="px-5 pt-4">
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setStep(1);
                  setError(null);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-white text-brand-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setStep(1);
                  setError(null);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-brand-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>
          </div>

          {step === 1 ? (
            <form onSubmit={handleStep1Submit} className="p-5 pt-4 space-y-3.5" noValidate>
              <p className="text-xs text-slate-600 font-tamil leading-relaxed">
                உங்கள் <strong>Email Address</strong> மூலம் உள்நுழையுங்கள். உங்கள் கற்றல்
                முன்னேற்றம், XP மற்றும் சான்றிதழ் உங்கள் கணக்கில் சேமிக்கப்படும்.
              </p>

              {mode === 'signup' && (
                <div className="space-y-1">
                  <label htmlFor="auth-full-name" className="block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="auth-full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="auth-email-input" className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="auth-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="auth-password-input" className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  id="auth-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>
                  {mode === 'signup' ? 'Create Account & Send Code' : 'Sign In with Email'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleContinueGuest}
                className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-brand-600 underline underline-offset-2 cursor-pointer"
              >
                Continue as Guest (Demo)
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="p-5 space-y-4">
              <div className="rounded-xl bg-brand-50 border border-brand-100 p-3 text-xs text-slate-800">
                6-digit verification code sent to{' '}
                <strong className="font-mono text-navy-900">{pendingUser?.email}</strong>.
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-otp-input" className="block text-xs font-semibold text-slate-700">
                  Enter 6-Digit Verification Code
                </label>
                <input
                  id="auth-otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full rounded-xl border-2 border-slate-300 bg-slate-50 px-4 py-3 text-center text-2xl font-mono font-bold tracking-[0.4em] text-navy-900 focus:bg-white focus:border-brand-600 focus:outline-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Verify Email &amp; Enter AI 2K27</span>
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setError(null);
                  }}
                  className="font-semibold text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Email</span>
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  className="font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Resend Code</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}

interface ProfileModalProps {
  isOpen: boolean;
  user: AuthUser | null;
  xp: number;
  completedCount: number;
  onClose: () => void;
  onSwitchAccount: () => void;
  onSignOut: () => void;
}

export function ProfileModal({
  isOpen,
  user,
  xp,
  completedCount,
  onClose,
  onSwitchAccount,
  onSignOut,
}: ProfileModalProps) {
  if (!isOpen || !user) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-[75] bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-600 to-navy-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <h2 id="profile-modal-title" className="text-sm font-extrabold text-slate-900 truncate">
                {user.name}
              </h2>
              <div className="text-xs font-mono font-medium text-brand-600 truncate">
                {user.isGuest ? 'Guest Demo Mode' : user.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center tabular-nums">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="text-lg font-extrabold text-brand-600">{xp} XP</div>
            <div className="text-xs text-slate-500 mt-0.5">Total XP</div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="text-lg font-extrabold text-emerald-700">
              {completedCount} / {TOTAL_LESSONS}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Completed</div>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={onSwitchAccount}
            className="w-full py-2.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold transition-colors cursor-pointer"
          >
            Switch Email Account
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
