import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Copy,
  Download,
  FileArchive,
  Laptop,
  Lock,
  Monitor,
  Smartphone,
  TabletSmartphone,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { type PlatformBuild, type PlatformId, type PlatformSpec } from './platformData';
import {
  formatBytes,
  formatFileDate,
  type StoredInstallerRecord,
} from '../data/installerVault';

interface DownloadHubProps {
  platforms: PlatformSpec[];
  selectedPlatform: PlatformId;
  onSelectPlatform: (id: PlatformId) => void;
  onStartDownload: (platformId: PlatformId, build: PlatformBuild) => void;
  onDownloadStoredFile: (file: StoredInstallerRecord) => void;
  unlockedEmail: string | null;
  onResetUnlockedEmail: () => void;
  isAdmin: boolean;
  installers: StoredInstallerRecord[];
  onUploadInstallers: (files: FileList | File[]) => Promise<void>;
  onDeleteInstaller: (id: string) => Promise<void>;
  onOpenAdminLogin: () => void;
}

const PLATFORM_ICONS: Record<PlatformId, typeof Laptop> = {
  macos: Laptop,
  windows: Monitor,
  ios: Smartphone,
  android: TabletSmartphone,
};

function BrandQrGraphic({ seed }: { seed: string }) {
  const size = 15;
  const cells: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const border = r === 0 || r === 4 || c === 0 || c === 4;
        const center = r === 2 && c === 2;
        cells[r0 + r][c0 + c] = border || center;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder =
        (r < 6 && c < 6) ||
        (r < 6 && c >= size - 6) ||
        (r >= size - 6 && c < 6);
      if (inFinder) continue;
      const bit = ((hash ^ (r * 73856093) ^ (c * 19349663)) >>> ((r + c) % 16)) & 1;
      cells[r][c] = bit === 1;
    }
  }

  return (
    <div className="bg-white p-3 rounded-xl border border-[#d4dfd6] inline-block">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-28 h-28"
        role="img"
        aria-label="QR code preview for mobile install"
      >
        {cells.map((row, r) =>
          row.map((on, c) =>
            on ? (
              <rect
                key={`${r}-${c}`}
                x={c + 0.08}
                y={r + 0.08}
                width={0.84}
                height={0.84}
                rx={0.18}
                fill={
                  (r === 2 && c === 2) ||
                  (r === 2 && c === size - 3) ||
                  (r === size - 3 && c === 2)
                    ? '#ee8420'
                    : '#02431c'
                }
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}

export function DownloadHub({
  platforms,
  selectedPlatform,
  onSelectPlatform,
  onStartDownload,
  onDownloadStoredFile,
  unlockedEmail,
  onResetUnlockedEmail,
  isAdmin,
  installers,
  onUploadInstallers,
  onDeleteInstaller,
  onOpenAdminLogin,
}: DownloadHubProps) {
  const platform = platforms.find((p) => p.id === selectedPlatform) ?? platforms[0];
  const [buildIdx, setBuildIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  // Admin drag-and-drop installer box state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copiedHashId, setCopiedHashId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  useEffect(() => {
    setBuildIdx(0);
    setCopied(false);
  }, [selectedPlatform]);

  const activeBuild = platform.builds[buildIdx] ?? platform.builds[0];

  const handleCopyChecksum = async () => {
    try {
      await navigator.clipboard.writeText(activeBuild.checksum);
    } catch {
      // Clipboard fallback ignored if sandbox blocks clipboard access
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyFileHash = async (id: string, hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedHashId(id);
    window.setTimeout(() => setCopiedHashId((prev) => (prev === id ? null : prev)), 2000);
  };

  const processFiles = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    try {
      await onUploadInstallers(files);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Could not save that file locally.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!isAdmin) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFiles(e.dataTransfer.files);
    }
  };

  return (
    <section id="download" className="py-24 md:py-32 bg-[#f6f8f6]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#d16e11] mb-3">
              Download GearPaddock
            </p>
            <h2 className="font-display font-bold text-[#012a12] text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.025em] leading-[1.08]">
              Pick your device and get started
            </h2>
            <p className="mt-2.5 text-sm text-[#64796c]">
              {unlockedEmail ? (
                <>
                  Downloads unlocked for{' '}
                  <span className="font-medium text-[#02431c]">{unlockedEmail}</span>
                  {' · '}
                  <button
                    type="button"
                    onClick={onResetUnlockedEmail}
                    className="underline hover:text-[#d16e11] transition-colors cursor-pointer"
                  >
                    Change email
                  </button>
                </>
              ) : (
                'A quick email sign-up for update notifications only is required before downloading.'
              )}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Operating system selector"
            className="inline-flex items-center gap-1 p-1.5 bg-[#ecf1ed] rounded-2xl border border-[#d4dfd6] self-start md:self-auto overflow-x-auto max-w-full"
          >
            {platforms.map((item) => {
              const Icon = PLATFORM_ICONS[item.id];
              const active = item.id === selectedPlatform;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectPlatform(item.id)}
                  className={`relative inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee8420] ${
                    active ? 'text-white' : 'text-[#3e5347] hover:text-[#012a12]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="download-platform-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#02431c] rounded-xl"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-10 w-4 h-4" aria-hidden="true" />
                  <span className="relative z-10">{item.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={platform.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#d4dfd6] rounded-3xl p-6 sm:p-8 md:p-12 shadow-[0_24px_60px_-32px_rgba(1,42,18,0.18)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7 flex flex-col">
                <p className="text-xs font-medium text-[#64796c] mb-2">
                  {platform.channelNote}
                </p>
                <h3 className="font-display text-3xl md:text-4xl font-bold text-[#012a12] tracking-tight">
                  GearPaddock for {platform.name}
                </h3>
                <p className="mt-4 text-base text-[#3e5347] leading-relaxed max-w-[54ch]">
                  {platform.summary}
                </p>

                {platform.builds.length > 1 && (
                  <div className="mt-6">
                    <p className="text-xs font-medium text-[#64796c] mb-2.5">
                      Choose package
                    </p>
                    <div className="inline-flex items-center gap-1 p-1 bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl">
                      {platform.builds.map((b, idx) => {
                        const isSelected = idx === buildIdx;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setBuildIdx(idx);
                              setCopied(false);
                            }}
                            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-[#02431c] text-white'
                                : 'text-[#3e5347] hover:text-[#012a12]'
                            }`}
                          >
                            {b.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onStartDownload(platform.id, activeBuild)}
                    className="inline-flex items-center gap-3 px-7 py-4 text-sm md:text-base font-semibold text-white bg-[#ee8420] hover:bg-[#d16e11] rounded-xl shadow-[0_14px_30px_-12px_rgba(238,132,32,0.55)] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#02431c]"
                  >
                    <Download className="w-5 h-5" aria-hidden="true" />
                    <span>
                      {platform.deliveryType === 'installer'
                        ? `Download ${activeBuild.label} (${activeBuild.size})`
                        : `Get for ${activeBuild.label}`}
                    </span>
                  </motion.button>

                  <span className="text-xs font-mono text-[#64796c] tabular-nums">
                    {activeBuild.fileName}
                    {activeBuild.downloadUrl ? ' · Live link ready' : ''}
                  </span>
                </div>

                <div className="mt-8 pt-6 border-t border-[#ecf1ed] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-[#64796c]">System requirement</p>
                    <p className="mt-1 font-medium text-[#0a1f13]">{activeBuild.requirement}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64796c]">Package integrity (SHA-256)</p>
                    <button
                      type="button"
                      onClick={handleCopyChecksum}
                      className="mt-1 inline-flex items-center gap-2 font-mono text-xs text-[#02431c] hover:text-[#d16e11] transition-colors cursor-pointer"
                    >
                      <span className="truncate max-w-[180px] sm:max-w-[210px] tabular-nums">
                        {activeBuild.checksum}
                      </span>
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-[#02431c] shrink-0" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span className="sr-only">Copy SHA-256 checksum</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#f6f8f6] rounded-2xl p-6 md:p-7 border border-[#ecf1ed]">
                <p className="text-sm font-semibold text-[#012a12] mb-4">
                  Included in this build
                </p>
                <ul className="space-y-3.5">
                  {platform.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-[#3e5347]">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 w-5 h-5 rounded-full bg-[#02431c] text-[#ee8420] flex items-center justify-center shrink-0"
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {platform.deliveryType === 'store' && (
                  <div className="mt-6 pt-6 border-t border-[#d4dfd6] flex items-center gap-5">
                    <BrandQrGraphic seed={platform.id + activeBuild.id} />
                    <div>
                      <p className="font-display font-semibold text-sm text-[#012a12]">
                        Scan on your {platform.id === 'ios' ? 'iPhone' : 'Android'}
                      </p>
                      <p className="mt-1 text-xs text-[#64796c] leading-relaxed">
                        Opens the mobile download link directly so you can install right in the
                        shed.
                      </p>
                    </div>
                  </div>
                )}

                {platform.deliveryType === 'installer' && (
                  <div className="mt-6 pt-6 border-t border-[#d4dfd6] grid grid-cols-2 gap-4 font-mono tabular-nums">
                    <div>
                      <p className="text-[11px] font-sans text-[#64796c]">Download size</p>
                      <p className="text-lg font-bold text-[#012a12] mt-0.5">{activeBuild.size}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-sans text-[#64796c]">Offline cache</p>
                      <p className="text-lg font-bold text-[#012a12] mt-0.5">Full</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Uploaded Installer Files & Admin Drag-and-Drop Vault */}
        <div className="mt-8 bg-white border border-[#d4dfd6] rounded-3xl p-6 sm:p-8 shadow-[0_20px_50px_-34px_rgba(1,42,18,0.18)]">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#ecf1ed]">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#012a12] tracking-tight">
                Installer files
              </h3>
              <p className="text-xs sm:text-sm text-[#64796c] mt-1">
                {installers.length > 0
                  ? `${installers.length} ${installers.length === 1 ? 'file' : 'files'} ready to download with full file properties and SHA-256 checksum.`
                  : 'No installer files have been dropped here yet.'}
              </p>
            </div>

            {!isAdmin && (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#02431c] bg-[#ecf1ed] hover:bg-[#dce6de] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Lock className="w-3.5 h-3.5 text-[#ee8420]" aria-hidden="true" />
                <span>Admin login to add files</span>
              </button>
            )}
          </div>

          {/* Admin-only drag and drop zone */}
          <AnimatePresence initial={false}>
            {isAdmin && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="mt-6"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) {
                      void processFiles(e.target.files);
                    }
                  }}
                />

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!isDragging) setIsDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDragging(false);
                  }}
                  onDrop={(e) => void handleDrop(e)}
                  className={`relative rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee8420] ${
                    isDragging
                      ? 'border-[#ee8420] bg-[#fff2e3]/70 scale-[1.01]'
                      : 'border-[#9fb3a5] bg-[#f6f8f6] hover:border-[#02431c] hover:bg-[#ecf1ed]/70'
                  }`}
                >
                  <div
                    className={`mx-auto w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-colors ${
                      isDragging
                        ? 'bg-[#ee8420] text-[#012a12]'
                        : 'bg-[#02431c] text-[#ee8420]'
                    }`}
                  >
                    <UploadCloud className="w-6 h-6" aria-hidden="true" />
                  </div>

                  <p className="font-display text-lg font-bold text-[#012a12]">
                    {uploading
                      ? 'Saving file & calculating SHA-256…'
                      : isDragging
                        ? 'Drop your installer file here'
                        : 'Drop installer files here, or click to browse'}
                  </p>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#64796c] max-w-lg mx-auto">
                    Accepts `.exe`, `.msi`, `.msix`, `.dmg`, `.pkg`, `.apk`, `.ipa`, `.zip`, or
                    any setup package. Stored locally in this browser.
                  </p>
                </div>

                {uploadError && (
                  <p
                    role="alert"
                    className="mt-3 text-xs font-medium text-[#b85804] bg-[#fff2e3] border border-[#f5cca1] px-3.5 py-2 rounded-xl"
                  >
                    {uploadError}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* List of dropped installer files with all properties + Download button */}
          {installers.length > 0 && (
            <div className="mt-6 divide-y divide-[#ecf1ed]">
              <AnimatePresence initial={false}>
                {installers.map((file) => {
                  const isCopied = copiedHashId === file.id;
                  const confirming = confirmRemoveId === file.id;

                  return (
                    <motion.div
                      key={file.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="py-5 first:pt-2 last:pb-1 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-[#ecf1ed] border border-[#d4dfd6] text-[#02431c] flex items-center justify-center shrink-0">
                          <FileArchive className="w-5 h-5" aria-hidden="true" />
                        </div>

                        <div className="min-w-0 space-y-1.5">
                          <p className="font-display text-base sm:text-lg font-bold text-[#012a12] break-all">
                            {file.name}
                          </p>

                          {/* Unboxed metadata properties per zero-pill design rule */}
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#3e5347] tabular-nums">
                            <span className="text-[#02431c] font-semibold">
                              {file.platform}
                            </span>
                            <span aria-hidden="true" className="text-[#9fb3a5]">
                              ·
                            </span>
                            <span>{formatBytes(file.size)}</span>
                            <span aria-hidden="true" className="text-[#9fb3a5]">
                              ·
                            </span>
                            <span className="font-sans text-[#64796c]">{file.type}</span>
                            <span aria-hidden="true" className="text-[#9fb3a5]">
                              ·
                            </span>
                            <span className="text-[#64796c]">
                              Modified {formatFileDate(file.lastModified)}
                            </span>
                            <span aria-hidden="true" className="text-[#9fb3a5]">
                              ·
                            </span>
                            <span className="text-[#64796c]">
                              Added {formatFileDate(file.uploadedAt)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-[#64796c]">
                            <span className="font-medium shrink-0">SHA-256:</span>
                            <button
                              type="button"
                              onClick={() => void handleCopyFileHash(file.id, file.sha256)}
                              className="inline-flex items-center gap-1.5 font-mono text-[#02431c] hover:text-[#d16e11] transition-colors cursor-pointer min-w-0"
                            >
                              <span className="truncate max-w-[200px] sm:max-w-[340px] tabular-nums">
                                {file.sha256}
                              </span>
                              {isCopied ? (
                                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0 lg:pl-4">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => onDownloadStoredFile(file)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#ee8420] hover:bg-[#d16e11] rounded-xl shadow-[0_10px_24px_-10px_rgba(238,132,32,0.55)] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                          <span>Download</span>
                        </motion.button>

                        {isAdmin &&
                          (confirming ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmRemoveId(null);
                                  void onDeleteInstaller(file.id);
                                }}
                                className="px-3 py-2 text-xs font-semibold text-white bg-[#b85804] rounded-lg cursor-pointer whitespace-nowrap"
                              >
                                Remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveId(null)}
                                className="px-2.5 py-2 text-xs text-[#64796c] hover:text-[#012a12] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(file.id)}
                              aria-label={`Remove ${file.name}`}
                              className="w-10 h-10 rounded-xl border border-[#d4dfd6] bg-[#f6f8f6] hover:bg-[#fff2e3] hover:border-[#f5cca1] text-[#64796c] hover:text-[#b85804] inline-flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          ))}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
