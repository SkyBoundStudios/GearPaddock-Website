import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import {
  sanitizeDownloadUrl,
  type BuildOverridesMap,
  type PlatformSpec,
} from './platformData';

interface InstallerLinksEditorProps {
  platforms: PlatformSpec[];
  overrides: BuildOverridesMap;
  onSaveOverrides: (next: BuildOverridesMap) => void;
  onSavedToast: (msg: string) => void;
}

export function InstallerLinksEditor({
  platforms,
  overrides,
  onSaveOverrides,
  onSavedToast,
}: InstallerLinksEditorProps) {
  const [draft, setDraft] = useState<BuildOverridesMap>(() => {
    const initial: BuildOverridesMap = {};
    for (const p of platforms) {
      for (const b of p.builds) {
        initial[b.id] = {
          downloadUrl: overrides[b.id]?.downloadUrl ?? b.downloadUrl ?? '',
          fileName: overrides[b.id]?.fileName ?? b.fileName,
          size: overrides[b.id]?.size ?? b.size,
          checksum: overrides[b.id]?.checksum ?? b.checksum,
        };
      }
    }
    return initial;
  });

  const [urlError, setUrlError] = useState<string | null>(null);

  const updateField = (
    buildId: string,
    field: 'downloadUrl' | 'fileName' | 'size' | 'checksum',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      [buildId]: {
        ...prev[buildId],
        [field]: value,
      },
    }));
    if (urlError) setUrlError(null);
  };

  const handleSave = () => {
    const cleaned: BuildOverridesMap = {};
    for (const p of platforms) {
      for (const b of p.builds) {
        const entry = draft[b.id];
        if (!entry) continue;
        const rawUrl = (entry.downloadUrl ?? '').trim();
        if (rawUrl && !sanitizeDownloadUrl(rawUrl)) {
          setUrlError(
            `Invalid link for ${p.name} (${b.label}). Use https://..., http://..., or /downloads/...`
          );
          return;
        }
        cleaned[b.id] = {
          downloadUrl: rawUrl,
          fileName: (entry.fileName ?? b.fileName).trim(),
          size: (entry.size ?? b.size).trim(),
          checksum: (entry.checksum ?? b.checksum).trim(),
        };
      }
    }

    setUrlError(null);
    onSaveOverrides(cleaned);
    onSavedToast('Installer links saved locally');
  };

  return (
    <section
      aria-label="Installer and download links"
      className="mb-12 bg-white border border-[#d4dfd6] rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#ecf1ed]">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#d16e11] mb-1.5">
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Admin · Installer links</span>
          </p>
          <h2 className="font-display text-2xl font-bold text-[#012a12] tracking-tight">
            Connect your Setup Wizard files
          </h2>
          <p className="mt-1.5 text-sm text-[#3e5347] max-w-[62ch]">
            Paste hosted links from GitHub Releases, Google Drive, Dropbox, Cloudflare R2, or
            your web server (or <span className="font-mono text-xs">/downloads/filename.exe</span>
            ). Leave blank to keep a platform unlinked.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#02431c] hover:bg-[#0a5a2a] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Check className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
          <span>Save Links</span>
        </button>
      </div>

      {urlError && (
        <p
          role="alert"
          className="mt-4 text-xs font-medium text-[#b85804] bg-[#fff2e3] border border-[#f5cca1] px-3.5 py-2.5 rounded-xl"
        >
          {urlError}
        </p>
      )}

      <div className="mt-6 space-y-6">
        {platforms.map((platform) => (
          <div key={platform.id} className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#012a12]">
              {platform.name}
            </h3>

            <div className="space-y-3">
              {platform.builds.map((build) => {
                const entry = draft[build.id] ?? {};
                return (
                  <div
                    key={build.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-2xl bg-[#f6f8f6] border border-[#ecf1ed]"
                  >
                    <div className="md:col-span-2 flex flex-col justify-center">
                      <span className="text-sm font-semibold text-[#0a1f13]">
                        {build.label}
                      </span>
                      <span className="text-[11px] font-mono text-[#64796c]">
                        {entry.downloadUrl?.trim() ? 'Linked' : 'Not linked'}
                      </span>
                    </div>

                    <div className="md:col-span-5">
                      <label className="block text-[11px] font-medium text-[#64796c] mb-1">
                        Download URL
                      </label>
                      <input
                        type="text"
                        value={entry.downloadUrl ?? ''}
                        onChange={(e) =>
                          updateField(build.id, 'downloadUrl', e.target.value)
                        }
                        placeholder="https://github.com/.../GearPaddock-Setup.exe"
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#d4dfd6] rounded-lg text-[#0a1f13] placeholder:text-[#9fb3a5] focus:outline-none focus:border-[#02431c]"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-medium text-[#64796c] mb-1">
                        File name
                      </label>
                      <input
                        type="text"
                        value={entry.fileName ?? build.fileName}
                        onChange={(e) =>
                          updateField(build.id, 'fileName', e.target.value)
                        }
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#d4dfd6] rounded-lg text-[#0a1f13] focus:outline-none focus:border-[#02431c]"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-medium text-[#64796c] mb-1">
                        File size
                      </label>
                      <input
                        type="text"
                        value={entry.size ?? build.size}
                        onChange={(e) => updateField(build.id, 'size', e.target.value)}
                        placeholder="78 MB"
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#d4dfd6] rounded-lg text-[#0a1f13] focus:outline-none focus:border-[#02431c]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
