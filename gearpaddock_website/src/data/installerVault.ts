export type InstallerPlatformTag = 'Windows' | 'macOS' | 'Android' | 'iOS' | 'Other';

export interface StoredInstallerRecord {
  id: string;
  name: string;
  size: number;
  type: string;
  extension: string;
  platform: InstallerPlatformTag;
  lastModified: number;
  uploadedAt: number;
  sha256: string;
  blob: Blob;
}

const DB_NAME = 'gearpaddock_installer_vault';
const DB_VERSION = 1;
const STORE_NAME = 'installers';
const MAX_HASH_BYTES = 150 * 1024 * 1024; // 150 MB safeguard to keep UI snappy

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Could not open local installer vault.'));
  });
}

export function getExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx <= 0 || idx === fileName.length - 1) return '';
  return fileName.slice(idx).toLowerCase();
}

export function detectPlatformFromFileName(fileName: string): InstallerPlatformTag {
  const ext = getExtension(fileName);
  const lower = fileName.toLowerCase();
  if (['.exe', '.msi', '.msix', '.msixbundle', '.appx'].includes(ext)) return 'Windows';
  if (['.dmg', '.pkg'].includes(ext)) return 'macOS';
  if (['.apk', '.aab'].includes(ext)) return 'Android';
  if (['.ipa'].includes(ext)) return 'iOS';
  if (lower.includes('win')) return 'Windows';
  if (lower.includes('mac') || lower.includes('osx') || lower.includes('darwin')) return 'macOS';
  if (lower.includes('android')) return 'Android';
  if (lower.includes('ios') || lower.includes('iphone') || lower.includes('ipad')) return 'iOS';
  return 'Other';
}

export function describeFileType(fileName: string, mimeType: string): string {
  const ext = getExtension(fileName);
  const map: Record<string, string> = {
    '.exe': 'Windows Executable (.exe)',
    '.msi': 'Windows Installer (.msi)',
    '.msix': 'Windows App Package (.msix)',
    '.dmg': 'macOS Disk Image (.dmg)',
    '.pkg': 'macOS Installer (.pkg)',
    '.apk': 'Android Package (.apk)',
    '.aab': 'Android App Bundle (.aab)',
    '.ipa': 'iOS App Archive (.ipa)',
    '.zip': 'ZIP Archive (.zip)',
    '.gz': 'Compressed Archive (.gz)',
    '.appimage': 'Linux AppImage',
  };
  if (map[ext]) return map[ext];
  if (mimeType) return mimeType;
  if (ext) return `${ext.slice(1).toUpperCase()} File`;
  return 'Binary File';
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  const decimals = idx === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(decimals)} ${units[idx]}`;
}

export function formatFileDate(ms: number): string {
  if (!ms) return 'Unknown';
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function computeSha256(file: File): Promise<string> {
  if (file.size > MAX_HASH_BYTES) {
    return 'Skipped (file exceeds 150 MB hash limit)';
  }
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return 'Unavailable in this browser context';
  }
  try {
    const buffer = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return bytesToHex(new Uint8Array(digest));
  } catch {
    return 'Could not compute checksum';
  }
}

export async function listInstallers(): Promise<StoredInstallerRecord[]> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as StoredInstallerRecord[]) ?? [];
      items.sort((a, b) => b.uploadedAt - a.uploadedAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error ?? new Error('Failed to read saved installers.'));
    tx.oncomplete = () => db.close();
  });
}

export async function saveInstallerFile(file: File): Promise<StoredInstallerRecord> {
  const sha256 = await computeSha256(file);
  const record: StoredInstallerRecord = {
    id: `inst-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: file.name,
    size: file.size,
    type: describeFileType(file.name, file.type),
    extension: getExtension(file.name) || 'bin',
    platform: detectPlatformFromFileName(file.name),
    lastModified: file.lastModified || Date.now(),
    uploadedAt: Date.now(),
    sha256,
    blob: file,
  };

  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(record);
    req.onsuccess = () => resolve(record);
    req.onerror = () => reject(req.error ?? new Error('Could not save installer file.'));
    tx.oncomplete = () => db.close();
  });
}

export async function deleteInstallerFile(id: string): Promise<void> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Could not remove installer file.'));
    tx.oncomplete = () => db.close();
  });
}

export function triggerStoredDownload(record: StoredInstallerRecord): void {
  const url = URL.createObjectURL(record.blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = record.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
