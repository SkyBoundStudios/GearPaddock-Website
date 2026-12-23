export type SupportTopic =
  | 'Installation & Setup'
  | 'Bug Report'
  | 'Data & Backup'
  | 'Feature Request'
  | 'Other';

export type SupportPlatform = 'Windows' | 'macOS' | 'iOS' | 'Android' | 'Not sure';

export type SupportStatus = 'open' | 'resolved';

export interface SupportTicket {
  id: string;
  reference: string;
  name: string;
  email: string;
  topic: SupportTopic;
  platform: SupportPlatform;
  version: string;
  message: string;
  status: SupportStatus;
  createdAt: string;
}

const SUPPORT_KEY = 'gearpaddock_support_tickets_v1';

export function loadSupportTickets(): SupportTicket[] {
  try {
    const raw = localStorage.getItem(SUPPORT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SupportTicket[]) : [];
  } catch {
    return [];
  }
}

export function saveSupportTickets(tickets: SupportTicket[]): void {
  try {
    localStorage.setItem(SUPPORT_KEY, JSON.stringify(tickets));
  } catch {
    // Ignore storage errors
  }
}

export function createSupportTicket(input: {
  name: string;
  email: string;
  topic: SupportTopic;
  platform: SupportPlatform;
  version: string;
  message: string;
}): SupportTicket {
  const year = new Date().getFullYear();
  const code = String(Math.floor(1000 + Math.random() * 9000));
  return {
    id: `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    reference: `GP-${year}-${code}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    topic: input.topic,
    platform: input.platform,
    version: input.version.trim() || 'Not specified',
    message: input.message.trim(),
    status: 'open',
    createdAt: new Date().toISOString(),
  };
}
