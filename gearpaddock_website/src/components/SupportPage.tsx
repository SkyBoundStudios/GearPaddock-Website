import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  LifeBuoy,
  Lock,
  Mail,
  Send,
  Trash2,
} from 'lucide-react';
import { isValidEmail } from '../data/subscriberStore';
import type {
  SupportPlatform,
  SupportTicket,
  SupportTopic,
} from '../data/supportStore';

const SUPPORT_EMAIL = 'gearpaddock@outlook.com';

interface SupportPageProps {
  tickets: SupportTicket[];
  defaultEmail: string | null;
  isAdmin: boolean;
  onCreateTicket: (input: {
    name: string;
    email: string;
    topic: SupportTopic;
    platform: SupportPlatform;
    version: string;
    message: string;
  }) => SupportTicket;
  onToggleTicketStatus: (id: string) => void;
  onDeleteTicket: (id: string) => void;
  onOpenAdminLogin: () => void;
  onOpenUpdates: () => void;
  onBackHome: () => void;
}

const TOPICS: SupportTopic[] = [
  'Installation & Setup',
  'Bug Report',
  'Data & Backup',
  'Feature Request',
  'Other',
];

const PLATFORMS: SupportPlatform[] = ['Windows', 'macOS', 'iOS', 'Android', 'Not sure'];

const FAQS = [
  {
    id: 'faq-1',
    q: 'The installer shows an unknown-publisher warning',
    a: 'Verify the file SHA-256 checksum on the Downloads page matches the installer you downloaded. On Windows, click "More info" then "Run anyway" for early unsigned builds; on macOS, right-click the app icon and choose Open.',
  },
  {
    id: 'faq-2',
    q: 'Where are my machinery and parts logs stored?',
    a: 'GearPaddock saves records directly to local device storage so everything keeps working offline in the paddock. Use the Export & Backup button in the app sidebar to save a copy anytime.',
  },
  {
    id: 'faq-3',
    q: 'How do I move my workspace to another computer?',
    a: 'Export a backup from the bottom of the GearPaddock sidebar on the old device, install GearPaddock on the new device, and restore your backup during the guided setup wizard.',
  },
  {
    id: 'faq-4',
    q: 'How often will I receive update emails?',
    a: 'Only when a new GearPaddock version, scheduled fix, or important security patch is ready to download. We never send marketing campaigns or share your email.',
  },
];

