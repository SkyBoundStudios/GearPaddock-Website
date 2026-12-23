export type PlatformId = 'macos' | 'windows' | 'ios' | 'android';

export interface PlatformBuild {
  id: string;
  label: string;
  fileName: string;
  size: string;
  requirement: string;
  checksum: string;
  /** Optional live hosted URL (e.g. GitHub Releases, R2, S3, App Store) or /downloads/... path */
  downloadUrl?: string;
}

export interface BuildOverride {
  downloadUrl?: string;
  fileName?: string;
  size?: string;
  checksum?: string;
}

export type BuildOverridesMap = Record<string, BuildOverride>;

export interface PlatformSpec {
  id: PlatformId;
  name: string;
  shortLabel: string;
  channelNote: string;
  summary: string;
  deliveryType: 'installer' | 'store';
  builds: PlatformBuild[];
  highlights: string[];
}

const DOWNLOADS_STORAGE_KEY = 'gearpaddock_download_links_v1';

export const PLATFORMS: PlatformSpec[] = [
  {
    id: 'macos',
    name: 'macOS',
    shortLabel: 'macOS',
    channelNote: 'Universal Desktop · Signed DMG',
    summary:
      'Built for the farm office Mac with native menu-bar sync status, full keyboard shortcuts, and automatic offline backups.',
    deliveryType: 'installer',
    builds: [
      {
        id: 'mac-arm64',
        label: 'Apple Silicon',
        fileName: 'GearPaddock-arm64.dmg',
        size: '84 MB',
        requirement: 'macOS 13 Ventura or later · M1–M4',
        checksum: '9f3c7e2a4b810d5e6c4a2f1b8e9d0c3a5f7b2d4e8c1a6b9f0e3d5c7a2b4f8e1c',
      },
      {
        id: 'mac-x64',
        label: 'Intel',
        fileName: 'GearPaddock-x64.dmg',
        size: '89 MB',
        requirement: 'macOS 13 Ventura or later · Intel x86_64',
        checksum: '4a7b9c1d2e3f5a6b8c0d1e2f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b',
      },
    ],
    highlights: [
      'Local SQLite ledger for instant offline search',
      'Drag-and-drop CSV and paddock boundary imports',
      'Exports printable service sheets in PDF format',
    ],
  },
  {
    id: 'windows',
    name: 'Windows',
    shortLabel: 'Windows',
    channelNote: 'Desktop Installer · Signed EXE',
    summary:
      'Fast desktop workspace for shed PCs and rugged field tablets with full offline cache and dual-screen paddock tables.',
    deliveryType: 'installer',
    builds: [
      {
        id: 'win-x64',
        label: 'x64 Installer',
        fileName: 'GearPaddock-Setup-x64.exe',
        size: '78 MB',
        requirement: 'Windows 10 / 11 (64-bit)',
        checksum: '7d2e4f6a8b0c1d3e5f7a9b1c3d5e7f9a1b3c5d7e9f1a3b5c7d9e1f3a5b7c9d1e',
      },
      {
        id: 'win-arm64',
        label: 'ARM64',
        fileName: 'GearPaddock-Setup-arm64.exe',
        size: '74 MB',
        requirement: 'Windows 11 on ARM (Snapdragon)',
        checksum: '2b4c6d8e0f1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1d3e5f7a9b1c3d5e7f9a1b3c',
      },
    ],
    highlights: [
      'Low memory footprint for older workshop machines',
      'Automatic local backup to USB or network drive',
      'Touch-friendly layout for Windows tablets in the cab',
    ],
  },
  {
    id: 'ios',
    name: 'iOS',
    shortLabel: 'iOS',
    channelNote: 'iPhone & iPad · App Store',
    summary:
      'Glanceable cab-ready interface with oversized touch targets, offline map caching, and quick voice-to-note job entry.',
    deliveryType: 'store',
    builds: [
      {
        id: 'ios-app',
        label: 'iPhone & iPad',
        fileName: 'GearPaddock-iOS.ipa',
        size: '46 MB',
        requirement: 'iOS / iPadOS 16 or later',
        checksum: '6c8e0a2b4d6f8a0c2e4b6d8f0a2c4e6b8d0f2a4c6e8b0d2f4a6c8e0b2d4f6a8c',
      },
    ],
    highlights: [
      'High-contrast daylight theme tuned for sunny cabs',
      'Snap receipts and parts labels directly to a machine',
      'Background sync over Wi-Fi when back at the shed',
    ],
  },
  {
    id: 'android',
    name: 'Android',
    shortLabel: 'Android',
    channelNote: 'Phone & Tablet · Google Play / APK',
    summary:
      'Designed to run reliably on rugged workshop phones and cab mounts with minimal battery draw and full offline storage.',
    deliveryType: 'store',
    builds: [
      {
        id: 'android-play',
        label: 'Google Play',
        fileName: 'GearPaddock-Universal.apk',
        size: '44 MB',
        requirement: 'Android 10 or later',
        checksum: '5e7a9c1e3b5d7f9a1c3e5b7d9f1a3c5e7b9d1f3a5c7e9b1d3f5a7c9e1b3d5f7a',
      },
      {
        id: 'android-apk',
        label: 'Direct APK',
        fileName: 'GearPaddock-arm64.apk',
        size: '41 MB',
        requirement: 'Android 10 or later · Sideload ready',
        checksum: '1a3c5e7b9d1f3a5c7e9b1d3f5a7c9e1b3d5f7a9c1e3b5d7f9a1c3e5b7d9f1a3c',
      },
    ],
    highlights: [
      'Zero background GPS drain when idle in the pocket',
      'Direct APK option for managed fleet devices',
      'Instant queue view shows unsynced paddock records',
    ],
  },
];

/**
 * Only allow https://, http://, or root-relative /downloads/... URLs.
 */
export function sanitizeDownloadUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function loadBuildOverrides(): BuildOverridesMap {
  try {
    const raw = localStorage.getItem(DOWNLOADS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as BuildOverridesMap) : {};
  } catch {
    return {};
  }
}

export function saveBuildOverrides(overrides: BuildOverridesMap): void {
  try {
    localStorage.setItem(DOWNLOADS_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage errors
  }
}

export function applyBuildOverrides(
  platforms: PlatformSpec[],
  overrides: BuildOverridesMap
): PlatformSpec[] {
  return platforms.map((platform) => ({
    ...platform,
    builds: platform.builds.map((build) => {
      const ov = overrides[build.id];
      if (!ov) return build;
      return {
        ...build,
        fileName: ov.fileName?.trim() || build.fileName,
        size: ov.size?.trim() || build.size,
        checksum: ov.checksum?.trim() || build.checksum,
        downloadUrl: sanitizeDownloadUrl(ov.downloadUrl),
      };
    }),
  }));
}

export function detectUserPlatform(): PlatformId {
  if (typeof navigator === 'undefined') return 'macos';
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  if (/win/.test(ua)) return 'windows';
  return 'macos';
}
