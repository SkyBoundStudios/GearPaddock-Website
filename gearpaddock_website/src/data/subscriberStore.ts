export interface UpdateSubscriber {
  email: string;
  subscribedAt: string;
  updatesOnlyConsent: true;
  source: 'download_gate' | 'release_notes_form';
}

const SUBSCRIBERS_KEY = 'gearpaddock_update_subscribers_v1';
const UNLOCKED_EMAIL_KEY = 'gearpaddock_unlocked_email_v1';

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  return Boolean(trimmed && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed));
}

export function loadSubscribers(): UpdateSubscriber[] {
  try {
    const raw = localStorage.getItem(SUBSCRIBERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UpdateSubscriber[]) : [];
  } catch {
    return [];
  }
}

export function getUnlockedEmail(): string | null {
  try {
    const raw = localStorage.getItem(UNLOCKED_EMAIL_KEY);
    return raw && isValidEmail(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function registerUpdateSubscriber(
  rawEmail: string,
  source: UpdateSubscriber['source']
): { email: string; subscribers: UpdateSubscriber[] } {
  const email = rawEmail.trim().toLowerCase();
  const current = loadSubscribers();
  const exists = current.some((s) => s.email === email);
  const next: UpdateSubscriber[] = exists
    ? current
    : [
        {
          email,
          subscribedAt: new Date().toISOString(),
          updatesOnlyConsent: true,
          source,
        },
        ...current,
      ];

  try {
    localStorage.setItem(SUBSCRIBERS_KEY, JSON.stringify(next));
    localStorage.setItem(UNLOCKED_EMAIL_KEY, email);
  } catch {
    // Ignore storage errors
  }

  return { email, subscribers: next };
}

export function clearUnlockedEmail(): void {
  try {
    localStorage.removeItem(UNLOCKED_EMAIL_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function exportSubscribersCsv(subscribers: UpdateSubscriber[]): void {
  const header = 'email,subscribed_at,updates_only_consent,source';
  const rows = subscribers.map((s) =>
    [s.email, s.subscribedAt, String(s.updatesOnlyConsent), s.source]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(',')
  );
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'gearpaddock-update-subscribers.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
