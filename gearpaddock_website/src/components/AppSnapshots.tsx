import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { APP_SNAPSHOTS, SnapshotFrame, type SnapshotId } from './AppSnapshotData';

export function AppSnapshots() {
  const [activeId, setActiveId] = useState<SnapshotId>('overview');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeIndex = APP_SNAPSHOTS.findIndex((s) => s.id === activeId);
  const activeSnapshot = APP_SNAPSHOTS[activeIndex] ?? APP_SNAPSHOTS[0];

  const goPrev = () => {
    const prevIdx = (activeIndex - 1 + APP_SNAPSHOTS.length) % APP_SNAPSHOTS.length;
    setActiveId(APP_SNAPSHOTS[prevIdx].id);
  };

  const goNext = () => {
    const nextIdx = (activeIndex + 1) % APP_SNAPSHOTS.length;
    setActiveId(APP_SNAPSHOTS[nextIdx].id);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <section id="snapshots" className="py-24 md:py-32 bg-white border-b border-[#d4dfd6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section header + segmented view switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-sm font-medium text-[#d16e11] mb-3">
              Inside GearPaddock
            </p>
            <h2 className="font-display font-bold text-[#012a12] text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.025em] leading-[1.08]">
              Actual snapshots from the live app
            </h2>
          </motion.div>

          <div
            role="tablist"
            aria-label="App snapshot selector"
            className="inline-flex items-center gap-1 p-1.5 bg-[#ecf1ed] border border-[#d4dfd6] rounded-2xl self-start lg:self-auto"
          >
            {APP_SNAPSHOTS.map((snap) => {
              const isActive = snap.id === activeId;
              return (
                <button
                  key={snap.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(snap.id)}
                  className={`relative px-4 py-2 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee8420] ${
                    isActive ? 'text-white' : 'text-[#3e5347] hover:text-[#012a12]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="snapshot-showcase-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#02431c] rounded-xl"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{snap.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main featured snapshot stage */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
        >
          {/* Large crisp screenshot frame */}
          <div className="lg:col-span-8">
            <div className="relative group rounded-2xl border border-[#d4dfd6] bg-[#f6f8f6] p-2 sm:p-3 shadow-[0_28px_70px_-32px_rgba(1,42,18,0.28)]">
              <div className="relative overflow-hidden rounded-xl border border-[#d4dfd6]/80">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSnapshot.id}
                    initial={{ opacity: 0, scale: 1.025 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.985 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="cursor-zoom-in"
                    onClick={() => setLightboxOpen(true)}
                  >
                    <SnapshotFrame snapshot={activeSnapshot} />
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Expand ${activeSnapshot.title} screenshot`}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#02431c]/90 hover:bg-[#02431c] backdrop-blur-sm rounded-lg absolute bottom-3.5 right-3.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[#ee8420]" aria-hidden="true" />
                  <span>Full View</span>
                </button>
              </div>

              {/* Arrow controls inside frame gutter */}
              <div className="mt-3 flex items-center justify-between gap-4 px-1">
                <p className="text-xs font-mono text-[#64796c] tabular-nums">
                  {activeSnapshot.index} / 0{APP_SNAPSHOTS.length} · {activeSnapshot.subtitle}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous screenshot"
                    className="w-8 h-8 rounded-lg border border-[#d4dfd6] bg-white hover:bg-[#ecf1ed] text-[#02431c] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next screenshot"
                    className="w-8 h-8 rounded-lg border border-[#d4dfd6] bg-white hover:bg-[#ecf1ed] text-[#02431c] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right detail column synchronized to selected screenshot */}
          <div className="lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSnapshot.id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div>
                  <p className="font-mono text-xs font-medium text-[#d16e11] tabular-nums mb-2">
                    Screen {activeSnapshot.index}
                  </p>
                  <h3 className="font-display text-2xl md:text-3xl font-bold text-[#012a12] tracking-tight">
                    {activeSnapshot.title}
                  </h3>
                  <p className="mt-3 text-sm md:text-base text-[#3e5347] leading-relaxed">
                    {activeSnapshot.description}
                  </p>
                </div>

                <ul className="space-y-3 pt-4 border-t border-[#ecf1ed]">
                  {activeSnapshot.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-[#3e5347]">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 w-5 h-5 rounded-full bg-[#02431c] text-[#ee8420] flex items-center justify-center shrink-0"
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#02431c] hover:text-[#d16e11] transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  <span>Inspect full resolution</span>
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Thumbnail switcher row showing all 3 screenshots simultaneously */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {APP_SNAPSHOTS.map((snap) => {
            const isActive = snap.id === activeId;
            return (
              <motion.button
                key={snap.id}
                type="button"
                onClick={() => setActiveId(snap.id)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className={`group text-left rounded-2xl p-2 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee8420] ${
                  isActive
                    ? 'border-[#ee8420] bg-[#fff2e3]/45 shadow-[0_14px_30px_-20px_rgba(238,132,32,0.55)]'
                    : 'border-[#d4dfd6] bg-[#f6f8f6] hover:border-[#02431c]/50'
                }`}
              >
                <div className="rounded-xl overflow-hidden border border-[#d4dfd6]/80">
                  <SnapshotFrame snapshot={snap} />
                </div>
                <div className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-1">
                  <span className="font-display text-sm font-semibold text-[#012a12]">
                    {snap.index}. {snap.tabLabel}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      isActive ? 'text-[#d16e11]' : 'text-[#64796c]'
                    }`}
                  >
                    {isActive ? 'Viewing' : 'Preview'}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Full-resolution lightbox viewer */}
      <AnimatePresence>
        {lightboxOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeSnapshot.title} full view`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxOpen(false)}
              className="absolute inset-0 bg-[#012a12]/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-6xl bg-white rounded-2xl p-3 sm:p-4 shadow-2xl border border-[#d4dfd6]"
            >
              <div className="flex items-center justify-between gap-4 px-2 pb-3">
                <div>
                  <h4 className="font-display font-bold text-base sm:text-lg text-[#012a12]">
                    {activeSnapshot.index}. {activeSnapshot.title}
                  </h4>
                  <p className="text-xs text-[#64796c]">{activeSnapshot.subtitle}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous screenshot"
                    className="w-9 h-9 rounded-lg border border-[#d4dfd6] bg-[#f6f8f6] hover:bg-[#ecf1ed] text-[#02431c] inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next screenshot"
                    className="w-9 h-9 rounded-lg border border-[#d4dfd6] bg-[#f6f8f6] hover:bg-[#ecf1ed] text-[#02431c] inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close full view"
                    className="w-9 h-9 rounded-lg bg-[#02431c] hover:bg-[#0a5a2a] text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-[#d4dfd6]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSnapshot.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <SnapshotFrame snapshot={activeSnapshot} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
