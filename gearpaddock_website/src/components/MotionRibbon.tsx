import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const ITEMS = [
  'Fleet Readiness',
  'Parts Inventory',
  'Service Logs',
  'Purchase List',
  'Local Shops',
  'Export & Backup',
];

function MiniGear({ rotate }: { rotate: ReturnType<typeof useTransform<number, number>> }) {
  return (
    <motion.svg
      style={{ rotate }}
      viewBox="0 0 24 24"
      className="w-5 h-5 text-[#ee8420] shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10.2 2.5h3.6l.5 2.4c.5.1 1 .3 1.4.6l2.1-1.2 2.5 2.5-1.2 2.1c.3.4.5.9.6 1.4l2.4.5v3.6l-2.4.5c-.1.5-.3 1-.6 1.4l1.2 2.1-2.5 2.5-2.1-1.2c-.4.3-.9.5-1.4.6l-.5 2.4h-3.6l-.5-2.4c-.5-.1-1-.3-1.4-.6l-2.1 1.2-2.5-2.5 1.2-2.1a6.4 6.4 0 0 1-.6-1.4l-2.4-.5v-3.6l2.4-.5c.1-.5.3-1 .6-1.4L3.7 6.8l2.5-2.5 2.1 1.2c.4-.3.9-.5 1.4-.6l.5-2.4Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.7" fill="currentColor" />
    </motion.svg>
  );
}

export function MotionRibbon() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const gearRotate = useTransform(scrollYProgress, [0, 1], [0, 260]);

  const repeated = [...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div
      ref={ref}
      className="relative bg-[#02431c] border-y border-[#0a5a2a] py-5 overflow-hidden select-none"
      aria-hidden="true"
    >
      <motion.div
        style={{ x }}
        className="flex items-center gap-10 whitespace-nowrap w-max"
      >
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-10">
            <span className="font-display text-lg md:text-xl font-semibold tracking-tight text-white/95">
              {label}
            </span>
            <MiniGear rotate={gearRotate} />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
