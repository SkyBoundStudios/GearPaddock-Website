import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { GearPaddockLogo } from './GearPaddockLogo';

const STEPS = [
  {
    number: '01',
    title: 'Install on your devices',
    body: 'Download GearPaddock on the shed desktop and every operator phone so the whole crew reads from the same ledger.',
  },
  {
    number: '02',
    title: 'Add paddocks and machines',
    body: 'Import boundary shapes or sketch blocks quickly, then enter tractors, headers, sprayers, and service intervals.',
  },
  {
    number: '03',
    title: 'Log every job offline',
    body: 'Record fuel fills, chemical rates, and maintenance notes in the paddock. Changes merge cleanly when reception returns.',
  },
];

export function WorkflowParallax() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const lineLength = useTransform(scrollYProgress, [0.18, 0.72], [0, 1]);
  const logoPlateY = useTransform(scrollYProgress, [0, 1], [28, -28]);

  return (
    <section
      id="workflow"
      ref={sectionRef}
      className="relative bg-[#012a12] text-white py-24 md:py-32 overflow-x-clip"
    >
      {/* Subtle architectural canopy grid */}
      <div aria-hidden="true" className="absolute inset-0 canopy-grid opacity-60 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left column: Illuminated official logo plate with parallax float */}
          <div className="lg:col-span-5">
            <motion.div
              style={{ y: logoPlateY }}
              className="relative bg-white rounded-3xl p-8 md:p-10 shadow-[0_32px_70px_-24px_rgba(0,0,0,0.55)]"
            >
              <div className="flex flex-col items-start gap-6">
                <GearPaddockLogo variant="full" className="h-9 sm:h-11" blendOnLight={false} />
                <div className="w-full h-px bg-[#ecf1ed]" />
                <div className="grid grid-cols-2 gap-6 w-full">
                  <div>
                    <p className="text-xs text-[#64796c]">Primary palette</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-[#02431c]" aria-hidden="true" />
                      <span className="font-mono text-xs text-[#012a12]">#02431C</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-[#64796c]">Signal accent</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-[#ee8420]" aria-hidden="true" />
                      <span className="font-mono text-xs text-[#012a12]">#EE8420</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-[#3e5347] leading-relaxed">
                  Designed for bright daylight readability in the cab and calm clarity at the
                  desk after dusk.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right column: Scroll-linked animated vertical connector & 3 steps */}
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#ee8420] mb-3">
              How it rolls out
            </p>
            <h2 className="font-display font-bold text-white text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.025em] leading-[1.08] mb-12">
              Up and running before the next gate swings open
            </h2>

            <div className="relative pl-10">
              {/* Background static track */}
              <div
                aria-hidden="true"
                className="absolute left-[11px] top-2 bottom-2 w-[2px] bg-white/15"
              />

              {/* Scroll-drawn harvest orange SVG line */}
              <svg
                aria-hidden="true"
                className="absolute left-[11px] top-2 bottom-2 w-[2px] h-[calc(100%-16px)] overflow-visible"
                preserveAspectRatio="none"
                viewBox="0 0 2 100"
              >
                <motion.line
                  x1="1"
                  y1="0"
                  x2="1"
                  y2="100"
                  stroke="#ee8420"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                  style={{ pathLength: lineLength }}
                />
              </svg>

              <div className="space-y-10">
                {STEPS.map((step, idx) => (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, x: 18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.45 }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="relative"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-10 top-1 w-6 h-6 rounded-full bg-[#02431c] border-2 border-[#ee8420] flex items-center justify-center font-mono text-[10px] font-semibold text-white"
                    >
                      {idx + 1}
                    </span>
                    <h3 className="font-display text-xl md:text-2xl font-semibold text-white tracking-tight">
                      {step.number}. {step.title}
                    </h3>
                    <p className="mt-2 text-sm md:text-base text-white/75 leading-relaxed max-w-[54ch]">
                      {step.body}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
