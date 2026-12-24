import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar, type AppPage } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MotionRibbon } from './components/MotionRibbon';
import { NextUpdateBanner } from './components/NextUpdateBanner';
import { AppSnapshots } from './components/AppSnapshots';
import { FeatureShowcase } from './components/FeatureShowcase';
import { WorkflowParallax } from './components/WorkflowParallax';
import { DownloadHub } from './components/DownloadHub';
import { ReleaseNotes } from './components/ReleaseNotes';
import { UpdatesPage } from './components/UpdatesPage';
import { SupportPage } from './components/SupportPage';
import { AdminAuthModal } from './components/AdminAuthModal';
import { EmailGateModal } from './components/EmailGateModal';
import { DownloadModal } from './components/DownloadModal';
import { GearPaddockLogo } from './components/GearPaddockLogo';
import {
  applyBuildOverrides,
  detectUserPlatform,
  PLATFORMS,
  type BuildOverridesMap,
  type PlatformBuild,
  type PlatformId,
} from './components/platformData';
import {
  DEFAULT_UPDATES_STATE,
  type NextUpdateInfo,
  type PatchNoteEntry,
  type UpdatesState,
} from './data/updatesStore';
import type { UpdateSubscriber } from './data/subscriberStore';
import type {
  SupportPlatform,
  SupportTicket,
  SupportTopic,
} from './data/supportStore';
import {
  apiAdminLogout,
  apiClearSubscriber,
  apiCreateSupportTicket,
  apiDeleteInstaller,
  apiDeletePatchNote,
  apiDeleteSupportTicket,
  apiListSubscribers,
  apiListSupportTickets,
  apiRegisterSubscriber,
  apiResetUpdates,
  apiSaveBuildOverrides,
  apiSaveNextUpdate,
  apiSavePatchNote,
  apiToggleSupportTicket,
  apiUploadInstaller,
  fetchBootstrap,
  triggerServerInstallerDownload,
  type ServerInstallerRecord,
} from './data/apiClient';

type PendingDownloadAction =
  | { kind: 'platform'; platformId: PlatformId; build: PlatformBuild; label: string }
  | { kind: 'stored'; file: ServerInstallerRecord; label: string };

function getPageFromHash(): AppPage {
  if (typeof window === 'undefined') return 'home';
  if (window.location.hash.startsWith('#/updates')) return 'updates';
  if (window.location.hash.startsWith('#/support')) return 'support';
  return 'home';
}

