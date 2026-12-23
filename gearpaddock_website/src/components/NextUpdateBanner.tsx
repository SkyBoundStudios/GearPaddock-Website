import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Wrench } from 'lucide-react';
import {
  formatReleaseDate,
  getDaysUntil,
  type NextUpdateInfo,
} from '../data/updatesStore';

interface NextUpdateBannerProps {
  nextUpdate: NextUpdateInfo;
  onOpenUpdates: () => void;
}

export function NextUpdateBanner({ nextUpdate, onOpenUpdates }: NextUpdateBannerProps) {
  const daysUntil = getDaysUntil(nextUpdate.releaseDate);
  const formattedDate = formatReleaseDate(nextUpdate.releaseDate);

  const countdownLabel =
    daysUntil === null
      ? 'Date scheduled'
      : daysUntil > 1
        ? `In ${daysUntil} days`
        : daysUntil === 1
          ? 'Tomorrow'
          : daysUntil === 0
            ? 'Releases today'
            : 'Target date passed';

  return (
    <section
      id="next-update"
      aria-label="Next update release date and planned fixes"
      className="py-16 md:py-20 bg-[#f6f8f6]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-3xl bg-[#02431c] text-white border border-[#0a5a2a] p-6 sm:p-8 md:p-10 shadow-[0_24px_60px_-28px_rgba(1,42,18,0.45)]"
        >
          {/* Subtle decorative canopy grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 canopy-grid opacity-45 pointer-events-none"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Release date, version, summary, CTA */}
            <div className="lg:col-span-5 flex flex-col items-start">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#ee8420] tabular-nums mb-3">
                <span>Next update</span>
                <span aria-hidden="true">·</span>
                <span>{nextUpdate.version}</span>
                <span aria-hidden="true">·</span>
                <span>{countdownLabel}</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-[1.12] text-white">
                {nextUpdate.title}
              </h2>

              <div className="mt-4 inline-flex items-center gap-2.5 text-sm font-medium text-white/95">
                <Calendar className="w-4 h-4 text-[#ee8420] shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">
                  Release date: {formattedDate}
                </span>
              </div>

              {nextUpdate.summary && (
                <p className="mt-3 text-sm text-white/75 leading-relaxed max-w-[46ch]">
                  {nextUpdate.summary}
                </p>
              )}

              <button
                type="button"
                onClick={onOpenUpdates}
                className="group mt-6 inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#012a12] bg-[#ee8420] hover:bg-[#f5973b] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>View all patch notes</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Right: Live list of what is being fixed */}
            <div className="lg:col-span-7 bg-[#012a12]/65 border border-white/12 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-white/10">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                  <Wrench className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
                  <span>What is being fixed</span>
                </span>
                <span className="font-mono text-xs text-white/65 tabular-nums">
                  {nextUpdate.fixes.length}{' '}
                  {nextUpdate.fixes.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              {nextUpdate.fixes.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {nextUpdate.fixes.map((fix, idx) => (
                    <motion.li
                      key={`${idx}-${fix}`}
                      initial={{ opacity: 0, x: 8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: idx * 0.05 }}
                      className="flex items-start gap-3 text-sm text-white/88 leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 font-mono text-[11px] font-semibold text-[#ee8420] tabular-nums shrink-0"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{fix}</span>
                    </motion.li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-white/65">
                  No fixes listed yet. Sign in on the Updates page to add upcoming items.
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
