import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ShieldCheck, X } from 'lucide-react';
import {
  createAdminCredentials,
  getStoredAdminEmail,
  hasAdminCredentials,
  verifyAdminCredentials,
} from '../data/updatesStore';
import { GearPaddockLogo } from './GearPaddockLogo';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (email: string) => void;
}

export function AdminAuthModal({ isOpen, onClose, onAuthenticated }: AdminAuthModalProps) {
  const [isSetup, setIsSetup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const configured = hasAdminCredentials();
    setIsSetup(!configured);
    setEmail(getStoredAdminEmail() ?? '');
    setPassword('');
    setConfirmPassword('');
    setError('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid admin email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      if (isSetup) {
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setBusy(false);
          return;
        }
        await createAdminCredentials(cleanEmail, password);
        onAuthenticated(cleanEmail);
        onClose();
      } else {
        const ok = await verifyAdminCredentials(cleanEmail, password);
        if (!ok) {
          setError('Incorrect email or password for this browser.');
          setBusy(false);
          return;
        }
        onAuthenticated(cleanEmail);
        onClose();
      }
    } catch {
      setError('Could not verify credentials. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-auth-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#012a12]/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-[0_32px_80px_-24px_rgba(1,42,18,0.5)] border border-[#d4dfd6]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin login dialog"
              className="absolute top-5 right-5 w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#64796c] hover:text-[#012a12] hover:bg-[#ecf1ed] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <GearPaddockLogo variant="mark" className="w-10 h-10" />
              <div>
                <h3
                  id="admin-auth-title"
                  className="font-display text-xl font-bold text-[#012a12] tracking-tight"
                >
                  {isSetup ? 'Set up admin login' : 'Admin login'}
                </h3>
                <p className="text-xs text-[#64796c]">
                  {isSetup
                    ? 'Create a local login to edit patch notes'
                    : 'Sign in to edit release dates & patch notes'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                >
                  Admin email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="admin@gearpaddock.app"
                  className="w-full px-4 py-2.5 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:bg-white focus:border-[#02431c] focus:ring-2 focus:ring-[#ee8420]/35"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                >
                  {isSetup ? 'Create password' : 'Password'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete={isSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 py-2.5 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:bg-white focus:border-[#02431c] focus:ring-2 focus:ring-[#ee8420]/35"
                />
              </div>

              {isSetup && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                  >
                    Confirm password
                  </label>
                  <input
                    id="admin-password-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Re-enter password"
                    className="w-full px-4 py-2.5 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:bg-white focus:border-[#02431c] focus:ring-2 focus:ring-[#ee8420]/35"
                  />
                </div>
              )}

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
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#02431c] hover:bg-[#0a5a2a] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
              >
                {isSetup ? (
                  <ShieldCheck className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
                ) : (
                  <Lock className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
                )}
                <span>{busy ? 'Checking…' : isSetup ? 'Save & Sign In' : 'Sign In'}</span>
              </button>
            </form>

            <p className="mt-4 text-[11px] leading-relaxed text-[#64796c]">
              Stored locally in this browser using a salted SHA-256 hash—edits persist on this
              device without needing an external database.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
