import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, Mail } from 'lucide-react';
import { formatReleaseDate, type PatchNoteEntry } from '../data/updatesStore';
import { isValidEmail } from '../data/subscriberStore';

interface ReleaseNotesProps {
  patchNotes: PatchNoteEntry[];
  unlockedEmail: string | null;
  onRegisterEmail: (email: string, source: 'release_notes_form') => void;
  onOpenUpdates: () => void;
}

export function ReleaseNotes({
  patchNotes,
  unlockedEmail,
  onRegisterEmail,
  onOpenUpdates,
}: ReleaseNotesProps) {
  const topNotes = [...patchNotes]
    .sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''))
    .slice(0, 3);

  const [openId, setOpenId] = useState<string>(topNotes[0]?.id ?? '');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    onRegisterEmail(trimmed, 'release_notes_form');
  };

  return (
    <section id="releases" className="py-24 bg-white border-t border-[#d4dfd6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Live-synced Release Notes Accordion */}
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#d16e11] mb-3">
              Release notes
            </p>
            <h2 className="font-display font-bold text-[#012a12] text-[clamp(1.85rem,3vw,2.6rem)] tracking-[-0.025em] leading-[1.1] mb-8">
              What changed and what comes next
            </h2>

            <div className="divide-y divide-[#d4dfd6] border-y border-[#d4dfd6]">
              {topNotes.map((release) => {
                const isOpen = openId === release.id;
                return (
                  <div key={release.id}>
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : release.id)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee8420]"
                    >
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#012a12] group-hover:text-[#0a5a2a] transition-colors">
                          {release.version} · {release.title}
                        </h3>
                        <p className="text-xs font-mono text-[#64796c] mt-0.5 tabular-nums">
                          {formatReleaseDate(release.releaseDate)} ·{' '}
                          {release.status === 'upcoming' ? 'Upcoming' : 'Released'}
                        </p>
                      </div>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="text-[#02431c] shrink-0"
                      >
                        <ChevronDown className="w-5 h-5" aria-hidden="true" />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <ul className="pb-5 space-y-2.5 text-sm text-[#3e5347] leading-relaxed">
                            {release.changes.map((item) => (
                              <li key={item.id} className="flex items-start gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className={`mt-0.5 font-mono text-[11px] font-semibold w-16 shrink-0 ${
                                    item.category === 'Fixed'
                                      ? 'text-[#d16e11]'
                                      : 'text-[#02431c]'
                                  }`}
                                >
                                  {item.category}
                                </span>
                                <span>{item.text}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenUpdates}
              className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#02431c] hover:text-[#d16e11] transition-colors cursor-pointer"
            >
              <span>Open full updates &amp; patch notes page</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Release Notifications Form */}
          <div className="lg:col-span-5">
            <div className="bg-[#f6f8f6] border border-[#d4dfd6] rounded-3xl p-7 md:p-8">
              <div className="w-11 h-11 rounded-xl bg-[#02431c] text-[#ee8420] flex items-center justify-center mb-5">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>

              <h3 className="font-display text-2xl font-bold text-[#012a12] tracking-tight">
                Get update notices
              </h3>
              <p className="mt-2 text-sm text-[#3e5347] leading-relaxed">
                Sign up for update emails only—no marketing noise. This also unlocks all app
                downloads automatically.
              </p>

              <AnimatePresence mode="wait">
                {unlockedEmail ? (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 flex items-start gap-3 p-4 rounded-xl bg-[#02431c] text-white text-sm"
                  >
                    <Check className="w-5 h-5 text-[#ee8420] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">You are signed up &amp; unlocked</p>
                      <p className="text-white/80 text-xs mt-1">{unlockedEmail}</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-6 space-y-3"
                  >
                    <div>
                      <label htmlFor="release-email" className="sr-only">
                        Email address
                      </label>
                      <input
                        id="release-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="you@property.com"
                        className={`w-full px-4 py-3 text-sm bg-white border rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:ring-2 focus:ring-[#ee8420]/40 transition-colors ${
                          error ? 'border-[#d16e11]' : 'border-[#d4dfd6] focus:border-[#02431c]'
                        }`}
                      />
                      {error && (
                        <p className="mt-1.5 text-xs font-medium text-[#b85804]" role="alert">
                          {error}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#02431c] hover:bg-[#0a5a2a] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Sign Up for Updates
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
