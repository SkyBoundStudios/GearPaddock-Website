import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Check,
  Download,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  formatReleaseDate,
  getDaysUntil,
  type ChangeCategory,
  type ChangeItem,
  type NextUpdateInfo,
  type PatchNoteEntry,
  type UpdatesState,
} from '../data/updatesStore';
import { InstallerLinksEditor } from './InstallerLinksEditor';
import type { BuildOverridesMap, PlatformSpec } from './platformData';
import {
  exportSubscribersCsv,
  type UpdateSubscriber,
} from '../data/subscriberStore';

interface UpdatesPageProps {
  state: UpdatesState;
  platforms: PlatformSpec[];
  buildOverrides: BuildOverridesMap;
  subscribers: UpdateSubscriber[];
  adminEmail: string | null;
  onOpenAdminLogin: () => void;
  onSignOutAdmin: () => void;
  onSaveNextUpdate: (next: NextUpdateInfo) => void;
  onSavePatchNote: (entry: PatchNoteEntry) => void;
  onDeletePatchNote: (id: string) => void;
  onSaveBuildOverrides: (next: BuildOverridesMap) => void;
  onResetDefaults: () => void;
  onBackHome: () => void;
}

type FilterMode = 'all' | 'upcoming' | 'released' | 'fixes';

const CATEGORIES: ChangeCategory[] = ['Fixed', 'Added', 'Improved'];

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function emptyDraft(): PatchNoteEntry {
  return {
    id: makeId('rel'),
    version: '',
    title: '',
    releaseDate: new Date().toISOString().slice(0, 10),
    status: 'released',
    summary: '',
    changes: [{ id: makeId('chg'), category: 'Fixed', text: '' }],
  };
}

