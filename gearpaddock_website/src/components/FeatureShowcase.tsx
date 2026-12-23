import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, CloudOff, RefreshCw, Map as MapIcon, Fuel } from 'lucide-react';

const PADDOCKS = [
  {
    id: 'north',
    name: 'North Ridge',
    area: '142 ha',
    crop: 'Winter Wheat',
    passes: 6,
    lastOp: 'Fungicide spray · 3 days ago',
    d: 'M24,36 L142,20 L166,86 L46,102 Z',
  },
  {
    id: 'river',
    name: 'River Flat',
    area: '96 ha',
    crop: 'Lucerne Hay',
    passes: 9,
    lastOp: 'Cut and baled · 1 day ago',
    d: 'M154,24 L276,38 L260,110 L176,94 Z',
  },
  {
    id: 'dam',
    name: 'Dam Block',
    area: '78 ha',
    crop: 'Canola',
    passes: 4,
    lastOp: 'Soil sample logged · 6 days ago',
    d: 'M48,116 L168,100 L152,182 L30,170 Z',
  },
  {
    id: 'east',
    name: 'Back Forty',
    area: '54 ha',
    crop: 'Barley',
    passes: 5,
    lastOp: 'Boom check logged · 9 days ago',
    d: 'M180,108 L262,124 L278,186 L166,184 Z',
  },
];

const QUEUE_LOGS = [
  { id: 'l1', title: 'Sprayer calibration check', block: 'River Flat', time: '07:42' },
  { id: 'l2', title: 'Diesel fill · 180 L', block: 'Case Puma 165', time: '10:15' },
  { id: 'l3', title: 'Fence line inspection', block: 'Dam Block', time: '13:08' },
];

const SEASON_DATA = {
  spring: {
    label: 'Spring',
    total: '12,480 L',
    rows: [
      { label: 'Tractors', value: '6,820 L', pct: 55, color: 'bg-[#02431c]' },
      { label: 'Sprayers', value: '3,410 L', pct: 27, color: 'bg-[#ee8420]' },
      { label: 'Utilities', value: '2,250 L', pct: 18, color: 'bg-[#147a3e]' },
    ],
  },
  harvest: {
    label: 'Harvest',
    total: '21,940 L',
    rows: [
      { label: 'Harvesters', value: '11,620 L', pct: 53, color: 'bg-[#ee8420]' },
      { label: 'Tractors', value: '7,460 L', pct: 34, color: 'bg-[#02431c]' },
      { label: 'Utilities', value: '2,860 L', pct: 13, color: 'bg-[#147a3e]' },
    ],
  },
};