export function SupportPage({
  tickets,
  defaultEmail,
  isAdmin,
  onCreateTicket,
  onToggleTicketStatus,
  onDeleteTicket,
  onOpenAdminLogin,
  onOpenUpdates,
  onBackHome,
}: SupportPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState(defaultEmail ?? '');
  const [topic, setTopic] = useState<SupportTopic>('Installation & Setup');
  const [platform, setPlatform] = useState<SupportPlatform>('Windows');
  const [version, setVersion] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<SupportTicket | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [openFaq, setOpenFaq] = useState<string>('faq-1');
  const [ticketFilter, setTicketFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address so we can reply.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please describe the issue or question (at least 10 characters).');
      return;
    }

    setError('');
    const created = onCreateTicket({
      name,
      email,
      topic,
      platform,
      version,
      message,
    });
    setSubmittedTicket(created);
  };

  const handleCopyRef = async (ref: string) => {
    try {
      await navigator.clipboard.writeText(ref);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedRef(true);
    window.setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const buildMailtoHref = (tkt: SupportTicket) => {
    const subject = `[${tkt.reference}] ${tkt.topic} (${tkt.platform})`;
    const body = [
      `Reference: ${tkt.reference}`,
      `Name: ${tkt.name}`,
      `Reply email: ${tkt.email}`,
      `Topic: ${tkt.topic}`,
      `Device: ${tkt.platform}`,
      `Version: ${tkt.version}`,
      '',
      tkt.message,
    ].join('\n');
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const resetForm = () => {
    setSubmittedTicket(null);
    setName('');
    setVersion('');
    setMessage('');
    setError('');
  };

  const filteredTickets = tickets.filter((t) => {
    if (ticketFilter === 'all') return true;
    return t.status === ticketFilter;
  });

  return (
    <div className="pt-28 pb-24 md:pt-36 bg-[#f6f8f6] min-h-screen">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Top breadcrumb & admin shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#3e5347] hover:text-[#02431c] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </button>

          {!isAdmin && (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#02431c] bg-white border border-[#d4dfd6] hover:border-[#02431c] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-[#ee8420]" aria-hidden="true" />
              <span>Admin Login</span>
            </button>
          )}
        </div>

        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mb-12"
        >
          <p className="text-sm font-medium text-[#d16e11] mb-2">
            Support &amp; help
          </p>
          <h1 className="font-display font-bold text-[#012a12] text-[clamp(2.25rem,4.2vw,3.4rem)] tracking-[-0.03em] leading-[1.06]">
            Contact GearPaddock support
          </h1>
          <p className="mt-3 text-base text-[#3e5347] leading-relaxed">
            Running into an installation hiccup, service-log bug, or backup question? Send a
            request below and include your device details so we can help quickly.
          </p>
        </motion.div>

        {/* Main 2-column Support grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Support Form / Confirmation */}
          <div className="lg:col-span-7 bg-white border border-[#d4dfd6] rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_-34px_rgba(1,42,18,0.18)]">
            <AnimatePresence mode="wait">
              {submittedTicket ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="py-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#02431c] text-[#ee8420] flex items-center justify-center mb-5">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#012a12] tracking-tight">
                    Support request logged
                  </h2>
                  <p className="mt-2 text-sm text-[#3e5347] leading-relaxed">
                    Thanks, <span className="font-semibold text-[#012a12]">{submittedTicket.name}</span>.
                    Your request is saved locally in this browser (and visible to Admins signed in
                    here).
                  </p>

                  <div className="mt-6 p-4 rounded-2xl bg-[#f6f8f6] border border-[#ecf1ed] space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs text-[#64796c]">Reference ID</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyRef(submittedTicket.reference)}
                        className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[#02431c] hover:text-[#d16e11] transition-colors cursor-pointer"
                      >
                        <span>{submittedTicket.reference}</span>
                        {copiedRef ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <span className="text-[#64796c]">Topic &amp; device</span>
                      <span className="font-medium text-[#0a1f13]">
                        {submittedTicket.topic} · {submittedTicket.platform}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <span className="text-[#64796c]">Reply email</span>
                      <span className="font-mono text-[#0a1f13]">{submittedTicket.email}</span>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={buildMailtoHref(submittedTicket)}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#ee8420] hover:bg-[#d16e11] rounded-xl transition-colors whitespace-nowrap"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      <span>Send via Email App</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-5 py-3 text-sm font-semibold text-white bg-[#02431c] hover:bg-[#0a5a2a] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Send Another
                    </button>
                    <button
                      type="button"
                      onClick={onOpenUpdates}
                      className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-[#02431c] hover:text-[#d16e11] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Check Patch Notes</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-5"
                >
                  <div className="pb-4 border-b border-[#ecf1ed]">
                    <h2 className="font-display text-xl font-bold text-[#012a12]">
                      Send a support message
                    </h2>
                    <p className="text-xs text-[#64796c] mt-1">
                      Required fields are marked clearly. Include steps to reproduce for bug
                      reports.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="support-name"
                        className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                      >
                        Your name *
                      </label>
                      <input
                        id="support-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Alex Miller"
                        className="w-full px-4 py-2.5 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:bg-white focus:border-[#02431c] focus:ring-2 focus:ring-[#ee8420]/30"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="support-email"
                        className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                      >
                        Email address *
                      </label>
                      <input
                        id="support-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="you@property.com"
                        className="w-full px-4 py-2.5 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:bg-white focus:border-[#02431c] focus:ring-2 focus:ring-[#ee8420]/30"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="support-topic"
                        className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                      >
                        Topic
                      </label>
                      <select
                        id="support-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value as SupportTopic)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl text-[#0a1f13] focus:outline-none focus:bg-white focus:border-[#02431c]"
                      >
                        {TOPICS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="support-platform"
                        className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                      >
                        Device
                      </label>
                      <select
                        id="support-platform"
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value as SupportPlatform)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl text-[#0a1f13] focus:outline-none focus:bg-white focus:border-[#02431c]"
                      >
                        {PLATFORMS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="support-version"
                        className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                      >
                        App version
                      </label>
                      <input
                        id="support-version"
                        type="text"
                        value={version}
                        onChange={(e) => setVersion(e.target.value)}
                        placeholder="v1.3.2"
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:bg-white focus:border-[#02431c]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="support-message"
                      className="block text-xs font-semibold text-[#0a1f13] mb-1.5"
                    >
                      How can we help? *
                    </label>
                    <textarea
                      id="support-message"
                      rows={5}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Describe what happened, which screen you were on (Overview, Machinery, Setup, etc.), and any error text shown..."
                      className="w-full px-4 py-3 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:bg-white focus:border-[#02431c] focus:ring-2 focus:ring-[#ee8420]/30 leading-relaxed"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-[#b85804] bg-[#fff2e3] border border-[#f5cca1] px-3.5 py-2.5 rounded-xl"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-white bg-[#ee8420] hover:bg-[#d16e11] rounded-xl shadow-[0_12px_26px_-12px_rgba(238,132,32,0.55)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Send Support Request</span>
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Direct Email, Known Fixes & FAQ */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#d4dfd6] rounded-3xl p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#02431c] text-[#ee8420] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#012a12] leading-tight">
                    Email support directly
                  </h2>
                  <p className="text-xs text-[#64796c]">
                    Prefer your own email app?
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#f6f8f6] border border-[#ecf1ed]">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="font-mono text-sm font-semibold text-[#02431c] hover:text-[#d16e11] transition-colors truncate"
                >
                  {SUPPORT_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyEmail()}
                  aria-label="Copy support email address"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#02431c] bg-white border border-[#d4dfd6] hover:border-[#02431c] rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-[#02431c] text-white rounded-3xl p-6 sm:p-7 border border-[#0a5a2a]">
              <div className="w-10 h-10 rounded-xl bg-[#ee8420] text-[#012a12] flex items-center justify-center mb-4">
                <LifeBuoy className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl font-bold tracking-tight">
                Check upcoming fixes first
              </h2>
              <p className="mt-2 text-sm text-white/78 leading-relaxed">
                Your issue might already be scheduled in the next GearPaddock update. Review the
                live fix list and release date on the Updates page.
              </p>
              <button
                type="button"
                onClick={onOpenUpdates}
                className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#ee8420] hover:text-white transition-colors cursor-pointer"
              >
                <span>Open Updates &amp; Patch Notes</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="bg-white border border-[#d4dfd6] rounded-3xl p-6 sm:p-7">
              <h2 className="font-display text-lg font-bold text-[#012a12] mb-4">
                Common questions
              </h2>
              <div className="divide-y divide-[#ecf1ed]">
                {FAQS.map((faq) => {
                  const isOpen = openFaq === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? '' : faq.id)}
                        aria-expanded={isOpen}
                        className="w-full py-3.5 flex items-start justify-between gap-3 text-left cursor-pointer group"
                      >
                        <span className="text-sm font-semibold text-[#0a1f13] group-hover:text-[#02431c]">
                          {faq.q}
                        </span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                          className="text-[#02431c] shrink-0 mt-0.5"
                        >
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="pb-4 text-sm text-[#3e5347] leading-relaxed">
                              {faq.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Admin-only Support Request Queue */}
        {isAdmin && (
          <section
            aria-label="Admin support queue"
            className="mt-12 bg-white border border-[#d4dfd6] rounded-3xl p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#ecf1ed]">
              <div>
                <h2 className="font-display text-xl font-bold text-[#012a12]">
                  Admin · Submitted support requests
                </h2>
                <p className="text-xs text-[#64796c] mt-0.5 tabular-nums">
                  {tickets.length} {tickets.length === 1 ? 'request' : 'requests'} saved locally
                  in this browser.
                </p>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-[#ecf1ed] rounded-xl">
                {(['all', 'open', 'resolved'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTicketFilter(mode)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors cursor-pointer ${
                      ticketFilter === mode
                        ? 'bg-[#02431c] text-white'
                        : 'text-[#3e5347] hover:text-[#012a12]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {filteredTickets.length === 0 ? (
              <p className="mt-5 text-sm text-[#64796c]">
                No support requests in this view yet.
              </p>
            ) : (
              <div className="divide-y divide-[#ecf1ed] mt-2">
                {filteredTickets.map((tkt) => (
                  <div key={tkt.id} className="py-5 space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono tabular-nums">
                          <span className="font-semibold text-[#02431c]">{tkt.reference}</span>
                          <span aria-hidden="true" className="text-[#9fb3a5]">·</span>
                          <span
                            className={
                              tkt.status === 'open'
                                ? 'text-[#d16e11] font-semibold'
                                : 'text-[#3e5347]'
                            }
                          >
                            {tkt.status === 'open' ? 'Open' : 'Resolved'}
                          </span>
                          <span aria-hidden="true" className="text-[#9fb3a5]">·</span>
                          <span className="text-[#64796c]">{tkt.topic}</span>
                          <span aria-hidden="true" className="text-[#9fb3a5]">·</span>
                          <span className="text-[#64796c]">{tkt.platform}</span>
                          <span aria-hidden="true" className="text-[#9fb3a5]">·</span>
                          <span className="text-[#64796c]">{tkt.version}</span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#012a12]">
                          {tkt.name}{' '}
                          <span className="font-mono font-normal text-xs text-[#64796c]">
                            ({tkt.email})
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleTicketStatus(tkt.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-[#02431c] bg-[#ecf1ed] hover:bg-[#dce6de] rounded-lg transition-colors cursor-pointer"
                        >
                          {tkt.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                        </button>
                        {confirmDeleteId === tkt.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteTicket(tkt.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#b85804] rounded-lg cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 text-xs text-[#64796c] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(tkt.id)}
                            aria-label={`Delete ticket ${tkt.reference}`}
                            className="w-8 h-8 rounded-lg text-[#64796c] hover:text-[#b85804] hover:bg-[#fff2e3] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-[#3e5347] leading-relaxed whitespace-pre-line">
                      {tkt.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
