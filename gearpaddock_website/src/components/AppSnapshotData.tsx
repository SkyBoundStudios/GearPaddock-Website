export type SnapshotId = 'overview' | 'machinery' | 'setup';

export interface AppSnapshot {
  id: SnapshotId;
  index: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  description: string;
  src: string;
  alt: string;
  /** Top crop percentage inside a 1279/626 frame to trim the blank strip on the overview capture */
  cropTopPercent?: number;
  highlights: string[];
}

export const APP_SNAPSHOTS: AppSnapshot[] = [
  {
    id: 'overview',
    index: '01',
    tabLabel: 'Overview',
    title: 'Overview Dashboard',
    subtitle: 'Fleet readiness · Parts stock · Service queue',
    description:
      'See ready machines, low-stock parts, upcoming service items, and total parts-room value the moment you open GearPaddock.',
    src: '/assets/aistudio/Screenshot_2026-12-23_155247_99d969c8.png',
    alt: 'GearPaddock Overview dashboard showing fleet readiness at 5 of 6 units, 8 low stock parts, 2 service attention alerts, and parts room value',
    cropTopPercent: -14.856,
    highlights: [
      'Live fleet readiness ring and down-unit counter',
      'Low-stock parts bar linked straight to your purchase list',
      'Quick search across equipment, SKUs, and one-click backup',
    ],
  },
  {
    id: 'machinery',
    index: '02',
    tabLabel: 'Machinery',
    title: 'Machinery & Service Drawer',
    subtitle: 'Equipment photos · Hour-meter alerts · One-tap logging',
    description:
      'Inspect every tractor, sprayer, and implement in detail with photos, status tracking, overdue service interval bars, and instant edit or log actions.',
    src: '/assets/aistudio/Screenshot_2026-12-23_155356_9524d696.png',
    alt: 'GearPaddock Machinery detail drawer displaying the High-Clearance Boom Sprayer SP-302 marked In Maintenance with Log Service, Edit, and Delete controls',
    highlights: [
      'Clear status labels for operational and maintenance units',
      'Visual service-interval progress bar flags overdue hours',
      'Direct Log Service, Edit, and Delete controls per machine',
    ],
  },
  {
    id: 'setup',
    index: '03',
    tabLabel: 'Setup',
    title: 'Guided 6-Step Setup',
    subtitle: 'Local account · Crew · Fleet · Parts dealers',
    description:
      'Get your operation running in minutes with a calm step-by-step wizard covering your local owner profile, company details, workers, machinery, and nearby shops.',
    src: '/assets/aistudio/Screenshot_2026-12-23_155425_404aa2b2.png',
    alt: 'GearPaddock Setup wizard showing Step 1 of 6 Sign In screen with local account creation and sidebar progress through Company, Workers, Machinery, Shops, and Ready',
    highlights: [
      'Create a local owner account with offline device storage',
      'Add crew roles, fleet units, and preferred local parts dealers',
      'Skip setup anytime and configure items later in Settings',
    ],
  },
];

interface SnapshotImageProps {
  snapshot: AppSnapshot;
  className?: string;
}

/**
 * Renders any attached GearPaddock app screenshot cleanly inside a unified
 * 1279:626 frame, cropping out the blank top strip on the Overview capture.
 */
export function SnapshotFrame({ snapshot, className = '' }: SnapshotImageProps) {
  const hasTopCrop = typeof snapshot.cropTopPercent === 'number';

  return (
    <div
      className={`relative aspect-[1279/626] w-full overflow-hidden bg-white select-none ${className}`}
    >
      <img
        src={snapshot.src}
        alt={snapshot.alt}
        referrerPolicy="no-referrer"
        draggable={false}
        className={
          hasTopCrop
            ? 'absolute left-0 w-full h-auto max-w-none pointer-events-none'
            : 'w-full h-full object-cover object-top pointer-events-none'
        }
        style={hasTopCrop ? { top: `${snapshot.cropTopPercent}%` } : undefined}
      />
    </div>
  );
}