export function FeatureShowcase() {
  // Interactive card 01: Service hour-meter scrubber
  const [hours, setHours] = useState(215);
  const serviceInterval = 250;
  const cycleHours = hours % serviceInterval;
  const remaining = serviceInterval - cycleHours;
  const pct = Math.min(100, Math.round((cycleHours / serviceInterval) * 100));
  const ringRadius = 52;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference * (1 - pct / 100);
  const isDueSoon = remaining <= 40;

  // Interactive card 02: Offline / Synced toggle
  const [synced, setSynced] = useState(false);

  // Interactive card 03: Paddock map selection
  const [selectedPaddockId, setSelectedPaddockId] = useState('north');
  const selectedPaddock = PADDOCKS.find((p) => p.id === selectedPaddockId) ?? PADDOCKS[0];

  // Interactive card 04: Fuel ledger season switch
  const [season, setSeason] = useState<'spring' | 'harvest'>('spring');
  const activeSeason = SEASON_DATA[season];

  return (
    <section id="features" className="py-24 md:py-32 bg-[#f6f8f6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mb-14"
        >
          <p className="text-sm font-medium text-[#d16e11] mb-3">
            Built for shed and paddock
          </p>
          <h2 className="font-display font-bold text-[#012a12] text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.025em] leading-[1.08]">
            Tools that keep every season moving smoothly
          </h2>
        </motion.div>

        {/* Asymmetric bento grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 01. Service & Hour-Meter Tracking (wide card) */}
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-2 bg-white border border-[#d4dfd6] rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-8"
          >
            <div>
              <h3 className="font-display text-xl md:text-2xl font-semibold text-[#012a12] tracking-tight">
                01. Service &amp; Hour-Meter Tracking
              </h3>
              <p className="mt-2 text-sm md:text-base text-[#3e5347] max-w-[56ch]">
                Drag the engine-hour slider to see how GearPaddock surfaces upcoming 250-hour
                oil, filter, and grease intervals before downtime hits during a tight weather
                window.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center pt-4 border-t border-[#ecf1ed]">
              <div className="sm:col-span-8">
                <div className="flex items-baseline justify-between mb-3">
                  <label
                    htmlFor="hour-meter-slider"
                    className="text-sm font-medium text-[#0a1f13]"
                  >
                    Machine runtime
                  </label>
                  <span className="font-mono text-lg font-semibold text-[#012a12] tabular-nums">
                    {hours} hrs
                  </span>
                </div>
                <input
                  id="hour-meter-slider"
                  type="range"
                  min={0}
                  max={499}
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                  className="gp-slider w-full"
                />
                <div className="flex items-center justify-between text-xs font-mono text-[#64796c] mt-2 tabular-nums">
                  <span>0 hrs</span>
                  <span>250-hr service</span>
                  <span>500-hr major</span>
                </div>
              </div>

              <div className="sm:col-span-4 flex items-center justify-center sm:justify-end">
                <div className="relative w-32 h-32">
                  <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle
                      cx="64"
                      cy="64"
                      r={ringRadius}
                      fill="none"
                      stroke="#ecf1ed"
                      strokeWidth="10"
                    />
                    <motion.circle
                      cx="64"
                      cy="64"
                      r={ringRadius}
                      fill="none"
                      stroke={isDueSoon ? '#ee8420' : '#02431c'}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      animate={{ strokeDashoffset: dashOffset }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-xl font-bold text-[#012a12] tabular-nums leading-none">
                      {remaining}
                    </span>
                    <span className="text-[11px] text-[#64796c] mt-1">
                      {isDueSoon ? 'hrs · due soon' : 'hrs to service'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.article>

          {/* 02. Offline-First Field Sync */}
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#d4dfd6] rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-6"
          >
            <div>
              <h3 className="font-display text-xl font-semibold text-[#012a12] tracking-tight">
                02. Offline-First Field Sync
              </h3>
              <p className="mt-2 text-sm text-[#3e5347]">
                Zero bars out past the ridge? Logs queue locally and sync the moment you reach
                Wi-Fi.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setSynced((prev) => !prev)}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                  synced
                    ? 'bg-[#02431c] text-white hover:bg-[#0a5a2a]'
                    : 'bg-[#fff2e3] text-[#a95508] hover:bg-[#ffe5c8]'
                }`}
              >
                {synced ? (
                  <>
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    <span>Simulate Out in Paddock</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="w-4 h-4" aria-hidden="true" />
                    <span>Sync Queued Logs</span>
                  </>
                )}
              </button>

              <ul className="divide-y divide-[#ecf1ed]">
                {QUEUE_LOGS.map((entry, idx) => (
                  <motion.li
                    key={entry.id}
                    layout
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0a1f13] truncate">{entry.title}</p>
                      <p className="text-xs text-[#64796c] font-mono tabular-nums">
                        {entry.block} · {entry.time}
                      </p>
                    </div>
                    <AnimatePresence mode="wait">
                      {synced ? (
                        <motion.span
                          key="ok"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.6, opacity: 0 }}
                          transition={{ delay: idx * 0.07, duration: 0.2 }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#02431c] whitespace-nowrap shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Synced</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="q"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-xs font-medium text-[#d16e11] whitespace-nowrap shrink-0"
                        >
                          Queued
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.article>

          {/* 03. Paddock History & Maps */}
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#d4dfd6] rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-6"
          >
            <div>
              <h3 className="font-display text-xl font-semibold text-[#012a12] tracking-tight inline-flex items-center gap-2">
                <span>03. Paddock Maps</span>
              </h3>
              <p className="mt-2 text-sm text-[#3e5347]">
                Select a paddock block to inspect recent operations and total passes logged.
              </p>
            </div>

            <div className="bg-[#f6f8f6] rounded-xl border border-[#ecf1ed] p-3">
              <svg viewBox="0 0 304 204" className="w-full h-auto" role="group" aria-label="Interactive farm paddock map">
                {PADDOCKS.map((block) => {
                  const isSelected = block.id === selectedPaddockId;
                  return (
                    <motion.path
                      key={block.id}
                      d={block.d}
                      onClick={() => setSelectedPaddockId(block.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedPaddockId(block.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Select ${block.name}`}
                      aria-pressed={isSelected}
                      initial={false}
                      animate={{
                        fill: isSelected ? '#02431c' : '#e2eae4',
                        stroke: isSelected ? '#ee8420' : '#9fb3a5',
                        strokeWidth: isSelected ? 2.5 : 1.25,
                      }}
                      whileHover={{
                        fill: isSelected ? '#02431c' : '#cad8ce',
                      }}
                      transition={{ duration: 0.2 }}
                      className="cursor-pointer focus:outline-none"
                    />
                  );
                })}
              </svg>

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedPaddock.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="mt-3 pt-3 border-t border-[#d4dfd6] flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-sm text-[#012a12] flex items-center gap-1.5">
                      <MapIcon className="w-3.5 h-3.5 text-[#ee8420]" aria-hidden="true" />
                      <span>{selectedPaddock.name}</span>
                    </p>
                    <p className="text-xs text-[#64796c] mt-0.5">{selectedPaddock.lastOp}</p>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <p className="text-xs font-semibold text-[#02431c]">{selectedPaddock.area}</p>
                    <p className="text-[11px] text-[#64796c]">{selectedPaddock.passes} passes</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.article>

          {/* 04. Seasonal Fuel & Parts Ledger (wide card) */}
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-2 bg-white border border-[#d4dfd6] rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl md:text-2xl font-semibold text-[#012a12] tracking-tight">
                  04. Fuel &amp; Parts Ledger
                </h3>
                <p className="mt-2 text-sm md:text-base text-[#3e5347] max-w-[50ch]">
                  Compare diesel draw and replacement parts across equipment classes by season.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Season selector"
                className="inline-flex items-center gap-1 p-1 bg-[#ecf1ed] rounded-xl shrink-0"
              >
                {(['spring', 'harvest'] as const).map((key) => {
                  const active = season === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSeason(key)}
                      className={`relative px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? 'text-white' : 'text-[#3e5347] hover:text-[#012a12]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="season-ledger-tab"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-[#02431c] rounded-lg"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{SEASON_DATA[key].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-5 pt-4 border-t border-[#ecf1ed]">
              <div className="flex items-baseline justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-[#3e5347]">
                  <Fuel className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
                  <span>{activeSeason.label} diesel logged</span>
                </span>
                <span className="font-mono text-2xl font-bold text-[#012a12] tabular-nums">
                  {activeSeason.total}
                </span>
              </div>

              <div className="space-y-3.5">
                {activeSeason.rows.map((row) => (
                  <div key={row.label}>
                    <div className="flex items-baseline justify-between text-xs mb-1.5">
                      <span className="font-medium text-[#0a1f13]">{row.label}</span>
                      <span className="font-mono text-[#3e5347] tabular-nums">
                        {row.value} · {row.pct}%
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-[#ecf1ed] overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{ width: `${row.pct}%` }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full rounded-full ${row.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
