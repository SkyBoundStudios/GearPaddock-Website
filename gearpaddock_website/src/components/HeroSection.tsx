import { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  AnimatePresence,
} from 'framer-motion';
import { ArrowDownRight, ArrowRight, Wrench } from 'lucide-react';
import { APP_SNAPSHOTS, SnapshotFrame, type SnapshotId } from './AppSnapshotData';
import type { PlatformId } from './platformData';

interface HeroSectionProps {
  detectedPlatform: PlatformId;
  detectedLabel: string;
  onPrimaryDownload: () => void;
  onSeeAllPlatforms: () => void;
}

function AmbientGear({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M84 12h32l4 21a68 68 0 0 1 16 7l18-12 23 23-12 18a68 68 0 0 1 7 16l21 4v32l-21 4a68 68 0 0 1-7 16l12 18-23 23-18-12a68 68 0 0 1-16 7l-4 21H84l-4-21a68 68 0 0 1-16-7l-18 12-23-23 12-18a68 68 0 0 1-7-16l-21-4V84l21-4a68 68 0 0 1 7-16L23 46l23-23 18 12a68 68 0 0 1 16-7l4-21Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="100" r="50" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 8" />
      <circle cx="100" cy="100" r="24" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const HEADLINE_WORDS = ['Keep', 'every', 'machine', 'field-ready.'];

export function HeroSection({
  detectedPlatform,
  detectedLabel,
  onPrimaryDownload,
  onSeeAllPlatforms,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<SnapshotId>('overview');

  const activeSnapshot =
    APP_SNAPSHOTS.find((snap) => snap.id === activeId) ?? APP_SNAPSHOTS[0];

  // Scroll-linked ambient gear & vertical depth parallax
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const gearRotate = useTransform(scrollYProgress, [0, 1], [0, 95]);
  const gearY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const stageScrollY = useTransform(scrollYProgress, [0, 1], [0, 44]);

  // 3D pointer tilt on interactive real-screenshot stage
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [6, -6]), {
    stiffness: 180,
    damping: 22,
  });
  const cardShiftX = useSpring(useTransform(pointerX, [-0.5, 0.5], [-14, 14]), {
    stiffness: 140,
    damping: 20,
  });
  const cardShiftY = useSpring(useTransform(pointerY, [-0.5, 0.5], [-10, 10]), {
    stiffness: 140,
    damping: 20,
  });

  // Magnetic primary button motion
  const btnX = useMotionValue(0);
  const btnY = useMotionValue(0);
  const btnSpringX = useSpring(btnX, { stiffness: 320, damping: 24 });
  const btnSpringY = useSpring(btnY, { stiffness: 320, damping: 24 });

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleStageLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const handleBtnMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    btnX.set(dx * 0.14);
    btnY.set(dy * 0.2);
  };

  const handleBtnLeave = () => {
    btnX.set(0);
    btnY.set(0);
  };

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-x-clip bg-[#f6f8f6]"
    >
      {/* Subtle precision dot grid fading cleanly toward edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 precision-grid opacity-55 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,#000_40%,transparent_100%)]"
      />

      {/* Scroll-driven architectural gear silhouette in official logo green */}
      <motion.div
        aria-hidden="true"
        style={{ rotate: gearRotate, y: gearY }}
        className="pointer-events-none absolute -right-28 top-12 w-[480px] h-[480px] md:w-[660px] md:h-[660px] text-[#02431c]/[0.055]"
      >
        <AmbientGear className="w-full h-full" />
      </motion.div>

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left column: Value proposition & primary download action */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm font-medium text-[#02431c] tracking-tight mb-5"
            >
              Equipment, parts &amp; maintenance app
            </motion.p>

            <h1 className="font-display font-bold text-[#012a12] tracking-[-0.03em] leading-[1.03] text-[clamp(2.45rem,4.7vw,4.15rem)] max-w-[13ch]">
              {HEADLINE_WORDS.map((word, idx) => (
                <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.22em]">
                  <motion.span
                    className={`inline-block ${idx === 3 ? 'text-[#ee8420]' : ''}`}
                    initial={{ y: '108%' }}
                    animate={{ y: '0%' }}
                    transition={{
                      duration: 0.58,
                      delay: 0.06 + idx * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 text-base md:text-lg leading-relaxed text-[#3e5347] max-w-[46ch]"
            >
              Track engine hours, manage spare parts on the shelf, call local shops, and log
              maintenance from one place—backed up directly on your device.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.button
                type="button"
                style={{ x: btnSpringX, y: btnSpringY }}
                onMouseMove={handleBtnMove}
                onMouseLeave={handleBtnLeave}
                onClick={onPrimaryDownload}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex items-center gap-3 px-6 py-3.5 text-sm md:text-base font-semibold text-white bg-[#02431c] hover:bg-[#0a5a2a] rounded-xl shadow-[0_14px_30px_-12px_rgba(2,67,28,0.45)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee8420]"
              >
                <span>Download for {detectedLabel}</span>
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#ee8420] text-[#012a12] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </motion.button>

              <button
                type="button"
                onClick={onSeeAllPlatforms}
                className="group inline-flex items-center gap-1.5 px-3 py-3 text-sm md:text-base font-medium text-[#02431c] hover:text-[#d16e11] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee8420]"
              >
                <span>All platforms</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </motion.div>

            {/* Unboxed metadata line per strict zero-pill rule */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.54 }}
              className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs md:text-sm text-[#64796c]"
            >
              <span>macOS</span>
              <span aria-hidden="true">·</span>
              <span>Windows</span>
              <span aria-hidden="true">·</span>
              <span>iOS</span>
              <span aria-hidden="true">·</span>
              <span>Android</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#02431c] font-medium">
                Detected {detectedPlatform === 'macos' ? 'Apple Desktop' : detectedLabel}
              </span>
            </motion.div>
          </div>

          {/* Right column: 3D-tilt real GearPaddock screenshot showcase */}
          <div
            ref={stageRef}
            onMouseMove={handleStageMove}
            onMouseLeave={handleStageLeave}
            className="lg:col-span-7 relative [perspective:1200px] pt-4 lg:pt-0"
          >
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              style={{ rotateX, rotateY, y: stageScrollY, transformStyle: 'preserve-3d' }}
              className="relative"
            >
              {/* Soft green-orange glow backdrop */}
              <div
                aria-hidden="true"
                className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-[#02431c]/14 via-transparent to-[#ee8420]/16 blur-2xl pointer-events-none"
              />

              {/* Real app window shell with crisp switcher */}
              <div className="relative bg-white rounded-2xl border border-[#d4dfd6] shadow-[0_32px_70px_-24px_rgba(1,42,18,0.28)] overflow-hidden">
                <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-2.5 bg-[#f6f8f6] border-b border-[#d4dfd6]">
                  <div
                    role="tablist"
                    aria-label="Hero app snapshot view"
                    className="inline-flex items-center gap-1 p-0.5 bg-[#ecf1ed] rounded-lg"
                  >
                    {APP_SNAPSHOTS.map((snap) => {
                      const isActive = snap.id === activeId;
                      return (
                        <button
                          key={snap.id}
                          role="tab"
                          type="button"
                          aria-selected={isActive}
                          onClick={() => setActiveId(snap.id)}
                          className={`relative px-3 py-1 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            isActive ? 'text-white' : 'text-[#3e5347] hover:text-[#012a12]'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="hero-real-snap-tab"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 bg-[#02431c] rounded-md"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{snap.tabLabel}</span>
                        </button>
                      );
                    })}
                  </div>

                  <a
                    href="#snapshots"
                    className="text-xs font-medium text-[#64796c] hover:text-[#02431c] transition-colors whitespace-nowrap shrink-0"
                  >
                    View all
                  </a>
                </div>

                <div className="relative overflow-hidden bg-white">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSnapshot.id}
                      initial={{ opacity: 0, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.985 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <SnapshotFrame snapshot={activeSnapshot} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Floating secondary depth card (lower-left) matching real Overview screenshot */}
              <motion.div
                style={{ x: cardShiftX, y: cardShiftY }}
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex items-center gap-3 absolute -bottom-6 -left-5 bg-[#02431c] text-white px-4 py-3 rounded-xl shadow-[0_18px_36px_-14px_rgba(1,42,18,0.45)] border border-[#0a5a2a]"
              >
                <div className="w-9 h-9 rounded-lg bg-[#ee8420] flex items-center justify-center text-[#012a12] shrink-0">
                  <Wrench className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs text-white/75 leading-tight">Fleet ready</p>
                  <p className="font-mono text-sm font-medium tabular-nums leading-tight mt-0.5">
                    5 / 6 units · 83%
                  </p>
                </div>
              </motion.div>

              {/* Floating secondary depth card (top-right) */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                className="hidden sm:block absolute -top-5 -right-4 bg-white text-[#012a12] px-4 py-2.5 rounded-xl border border-[#d4dfd6] shadow-[0_16px_32px_-16px_rgba(1,42,18,0.2)]"
              >
                <p className="text-[11px] text-[#64796c] leading-tight">Parts inventory</p>
                <p className="font-mono text-sm font-semibold tabular-nums leading-tight mt-0.5">
                  18 SKUs · Local backup
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