export default function App() {
  const detectedPlatform = useMemo<PlatformId>(() => detectUserPlatform(), []);
  const [currentPage, setCurrentPage] = useState<AppPage>(() => getPageFromHash());
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId>(detectedPlatform);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeDownload, setActiveDownload] = useState<{
    platformName: string;
    build: PlatformBuild | null;
  }>({ platformName: 'macOS', build: null });

  // Server-backed application state (free Express disk storage in ./data/)
  const [updatesState, setUpdatesState] = useState<UpdatesState>(DEFAULT_UPDATES_STATE);
  const [buildOverrides, setBuildOverrides] = useState<BuildOverridesMap>({});
  const [installers, setInstallers] = useState<ServerInstallerRecord[]>([]);
  const [subscribers, setSubscribers] = useState<UpdateSubscriber[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);

  const [adminConfigured, setAdminConfigured] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const [unlockedEmail, setUnlockedEmail] = useState<string | null>(null);
  const [pendingDownload, setPendingDownload] = useState<PendingDownloadAction | null>(null);

  const loadAdminCollections = useCallback(async () => {
    try {
      const [subs, tickets] = await Promise.all([
        apiListSubscribers(),
        apiListSupportTickets(),
      ]);
      setSubscribers(subs);
      setSupportTickets(tickets);
    } catch {
      // Ignore if session expired
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchBootstrap()
      .then((data) => {
        if (!active) return;
        setUpdatesState(data.updates);
        setBuildOverrides(data.buildOverrides);
        setInstallers(data.installers);
        setAdminConfigured(data.admin.configured);
        setAdminEmail(data.admin.email);
        setUnlockedEmail(data.subscriberEmail);
        if (data.admin.email) {
          void loadAdminCollections();
        }
      })
      .catch(() => {
        // Fallback keeps defaults visible until server responds
      });
    return () => {
      active = false;
    };
  }, [loadAdminCollections]);

  const mergedPlatforms = useMemo(
    () => applyBuildOverrides(PLATFORMS, buildOverrides),
    [buildOverrides]
  );

  const detectedSpec =
    mergedPlatforms.find((p) => p.id === detectedPlatform) ?? mergedPlatforms[0];

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(getPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateHome = (sectionId?: string) => {
    if (currentPage !== 'home') {
      window.location.hash = '#/';
      setCurrentPage('home');
      window.setTimeout(() => {
        if (sectionId) {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
      return;
    }

    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateUpdates = () => {
    window.location.hash = '#/updates';
    setCurrentPage('updates');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateSupport = () => {
    window.location.hash = '#/support';
    setCurrentPage('support');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToDownload = () => {
    navigateHome('download');
  };

  const executeDownloadAction = (action: PendingDownloadAction) => {
    if (action.kind === 'platform') {
      const spec =
        mergedPlatforms.find((p) => p.id === action.platformId) ?? mergedPlatforms[0];
      setActiveDownload({ platformName: spec.name, build: action.build });
      setModalOpen(true);
    } else {
      triggerServerInstallerDownload(action.file);
    }
  };

  const requestGatedDownload = (action: PendingDownloadAction) => {
    if (unlockedEmail) {
      executeDownloadAction(action);
      return;
    }
    setPendingDownload(action);
  };

  const handleStartDownload = (platformId: PlatformId, build: PlatformBuild) => {
    const spec = mergedPlatforms.find((p) => p.id === platformId) ?? mergedPlatforms[0];
    requestGatedDownload({
      kind: 'platform',
      platformId,
      build,
      label: `GearPaddock for ${spec.name} (${build.label})`,
    });
  };

  const handleDownloadStoredFile = (file: ServerInstallerRecord) => {
    requestGatedDownload({
      kind: 'stored',
      file,
      label: file.name,
    });
  };

  const handleRegisterSubscriber = async (
    email: string,
    source: UpdateSubscriber['source']
  ) => {
    const res = await apiRegisterSubscriber(email, source);
    setUnlockedEmail(res.email);
    if (adminEmail) {
      const subs = await apiListSubscribers();
      setSubscribers(subs);
    }
  };

  const handleResetUnlockedEmail = () => {
    void apiClearSubscriber();
    setUnlockedEmail(null);
  };

  const handleCreateSupportTicket = async (input: {
    name: string;
    email: string;
    topic: SupportTopic;
    platform: SupportPlatform;
    version: string;
    message: string;
  }) => {
    const ticket = await apiCreateSupportTicket(input);
    if (adminEmail) {
      setSupportTickets((prev) => [ticket, ...prev]);
    }
    return ticket;
  };

  const handleToggleTicketStatus = (id: string) => {
    void apiToggleSupportTicket(id).then((updated) => {
      setSupportTickets((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });
  };

  const handleDeleteTicket = (id: string) => {
    void apiDeleteSupportTicket(id).then(() => {
      setSupportTickets((prev) => prev.filter((t) => t.id !== id));
    });
  };

  const handleSaveBuildOverrides = (next: BuildOverridesMap) => {
    void apiSaveBuildOverrides(next).then((saved) => setBuildOverrides(saved));
  };

  const handleUploadInstallers = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const added: ServerInstallerRecord[] = [];
    for (const file of fileArray) {
      const saved = await apiUploadInstaller(file);
      added.push(saved);
    }
    setInstallers((prev) => [...added, ...prev]);
  };

  const handleDeleteInstaller = async (id: string) => {
    await apiDeleteInstaller(id);
    setInstallers((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePrimaryHeroDownload = () => {
    setSelectedPlatform(detectedSpec.id);
    handleStartDownload(detectedSpec.id, detectedSpec.builds[0]);
  };

  const handleSaveNextUpdate = (nextUpdate: NextUpdateInfo) => {
    void apiSaveNextUpdate(nextUpdate).then((updates) => setUpdatesState(updates));
  };

  const handleSavePatchNote = (entry: PatchNoteEntry) => {
    void apiSavePatchNote(entry).then((updates) => setUpdatesState(updates));
  };

  const handleDeletePatchNote = (id: string) => {
    void apiDeletePatchNote(id).then((updates) => setUpdatesState(updates));
  };

  const handleResetDefaults = () => {
    void apiResetUpdates().then((updates) => setUpdatesState(updates));
  };

  const handleAuthenticatedAdmin = (email: string) => {
    setAdminConfigured(true);
    setAdminEmail(email);
    void loadAdminCollections();
  };

  const handleSignOutAdmin = () => {
    void apiAdminLogout();
    setAdminEmail(null);
    setSubscribers([]);
    setSupportTickets([]);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#f6f8f6] text-[#0a1f13] flex flex-col">
        <Navbar
          currentPage={currentPage}
          onNavigateHome={navigateHome}
          onNavigateUpdates={navigateUpdates}
          onNavigateSupport={navigateSupport}
          onDownloadClick={scrollToDownload}
        />

        <main className="flex-1">
          {currentPage === 'updates' ? (
            <UpdatesPage
              state={updatesState}
              platforms={mergedPlatforms}
              buildOverrides={buildOverrides}
              subscribers={subscribers}
              adminEmail={adminEmail}
              onOpenAdminLogin={() => setAdminModalOpen(true)}
              onSignOutAdmin={handleSignOutAdmin}
              onSaveNextUpdate={handleSaveNextUpdate}
              onSavePatchNote={handleSavePatchNote}
              onDeletePatchNote={handleDeletePatchNote}
              onSaveBuildOverrides={handleSaveBuildOverrides}
              onResetDefaults={handleResetDefaults}
              onBackHome={() => navigateHome()}
            />
          ) : currentPage === 'support' ? (
            <SupportPage
              tickets={supportTickets}
              defaultEmail={unlockedEmail}
              isAdmin={Boolean(adminEmail)}
              onCreateTicket={handleCreateSupportTicket}
              onToggleTicketStatus={handleToggleTicketStatus}
              onDeleteTicket={handleDeleteTicket}
              onOpenAdminLogin={() => setAdminModalOpen(true)}
              onOpenUpdates={navigateUpdates}
              onBackHome={() => navigateHome()}
            />
          ) : (
            <>
              <HeroSection
                detectedPlatform={detectedPlatform}
                detectedLabel={detectedSpec.name}
                onPrimaryDownload={handlePrimaryHeroDownload}
                onSeeAllPlatforms={scrollToDownload}
              />

              <MotionRibbon />

              <NextUpdateBanner
                nextUpdate={updatesState.nextUpdate}
                onOpenUpdates={navigateUpdates}
              />

              <AppSnapshots />

              <FeatureShowcase />

              <WorkflowParallax />

              <DownloadHub
                platforms={mergedPlatforms}
                selectedPlatform={selectedPlatform}
                onSelectPlatform={setSelectedPlatform}
                onStartDownload={handleStartDownload}
                onDownloadStoredFile={handleDownloadStoredFile}
                unlockedEmail={unlockedEmail}
                onResetUnlockedEmail={handleResetUnlockedEmail}
                isAdmin={Boolean(adminEmail)}
                installers={installers}
                onUploadInstallers={handleUploadInstallers}
                onDeleteInstaller={handleDeleteInstaller}
                onOpenAdminLogin={() => setAdminModalOpen(true)}
              />

              <ReleaseNotes
                patchNotes={updatesState.patchNotes}
                unlockedEmail={unlockedEmail}
                onRegisterEmail={(email, source) => {
                  void handleRegisterSubscriber(email, source);
                }}
                onOpenUpdates={navigateUpdates}
              />
            </>
          )}
        </main>

        <footer className="bg-[#02431c] text-white border-t border-[#0a5a2a]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => navigateHome()}
              className="bg-white px-4 py-2.5 rounded-xl inline-flex items-center cursor-pointer"
              aria-label="GearPaddock home"
            >
              <GearPaddockLogo variant="full" className="h-6" blendOnLight={false} />
            </button>

            <nav
              aria-label="Footer"
              className="flex flex-wrap items-center gap-6 text-sm text-white/80"
            >
              <button
                type="button"
                onClick={() => navigateHome('snapshots')}
                className="hover:text-[#ee8420] transition-colors whitespace-nowrap cursor-pointer"
              >
                Snapshots
              </button>
              <button
                type="button"
                onClick={() => navigateHome('features')}
                className="hover:text-[#ee8420] transition-colors whitespace-nowrap cursor-pointer"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => navigateHome('download')}
                className="hover:text-[#ee8420] transition-colors whitespace-nowrap cursor-pointer"
              >
                Download
              </button>
              <button
                type="button"
                onClick={navigateUpdates}
                className="hover:text-[#ee8420] transition-colors whitespace-nowrap cursor-pointer"
              >
                Updates
              </button>
              <button
                type="button"
                onClick={navigateSupport}
                className="hover:text-[#ee8420] transition-colors whitespace-nowrap cursor-pointer"
              >
                Support
              </button>
            </nav>

            <div className="flex flex-wrap items-center gap-4 text-xs text-white/70">
              <a
                href="mailto:gearpaddock@outlook.com"
                className="font-mono hover:text-[#ee8420] transition-colors whitespace-nowrap"
              >
                gearpaddock@outlook.com
              </a>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <p className="whitespace-nowrap">© 2026 GearPaddock</p>
            </div>
          </div>
        </footer>

        <DownloadModal
          isOpen={modalOpen}
          platformName={activeDownload.platformName}
          build={activeDownload.build}
          onClose={() => setModalOpen(false)}
          onConfigureLink={() => {
            navigateUpdates();
            if (!adminEmail) {
              setAdminModalOpen(true);
            }
          }}
        />

        <EmailGateModal
          isOpen={Boolean(pendingDownload)}
          targetLabel={pendingDownload?.label ?? 'GearPaddock'}
          onClose={() => setPendingDownload(null)}
          onSubmitEmail={(email) => {
            const action = pendingDownload;
            setPendingDownload(null);
            void handleRegisterSubscriber(email, 'download_gate').then(() => {
              if (action) {
                executeDownloadAction(action);
              }
            });
          }}
        />

        <AdminAuthModal
          isOpen={adminModalOpen}
          adminConfigured={adminConfigured}
          onClose={() => setAdminModalOpen(false)}
          onAuthenticated={handleAuthenticatedAdmin}
        />
      </div>
    </MotionConfig>
  );
}
