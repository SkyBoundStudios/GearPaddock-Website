export type ChangeCategory = 'Fixed' | 'Added' | 'Improved';

export interface ChangeItem {
  id: string;
  category: ChangeCategory;
  text: string;
}

export interface PatchNoteEntry {
  id: string;
  version: string;
  title: string;
  /** ISO date string (YYYY-MM-DD) */
  releaseDate: string;
  status: 'upcoming' | 'released';
  summary: string;
  changes: ChangeItem[];
}

export interface NextUpdateInfo {
  version: string;
  title: string;
  /** ISO date string (YYYY-MM-DD) */
  releaseDate: string;
  summary: string;
  fixes: string[];
}

export interface UpdatesState {
  nextUpdate: NextUpdateInfo;
  patchNotes: PatchNoteEntry[];
  lastUpdated: string;
}

const STORAGE_KEY = 'gearpaddock_updates_v1';
const ADMIN_CRED_KEY = 'gearpaddock_admin_cred_v1';
const ADMIN_SESSION_KEY = 'gearpaddock_admin_session_v1';

export const DEFAULT_UPDATES_STATE: UpdatesState = {
  lastUpdated: '2026-12-23',
  nextUpdate: {
    version: 'v1.4.0',
    title: 'Service intervals, reorder math & backup polish',
    releaseDate: '2027-01-18',
    summary:
      'Focused reliability release targeting maintenance reset accuracy, parts reorder quantities, and local backup timestamps.',
    fixes: [
      'Fixes overdue service interval bars occasionally staying red after logging a reset on sprayers like SP-302.',
      'Resolves duplicate part reorder quantities when sending low-stock SKUs directly to the Purchase List.',
      'Fixes Export & Backup filenames stamping UTC time instead of your local device date and time.',
      'Improves touch target spacing inside the Machinery detail drawer on smaller cab tablets.',
    ],
  },
  patchNotes: [
    {
      id: 'rel-1-4-0',
      version: 'v1.4.0',
      title: 'Service intervals, reorder math & backup polish',
      releaseDate: '2027-01-18',
      status: 'upcoming',
      summary:
        'Scheduled maintenance release resolving known edge cases in service resets, reorder counts, and backup exports.',
      changes: [
        {
          id: 'c-140-1',
          category: 'Fixed',
          text: 'Overdue service interval progress bar clears immediately after a new service log is saved.',
        },
        {
          id: 'c-140-2',
          category: 'Fixed',
          text: 'Purchase List prevents duplicate reorder entries for low-stock SKUs added twice in one session.',
        },
        {
          id: 'c-140-3',
          category: 'Fixed',
          text: 'Export & Backup archive timestamps now use local system time instead of UTC.',
        },
        {
          id: 'c-140-4',
          category: 'Improved',
          text: 'Larger button hit areas for Log Service, Edit, and Delete inside the Machinery drawer.',
        },
      ],
    },
    {
      id: 'rel-1-3-2',
      version: 'v1.3.2',
      title: 'Parts room valuation & quick search fixes',
      releaseDate: '2026-12-10',
      status: 'released',
      summary:
        'Stability update tightening Overview KPI totals and instant SKU filtering across large parts inventories.',
      changes: [
        {
          id: 'c-132-1',
          category: 'Fixed',
          text: 'Corrected rounding drift on Parts room value totals when mixing boxed and single-unit SKUs.',
        },
        {
          id: 'c-132-2',
          category: 'Fixed',
          text: 'Header search bar now matches partial machine codes (e.g. "SP-3") without requiring dashes.',
        },
        {
          id: 'c-132-3',
          category: 'Improved',
          text: 'Faster startup load for local device storage workspaces with 100+ service logs.',
        },
      ],
    },
    {
      id: 'rel-1-3-0',
      version: 'v1.3.0',
      title: 'Guided 6-step setup & local shop directory',
      releaseDate: '2026-11-14',
      status: 'released',
      summary:
        'Introduced the calm onboarding wizard covering owner profile, company details, workers, machinery, and nearby parts dealers.',
      changes: [
        {
          id: 'c-130-1',
          category: 'Added',
          text: 'Six-step setup wizard with a Skip Setup option for immediate workspace access.',
        },
        {
          id: 'c-130-2',
          category: 'Added',
          text: 'Local Shops directory to save dealer phone numbers and call parts counters quickly.',
        },
        {
          id: 'c-130-3',
          category: 'Improved',
          text: 'Fleet readiness ring clearly highlights units currently in the shop or down for repair.',
        },
      ],
    },
    {
      id: 'rel-1-2-4',
      version: 'v1.2.4',
      title: 'Machinery detail drawer & photo previews',
      releaseDate: '2026-10-08',
      status: 'released',
      summary:
        'Redesigned equipment inspection drawer with clearer maintenance progress indicators and direct backup export.',
      changes: [
        {
          id: 'c-124-1',
          category: 'Added',
          text: 'Slide-over Machinery detail drawer featuring equipment photography and overdue-hour warnings.',
        },
        {
          id: 'c-124-2',
          category: 'Fixed',
          text: 'Fixed sidebar scroll clipping on shorter laptop screens when Settings and Export & Backup are both visible.',
        },
      ],
    },
  ],
};

