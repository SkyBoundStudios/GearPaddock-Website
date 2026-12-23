import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { Download, Menu, X } from 'lucide-react';
import { GearPaddockLogo } from './GearPaddockLogo';

export type AppPage = 'home' | 'updates' | 'support';

interface NavbarProps {
  currentPage: AppPage;
  onNavigateHome: (sectionId?: string) => void;
  onNavigateUpdates: () => void;
  onNavigateSupport: () => void;
  onDownloadClick: () => void;
}

const SECTION_LINKS = [
  { label: 'Snapshots', id: 'snapshots' },
  { label: 'Features', id: 'features' },
  { label: 'Platforms', id: 'download' },
];

export function Navbar({
  currentPage,
  onNavigateHome,
  onNavigateUpdates,
  onNavigateSupport,
  onDownloadClick,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled || currentPage !== 'home'
          ? 'bg-[#f6f8f6]/90 backdrop-blur-md border-b border-[#d4dfd6]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <motion.div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#ee8420] origin-left"
        style={{ scaleX }}
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand logo */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ee8420] rounded-sm"
          aria-label="GearPaddock home"
        >
          <GearPaddockLogo variant="full" className="h-7 md:h-8" />
        </a>

        {/* Zone 2: Clean 5 single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3e5347]"
        >
          {SECTION_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigateHome(link.id)}
              className="group relative py-1 whitespace-nowrap shrink-0 hover:text-[#02431c] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ee8420]"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#ee8420] scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left"
              />
            </button>
          ))}

          <button
            type="button"
            onClick={onNavigateUpdates}
            className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ee8420] ${
              currentPage === 'updates'
                ? 'text-[#02431c] font-semibold'
                : 'hover:text-[#02431c]'
            }`}
          >
            Updates
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#ee8420] transition-transform duration-200 origin-left ${
                currentPage === 'updates'
                  ? 'scale-x-100'
                  : 'scale-x-0 group-hover:scale-x-100'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onNavigateSupport}
            className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ee8420] ${
              currentPage === 'support'
                ? 'text-[#02431c] font-semibold'
                : 'hover:text-[#02431c]'
            }`}
          >
            Support
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#ee8420] transition-transform duration-200 origin-left ${
                currentPage === 'support'
                  ? 'scale-x-100'
                  : 'scale-x-0 group-hover:scale-x-100'
              }`}
            />
          </button>
        </nav>

        {/* Zone 3: One primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDownloadClick}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#02431c] hover:bg-[#0a5a2a] active:scale-[0.98] rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ee8420]"
          >
            <Download className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
            <span>Download App</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#02431c] hover:bg-[#ecf1ed] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-[#f6f8f6] border-b border-[#d4dfd6] px-5 pt-2 pb-5"
          >
            <nav className="flex flex-col gap-1">
              {SECTION_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigateHome(link.id);
                  }}
                  className="py-3 text-left text-base font-medium text-[#0a1f13] hover:text-[#02431c] border-b border-[#d4dfd6]/60 cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateUpdates();
                }}
                className={`py-3 text-left text-base font-medium border-b border-[#d4dfd6]/60 cursor-pointer ${
                  currentPage === 'updates' ? 'text-[#d16e11] font-semibold' : 'text-[#0a1f13]'
                }`}
              >
                Updates
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateSupport();
                }}
                className={`py-3 text-left text-base font-medium border-b border-[#d4dfd6]/60 cursor-pointer ${
                  currentPage === 'support' ? 'text-[#d16e11] font-semibold' : 'text-[#0a1f13]'
                }`}
              >
                Support
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onDownloadClick();
                }}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#02431c] rounded-xl cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#ee8420]" aria-hidden="true" />
                <span>Download App</span>
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
