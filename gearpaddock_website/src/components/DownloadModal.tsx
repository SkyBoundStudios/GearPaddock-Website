import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ExternalLink, FileDown, Link2, X } from 'lucide-react';
import { GearPaddockLogo } from './GearPaddockLogo';
import type { PlatformBuild } from './platformData';

interface DownloadModalProps {
  isOpen: boolean;
  platformName: string;
  build: PlatformBuild | null;
  onClose: () => void;
  onConfigureLink: () => void;
}

export function DownloadModal({
  isOpen,
  platformName,
  build,
  onClose,
  onConfigureLink,
}: DownloadModalProps) {
  const [progress, setProgress] = useState(0);
  const done = progress >= 100;
  const hasLiveUrl = Boolean(build?.downloadUrl);

  useEffect(() => {
    if (!isOpen) {
      setProgress(0);
      return;
    }

    setProgress(hasLiveUrl ? 100 : 12);
    if (hasLiveUrl) return;

    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(id);
          return 100;
        }
        return Math.min(100, prev + Math.round(18 + Math.random() * 20));
      });
    }, 180);

    return () => window.clearInterval(id);
  }, [isOpen, build?.id, hasLiveUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleSaveChecklist = () => {
    if (!build) return;
    const contents = [
      'GearPaddock — Device Setup Checklist',
      '====================================',
      '',
      `Selected platform: ${platformName} (${build.label})`,
      `Target package:    ${build.fileName}`,
      `Requirements:      ${build.requirement}`,
      `SHA-256 reference: ${build.checksum}`,
      `Live URL:          ${build.downloadUrl || '(Not linked yet)'}`,
      '',
      'How to connect your Setup Wizard installer:',
      '1. Upload your .exe, .dmg, .msi, or .apk to a host like GitHub Releases, Cloudflare R2, S3, or Google Drive.',
      '2. Open GearPaddock website → Updates → Admin Login → Installer & Download Links.',
      '3. Paste the direct download URL and click Save Links.',
    ].join('\n');

    const blob = new Blob([contents], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'GearPaddock-Setup-Checklist.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && build && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="download-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#012a12]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-[0_32px_80px_-24px_rgba(1,42,18,0.5)] border border-[#d4dfd6]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close download dialog"
              className="absolute top-5 right-5 w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#64796c] hover:text-[#012a12] hover:bg-[#ecf1ed] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <GearPaddockLogo variant="mark" className="w-11 h-11 mb-5" />

            <h3
              id="download-modal-title"
              className="font-display text-2xl font-bold text-[#012a12] tracking-tight"
            >
              {hasLiveUrl
                ? 'Ready to download'
                : done
                  ? 'Link your setup wizard'
                  : 'Preparing package'}
            </h3>
            <p className="mt-2 text-sm text-[#3e5347]">
              {platformName} · {build.label} ({build.size})
            </p>

            <div className="mt-6">
              <div className="flex items-center justify-between text-xs font-mono text-[#3e5347] mb-2 tabular-nums">
                <span className="truncate max-w-[240px]">{build.fileName}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#ecf1ed] overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: progress / 100 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className={`h-full origin-left rounded-full ${
                    done ? 'bg-[#02431c]' : 'bg-[#ee8420]'
                  }`}
                />
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#ecf1ed]">
              {hasLiveUrl && build.downloadUrl ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 text-sm text-[#3e5347]">
                    <CheckCircle2 className="w-5 h-5 text-[#02431c] shrink-0 mt-0.5" aria-hidden="true" />
                    <p>
                      Your live installer link is connected. Click below to download{' '}
                      <span className="font-mono text-xs text-[#012a12]">{build.fileName}</span>.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <a
                      href={build.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={build.fileName}
                      onClick={onClose}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#ee8420] hover:bg-[#d16e11] rounded-xl transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      <span>Start Download</span>
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-3 text-sm font-semibold text-[#3e5347] hover:text-[#012a12] bg-[#ecf1ed] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : done ? (
                <div className="space-y-4">
                  <p className="text-sm text-[#3e5347] leading-relaxed">
                    Host your <span className="font-mono text-xs text-[#012a12]">.exe</span>,{' '}
                    <span className="font-mono text-xs text-[#012a12]">.dmg</span>, or{' '}
                    <span className="font-mono text-xs text-[#012a12]">.apk</span> on GitHub
                    Releases, Google Drive, or your web host—then paste the download URL in{' '}
                    <strong className="text-[#012a12]">Updates → Admin Login</strong>.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onConfigureLink();
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#02431c] hover:bg-[#0a5a2a] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Link2 className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
                      <span>Add Installer Link</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveChecklist}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#3e5347] hover:text-[#012a12] bg-[#ecf1ed] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <FileDown className="w-4 h-4" aria-hidden="true" />
                      <span>Checklist</span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#64796c]">
                  Checking platform requirements and preparing installer details…
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