export function loadUpdatesState(): UpdatesState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_UPDATES_STATE;
    const parsed = JSON.parse(raw) as Partial<UpdatesState>;
    if (
      parsed &&
      parsed.nextUpdate &&
      typeof parsed.nextUpdate.version === 'string' &&
      Array.isArray(parsed.patchNotes)
    ) {
      return {
        nextUpdate: {
          version: parsed.nextUpdate.version,
          title: parsed.nextUpdate.title ?? '',
          releaseDate: parsed.nextUpdate.releaseDate ?? '2027-01-18',
          summary: parsed.nextUpdate.summary ?? '',
          fixes: Array.isArray(parsed.nextUpdate.fixes) ? parsed.nextUpdate.fixes : [],
        },
        patchNotes: parsed.patchNotes,
        lastUpdated: parsed.lastUpdated ?? new Date().toISOString().slice(0, 10),
      };
    }
    return DEFAULT_UPDATES_STATE;
  } catch {
    return DEFAULT_UPDATES_STATE;
  }
}

export function saveUpdatesState(state: UpdatesState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetUpdatesState(): UpdatesState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_UPDATES_STATE;
}

export function formatReleaseDate(iso: string): string {
  if (!iso) return 'Date TBD';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(year, month, day);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDaysUntil(iso: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const target = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / 86400000);
}

/* ---------- Local Admin Auth (Salted SHA-256 via Web Crypto) ---------- */

interface StoredAdminCred {
  email: string;
  salt: string;
  hash: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassphrase(passphrase: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${passphrase}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

export function getStoredAdminEmail(): string | null {
  try {
    const raw = localStorage.getItem(ADMIN_CRED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAdminCred;
    return parsed?.email || null;
  } catch {
    return null;
  }
}

export function hasAdminCredentials(): boolean {
  return getStoredAdminEmail() !== null;
}

export async function createAdminCredentials(email: string, password: string): Promise<void> {
  const saltBytes = new Uint8Array(16);
  crypto.getRandomValues(saltBytes);
  const salt = bytesToHex(saltBytes);
  const hash = await hashPassphrase(password, salt);
  const cred: StoredAdminCred = {
    email: email.trim().toLowerCase(),
    salt,
    hash,
  };
  localStorage.setItem(ADMIN_CRED_KEY, JSON.stringify(cred));
  sessionStorage.setItem(ADMIN_SESSION_KEY, cred.email);
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<boolean> {
  try {
    const raw = localStorage.getItem(ADMIN_CRED_KEY);
    if (!raw) return false;
    const cred = JSON.parse(raw) as StoredAdminCred;
    if (cred.email !== email.trim().toLowerCase()) return false;
    const computed = await hashPassphrase(password, cred.salt);
    if (computed !== cred.hash) return false;
    sessionStorage.setItem(ADMIN_SESSION_KEY, cred.email);
    return true;
  } catch {
    return false;
  }
}

export function getActiveAdminSession(): string | null {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY);
  } catch {
    return null;
  }
}

export function signOutAdminSession(): void {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function resetAdminCredentials(): void {
  try {
    localStorage.removeItem(ADMIN_CRED_KEY);
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
