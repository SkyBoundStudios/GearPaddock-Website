import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Mail, ShieldCheck, X } from 'lucide-react';
import { GearPaddockLogo } from './GearPaddockLogo';
import { isValidEmail } from '../data/subscriberStore';

interface EmailGateModalProps {
  isOpen: boolean;
  targetLabel: string;
  onClose: () => void;
  onSubmitEmail: (email: string) => void;
}

export function EmailGateModal({
  isOpen,
  targetLabel,
  onClose,
  onSubmitEmail,
}: EmailGateModalProps) {
  const [email, setEmail] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setAgreed(true);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setError('Please enter a valid email address to continue to your download.');
      return;
    }
    if (!agreed) {
      setError('Please confirm email updates so we can unlock your download.');
      return;
    }
    setError('');
    onSubmitEmail(trimmed);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="email-gate-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#012a12]/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-[0_32px_80px_-24px_rgba(1,42,18,0.5)] border border-[#d4dfd6]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close download sign-up dialog"
              className="absolute top-5 right-5 w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#64796c] hover:text-[#012a12] hover:bg-[#ecf1ed] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <GearPaddockLogo variant="mark" className="w-11 h-11 mb-5" />

            <h3
              id="email-gate-title"
              className="font-display text-2xl font-bold text-[#012a12] tracking-tight leading-tight"
            >
              Sign up for updates to download
            </h3>
            <p className="mt-2 text-sm text-[#3e5347] leading-relaxed">
              Enter your email to unlock{' '}
              <span className="font-semibold text-[#012a12]">{targetLabel}</span>. We use it
              for <strong className="text-[#012a12]">release and fix notifications only</strong>.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="gate-email-input"
                  className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-[#64796c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="gate-email-input"
                    type="email"
                    autoFocus
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@property.com"
                    className={`w-full pl-10 pr-4 py-3 text-sm bg-[#f6f8f6] border rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#ee8420]/35 transition-colors ${
                      error ? 'border-[#d16e11]' : 'border-[#d4dfd6] focus:border-[#02431c]'
                    }`}
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#3e5347] leading-relaxed cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    if (error) setError('');
                  }}
                  className="mt-0.5 w-4 h-4 rounded border-[#9fb3a5] accent-[#02431c] shrink-0 cursor-pointer"
                />
                <span>
                  I agree to receive GearPaddock update emails only (new versions, bug fixes,
                  and critical patches). No marketing or third-party sharing.
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[#b85804] bg-[#fff2e3] border border-[#f5cca1] px-3 py-2 rounded-lg"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#ee8420] hover:bg-[#d16e11] rounded-xl shadow-[0_12px_26px_-12px_rgba(238,132,32,0.6)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Continue to Download</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-[#ecf1ed] flex items-center gap-2 text-[11px] text-[#64796c]">
              <ShieldCheck className="w-4 h-4 text-[#02431c] shrink-0" aria-hidden="true" />
              <span>One-time sign-up unlocks all desktop and mobile downloads.</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