export function UpdatesPage({
  state,
  platforms,
  buildOverrides,
  subscribers,
  adminEmail,
  onOpenAdminLogin,
  onSignOutAdmin,
  onSaveNextUpdate,
  onSavePatchNote,
  onDeletePatchNote,
  onSaveBuildOverrides,
  onResetDefaults,
  onBackHome,
}: UpdatesPageProps) {
  const isAdmin = Boolean(adminEmail);

  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Next update editor state
  const [editingNext, setEditingNext] = useState(false);
  const [nextDraft, setNextDraft] = useState<NextUpdateInfo>(state.nextUpdate);

  // Patch note create/edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creatingNew, setCreatingNew] = useState(false);
  const [noteDraft, setNoteDraft] = useState<PatchNoteEntry>(emptyDraft);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...state.patchNotes]
      .sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''))
      .filter((note) => {
        if (filter === 'upcoming' && note.status !== 'upcoming') return false;
        if (filter === 'released' && note.status !== 'released') return false;
        if (filter === 'fixes' && !note.changes.some((c) => c.category === 'Fixed')) {
          return false;
        }
        if (!q) return true;
        return (
          note.version.toLowerCase().includes(q) ||
          note.title.toLowerCase().includes(q) ||
          note.summary.toLowerCase().includes(q) ||
          note.changes.some((c) => c.text.toLowerCase().includes(q))
        );
      });
  }, [state.patchNotes, filter, searchQuery]);

  const startEditNext = () => {
    setNextDraft({
      ...state.nextUpdate,
      fixes: [...state.nextUpdate.fixes],
    });
    setEditingNext(true);
  };

  const saveNext = () => {
    const cleanedFixes = nextDraft.fixes.map((f) => f.trim()).filter(Boolean);
    onSaveNextUpdate({
      version: nextDraft.version.trim() || 'vNext',
      title: nextDraft.title.trim() || 'Upcoming GearPaddock update',
      releaseDate: nextDraft.releaseDate || new Date().toISOString().slice(0, 10),
      summary: nextDraft.summary.trim(),
      fixes: cleanedFixes,
    });
    setEditingNext(false);
    showToast('Next update saved locally');
  };

  const startCreateNote = () => {
    setEditingId(null);
    setNoteDraft(emptyDraft());
    setCreatingNew(true);
  };

  const startEditNote = (note: PatchNoteEntry) => {
    setCreatingNew(false);
    setConfirmDeleteId(null);
    setNoteDraft({
      ...note,
      changes: note.changes.length
        ? note.changes.map((c) => ({ ...c }))
        : [{ id: makeId('chg'), category: 'Fixed', text: '' }],
    });
    setEditingId(note.id);
  };

  const saveNote = () => {
    const cleanedChanges: ChangeItem[] = noteDraft.changes
      .map((c) => ({ ...c, text: c.text.trim() }))
      .filter((c) => c.text.length > 0);

    onSavePatchNote({
      ...noteDraft,
      version: noteDraft.version.trim() || 'v1.x',
      title: noteDraft.title.trim() || 'Untitled update',
      releaseDate: noteDraft.releaseDate || new Date().toISOString().slice(0, 10),
      summary: noteDraft.summary.trim(),
      changes: cleanedChanges,
    });

    setEditingId(null);
    setCreatingNew(false);
    showToast('Patch note saved locally');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gearpaddock-patch-notes.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Exported patch notes JSON');
  };

  const daysUntil = getDaysUntil(state.nextUpdate.releaseDate);
  const countdownText =
    daysUntil === null
      ? 'Date scheduled'
      : daysUntil > 1
        ? `In ${daysUntil} days`
        : daysUntil === 1
          ? 'Tomorrow'
          : daysUntil === 0
            ? 'Releases today'
            : 'Target date passed';

  return (
    <div className="pt-28 pb-24 md:pt-36 bg-[#f6f8f6] min-h-screen">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Top breadcrumb & admin toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#3e5347] hover:text-[#02431c] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </button>

          <div className="flex items-center gap-3">
            {isAdmin ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-[#02431c] hidden sm:inline">
                  Admin: {adminEmail}
                </span>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#02431c] bg-white border border-[#d4dfd6] hover:bg-[#ecf1ed] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingNext(false);
                    setEditingId(null);
                    setCreatingNew(false);
                    onSignOutAdmin();
                    showToast('Signed out of admin mode');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#02431c] hover:bg-[#0a5a2a] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#ee8420]" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#02431c] bg-white border border-[#d4dfd6] hover:border-[#02431c] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5 text-[#ee8420]" aria-hidden="true" />
                <span>Admin Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Page title */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10"
        >
          <p className="text-sm font-medium text-[#d16e11] mb-2">
            Updates &amp; changelog
          </p>
          <h1 className="font-display font-bold text-[#012a12] text-[clamp(2.25rem,4.2vw,3.4rem)] tracking-[-0.03em] leading-[1.06]">
            Patch notes &amp; release schedule
          </h1>
          <p className="mt-3 text-base text-[#3e5347] max-w-[60ch] leading-relaxed">
            Track upcoming release dates, active bug fixes, and every improvement shipped to
            GearPaddock.
            {isAdmin && ' Changes save locally in this browser and update the homepage right away.'}
          </p>
        </motion.div>

        {/* Next Update Highlight / Inline Admin Editor */}
        <section
          aria-label="Next update schedule"
          className="mb-12 rounded-3xl bg-[#02431c] text-white border border-[#0a5a2a] p-6 sm:p-8"
        >
          {!editingNext ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#ee8420] tabular-nums mb-2">
                    <span>Next release</span>
                    <span aria-hidden="true">·</span>
                    <span>{state.nextUpdate.version}</span>
                    <span aria-hidden="true">·</span>
                    <span>{countdownText}</span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    {state.nextUpdate.title}
                  </h2>
                  <p className="mt-2 inline-flex items-center gap-2 text-sm font-mono text-white/90 tabular-nums">
                    <Calendar className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
                    <span>{formatReleaseDate(state.nextUpdate.releaseDate)}</span>
                  </p>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={startEditNext}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#012a12] bg-[#ee8420] hover:bg-[#f5973b] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit Next Update</span>
                  </button>
                )}
              </div>

              {state.nextUpdate.summary && (
                <p className="text-sm text-white/80 max-w-[65ch] leading-relaxed">
                  {state.nextUpdate.summary}
                </p>
              )}

              <div className="pt-5 border-t border-white/12">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-white mb-3">
                  <Wrench className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
                  <span>What is being fixed</span>
                </p>
                <ul className="space-y-2.5">
                  {state.nextUpdate.fixes.map((fix, idx) => (
                    <li
                      key={`${idx}-${fix}`}
                      className="flex items-start gap-3 text-sm text-white/90 leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 font-mono text-xs font-semibold text-[#ee8420] tabular-nums shrink-0"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{fix}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold">Edit next update</h2>
                <button
                  type="button"
                  onClick={() => setEditingNext(false)}
                  aria-label="Cancel editing next update"
                  className="w-8 h-8 rounded-lg hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/80 mb-1.5">
                    Version
                  </label>
                  <input
                    type="text"
                    value={nextDraft.version}
                    onChange={(e) => setNextDraft({ ...nextDraft, version: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#012a12] border border-white/20 rounded-xl text-white focus:outline-none focus:border-[#ee8420]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-white/80 mb-1.5">
                    Release date
                  </label>
                  <input
                    type="date"
                    value={nextDraft.releaseDate}
                    onChange={(e) =>
                      setNextDraft({ ...nextDraft, releaseDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#012a12] border border-white/20 rounded-xl text-white focus:outline-none focus:border-[#ee8420]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/80 mb-1.5">
                  Update title
                </label>
                <input
                  type="text"
                  value={nextDraft.title}
                  onChange={(e) => setNextDraft({ ...nextDraft, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#012a12] border border-white/20 rounded-xl text-white focus:outline-none focus:border-[#ee8420]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-white/80 mb-1.5">
                  Short summary
                </label>
                <textarea
                  rows={2}
                  value={nextDraft.summary}
                  onChange={(e) => setNextDraft({ ...nextDraft, summary: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#012a12] border border-white/20 rounded-xl text-white focus:outline-none focus:border-[#ee8420]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-white/80">
                    Fixes included in this update
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setNextDraft({ ...nextDraft, fixes: [...nextDraft.fixes, ''] })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#ee8420] hover:text-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add fix</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {nextDraft.fixes.map((fix, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={fix}
                        onChange={(e) => {
                          const updated = [...nextDraft.fixes];
                          updated[idx] = e.target.value;
                          setNextDraft({ ...nextDraft, fixes: updated });
                        }}
                        placeholder="Describe what is being fixed..."
                        className="flex-1 px-3.5 py-2 text-sm bg-[#012a12] border border-white/20 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-[#ee8420]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = nextDraft.fixes.filter((_, i) => i !== idx);
                          setNextDraft({ ...nextDraft, fixes: updated });
                        }}
                        aria-label="Remove fix"
                        className="w-9 h-9 rounded-lg hover:bg-white/10 text-white/75 hover:text-white inline-flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={saveNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#012a12] bg-[#ee8420] hover:bg-[#f5973b] rounded-xl cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Next Update</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingNext(false)}
                  className="px-4 py-2.5 text-sm font-medium text-white/80 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>

        {isAdmin && (
          <>
            <InstallerLinksEditor
              platforms={platforms}
              overrides={buildOverrides}
              onSaveOverrides={onSaveBuildOverrides}
              onSavedToast={showToast}
            />

            <section
              aria-label="Update email subscribers"
              className="mb-12 bg-white border border-[#d4dfd6] rounded-3xl p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#ecf1ed]">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#012a12]">
                    Update email sign-ups
                  </h2>
                  <p className="text-xs text-[#64796c] mt-0.5 tabular-nums">
                    {subscribers.length}{' '}
                    {subscribers.length === 1 ? 'email' : 'emails'} saved locally in this
                    browser for release notices only.
                  </p>
                </div>

                {subscribers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      exportSubscribersCsv(subscribers);
                      showToast('Exported subscriber CSV');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#02431c] bg-[#ecf1ed] hover:bg-[#dce6de] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                )}
              </div>

              {subscribers.length === 0 ? (
                <p className="mt-4 text-sm text-[#64796c]">
                  No sign-ups yet. Emails entered at the download gate appear here.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#ecf1ed] max-h-60 overflow-y-auto">
                  {subscribers.map((sub) => (
                    <li
                      key={sub.email}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <span className="font-mono text-xs sm:text-sm text-[#012a12]">
                        {sub.email}
                      </span>
                      <span className="font-mono text-xs text-[#64796c] tabular-nums">
                        {new Date(sub.subscribedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                        {' · '}
                        {sub.source === 'download_gate' ? 'Download gate' : 'Release form'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        {/* Admin quick toolbar + filter/search bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div
            role="tablist"
            aria-label="Filter patch notes"
            className="inline-flex items-center gap-1 p-1 bg-[#ecf1ed] border border-[#d4dfd6] rounded-xl self-start"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'released', label: 'Released' },
                { id: 'fixes', label: 'Fixes' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-white' : 'text-[#3e5347] hover:text-[#012a12]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="updates-filter-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#02431c] rounded-lg"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search
                className="w-4 h-4 text-[#64796c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patch notes..."
                aria-label="Search patch notes"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#d4dfd6] rounded-xl text-[#0a1f13] placeholder:text-[#64796c] focus:outline-none focus:border-[#02431c]"
              />
            </div>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={startCreateNote}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#ee8420] hover:bg-[#d16e11] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>New Patch Note</span>
                </button>

                {confirmReset ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefaults();
                        setConfirmReset(false);
                        setEditingId(null);
                        setEditingNext(false);
                        setCreatingNew(false);
                        showToast('Restored default patch notes');
                      }}
                      className="px-3 py-2 text-xs font-semibold text-white bg-[#b85804] rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-2 text-xs font-medium text-[#3e5347] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#3e5347] hover:text-[#012a12] bg-white border border-[#d4dfd6] rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* New Patch Note Editor Card */}
        <AnimatePresence>
          {isAdmin && creatingNew && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 bg-white border-2 border-[#ee8420] rounded-2xl p-6"
            >
              <PatchNoteEditor
                draft={noteDraft}
                heading="Add patch note"
                onChange={setNoteDraft}
                onSave={saveNote}
                onCancel={() => setCreatingNew(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Patch Notes List */}
        <div className="space-y-5">
          {filteredNotes.length === 0 ? (
            <div className="bg-white border border-[#d4dfd6] rounded-2xl p-10 text-center">
              <p className="font-display text-lg font-semibold text-[#012a12]">
                No matching patch notes
              </p>
              <p className="mt-1 text-sm text-[#64796c]">
                Try clearing your search or switching filters.
              </p>
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isEditingThis = isAdmin && editingId === note.id;

              return (
                <motion.article
                  key={note.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-white border border-[#d4dfd6] rounded-2xl p-6 sm:p-7"
                >
                  {isEditingThis ? (
                    <PatchNoteEditor
                      draft={noteDraft}
                      heading={`Edit ${note.version}`}
                      onChange={setNoteDraft}
                      onSave={saveNote}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono tabular-nums mb-1.5">
                            <span className="font-semibold text-[#02431c]">
                              {note.version}
                            </span>
                            <span aria-hidden="true" className="text-[#9fb3a5]">
                              ·
                            </span>
                            <span className="text-[#64796c]">
                              {formatReleaseDate(note.releaseDate)}
                            </span>
                            <span aria-hidden="true" className="text-[#9fb3a5]">
                              ·
                            </span>
                            <span
                              className={
                                note.status === 'upcoming'
                                  ? 'text-[#d16e11] font-medium'
                                  : 'text-[#3e5347]'
                              }
                            >
                              {note.status === 'upcoming' ? 'Upcoming' : 'Released'}
                            </span>
                          </div>

                          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#012a12] tracking-tight">
                            {note.title}
                          </h3>
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditNote(note)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#02431c] bg-[#ecf1ed] hover:bg-[#dce6de] rounded-lg transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>

                            {confirmDeleteId === note.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeletePatchNote(note.id);
                                    setConfirmDeleteId(null);
                                    showToast(`Deleted ${note.version}`);
                                  }}
                                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#b85804] rounded-lg cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 text-xs text-[#64796c] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(note.id)}
                                aria-label={`Delete ${note.version}`}
                                className="inline-flex items-center justify-center w-8 h-8 text-[#64796c] hover:text-[#b85804] hover:bg-[#fff2e3] rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {note.summary && (
                        <p className="mt-2.5 text-sm text-[#3e5347] leading-relaxed max-w-[68ch]">
                          {note.summary}
                        </p>
                      )}

                      {note.changes.length > 0 && (
                        <ul className="mt-5 pt-4 border-t border-[#ecf1ed] space-y-2.5">
                          {note.changes.map((chg) => (
                            <li
                              key={chg.id}
                              className="flex items-start gap-3 text-sm text-[#0a1f13] leading-relaxed"
                            >
                              <span
                                className={`font-mono text-xs font-semibold w-[70px] shrink-0 pt-0.5 ${
                                  chg.category === 'Fixed'
                                    ? 'text-[#d16e11]'
                                    : chg.category === 'Added'
                                      ? 'text-[#02431c]'
                                      : 'text-[#3e5347]'
                                }`}
                              >
                                {chg.category}
                              </span>
                              <span className="text-[#3e5347]">{chg.text}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </motion.article>
              );
            })
          )}
        </div>
      </div>

      {/* Transient toast confirmation */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#012a12] text-white text-sm font-medium shadow-xl border border-[#0a5a2a]"
          >
            <Check className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface PatchNoteEditorProps {
  draft: PatchNoteEntry;
  heading: string;
  onChange: (next: PatchNoteEntry) => void;
  onSave: () => void;
  onCancel: () => void;
}

function PatchNoteEditor({
  draft,
  heading,
  onChange,
  onSave,
  onCancel,
}: PatchNoteEditorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h4 className="font-display text-lg font-bold text-[#012a12]">{heading}</h4>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel edit"
          className="w-8 h-8 rounded-lg text-[#64796c] hover:bg-[#ecf1ed] inline-flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div>
          <label className="block text-xs font-semibold text-[#0a1f13] mb-1">
            Version
          </label>
          <input
            type="text"
            value={draft.version}
            onChange={(e) => onChange({ ...draft, version: e.target.value })}
            placeholder="v1.4.1"
            className="w-full px-3.5 py-2 text-sm font-mono bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl focus:outline-none focus:bg-white focus:border-[#02431c]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0a1f13] mb-1">
            Release date
          </label>
          <input
            type="date"
            value={draft.releaseDate}
            onChange={(e) => onChange({ ...draft, releaseDate: e.target.value })}
            className="w-full px-3.5 py-2 text-sm font-mono bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl focus:outline-none focus:bg-white focus:border-[#02431c]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#0a1f13] mb-1">
            Status
          </label>
          <select
            value={draft.status}
            onChange={(e) =>
              onChange({
                ...draft,
                status: e.target.value === 'upcoming' ? 'upcoming' : 'released',
              })
            }
            className="w-full px-3.5 py-2 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl focus:outline-none focus:bg-white focus:border-[#02431c]"
          >
            <option value="released">Released</option>
            <option value="upcoming">Upcoming</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0a1f13] mb-1">
          Title
        </label>
        <input
          type="text"
          value={draft.title}
          onChange={(e) => onChange({ ...draft, title: e.target.value })}
          placeholder="Short release headline"
          className="w-full px-3.5 py-2 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl focus:outline-none focus:bg-white focus:border-[#02431c]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0a1f13] mb-1">
          Summary
        </label>
        <textarea
          rows={2}
          value={draft.summary}
          onChange={(e) => onChange({ ...draft, summary: e.target.value })}
          placeholder="Brief overview of this release..."
          className="w-full px-3.5 py-2 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl focus:outline-none focus:bg-white focus:border-[#02431c]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-[#0a1f13]">Changes</label>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...draft,
                changes: [...draft.changes, { id: makeId('chg'), category: 'Fixed', text: '' }],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#02431c] hover:text-[#d16e11] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add line</span>
          </button>
        </div>

        <div className="space-y-2">
          {draft.changes.map((chg, idx) => (
            <div key={chg.id} className="flex flex-col sm:flex-row gap-2">
              <select
                value={chg.category}
                onChange={(e) => {
                  const nextChanges = [...draft.changes];
                  nextChanges[idx] = {
                    ...chg,
                    category: e.target.value as ChangeCategory,
                  };
                  onChange({ ...draft, changes: nextChanges });
                }}
                className="sm:w-32 px-3 py-2 text-xs font-semibold bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl focus:outline-none focus:border-[#02431c]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={chg.text}
                onChange={(e) => {
                  const nextChanges = [...draft.changes];
                  nextChanges[idx] = { ...chg, text: e.target.value };
                  onChange({ ...draft, changes: nextChanges });
                }}
                placeholder="Describe fix, feature, or improvement..."
                className="flex-1 px-3.5 py-2 text-sm bg-[#f6f8f6] border border-[#d4dfd6] rounded-xl focus:outline-none focus:bg-white focus:border-[#02431c]"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...draft,
                    changes: draft.changes.filter((c) => c.id !== chg.id),
                  })
                }
                aria-label="Remove change line"
                className="w-9 h-9 rounded-lg text-[#64796c] hover:text-[#b85804] hover:bg-[#fff2e3] inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#02431c] hover:bg-[#0a5a2a] rounded-xl cursor-pointer"
        >
          <Check className="w-4 h-4 text-[#ee8420]" />
          <span>Save Patch Note</span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 text-sm font-medium text-[#3e5347] hover:text-[#012a12] cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
