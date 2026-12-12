import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { PortfolioAuthProvider, usePortfolioAuth } from './context/PortfolioAuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar, PortalTab } from './components/Sidebar';
import { GlobalSearchHeader, HeaderQuickJumpConfig } from './components/GlobalSearchHeader';
import { TabTransitionSkeleton } from './components/TabTransitionSkeleton';
import { OverviewSection } from './components/OverviewSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { CertificationsSection } from './components/CertificationsSection';
import { EducationSection } from './components/EducationSection';
import { SkillsSection } from './components/SkillsSection';
import { CvModal } from './components/CvModal';
import { FieldPhotoGalleryModal } from './components/FieldPhotoGalleryModal';
import { MobileContactFab } from './components/MobileContactFab';
import { OwnerGateModal } from './components/OwnerGateModal';
import { OwnerFloatingBar } from './components/OwnerFloatingBar';
import { OwnerEditorModal } from './components/OwnerEditorModal';
import {
  EXPERIENCES,
  ExperienceDomain,
  ProjectDomain,
} from './data/portfolioData';
import type { FieldSiteCategory } from './data/fieldSitesData';

const TAB_SHORTCUTS: Record<string, PortalTab> = {
  '1': 'overview',
  '2': 'experience',
  '3': 'projects',
  '4': 'certifications',
  '5': 'education',
  '6': 'skills',
};

function PortfolioShell() {
  const { lang, data, t } = useLanguage();
  const toast = useToast();
  const { editorOpen, gateOpen } = usePortfolioAuth();
  const profile = data.profile;

  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [isTransitioning, setIsTransitioning] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [pendingTab, setPendingTab] = useState<PortalTab | null>(() => {
    if (typeof window === 'undefined') return null;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : 'overview';
  });
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [galleryState, setGalleryState] = useState<{
    isOpen: boolean;
    category: FieldSiteCategory;
    photoSrc: string | null;
  }>({ isOpen: false, category: 'all', photoSrc: null });
  const transitionTimerRef = useRef<number | null>(null);

  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('fabian-portfolio-sidebar');
      if (saved === 'closed') return false;
    } catch {
      // ignore storage errors
    }
    return true;
  });

  useEffect(() => {
    try {
      localStorage.setItem('fabian-portfolio-sidebar', desktopSidebarOpen ? 'open' : 'closed');
    } catch {
      // ignore storage errors
    }
  }, [desktopSidebarOpen]);

  const handleToggleDesktopSidebar = useCallback(() => {
    setDesktopSidebarOpen((prev) => !prev);
  }, []);

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('fabian-portfolio-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    // 450ms initial view transition spinner + shimmer skeleton on dashboard open
    if (isTransitioning && pendingTab === 'overview' && transitionTimerRef.current === null) {
      transitionTimerRef.current = window.setTimeout(() => {
        setPendingTab(null);
        setIsTransitioning(false);
        transitionTimerRef.current = null;
      }, 450);
    }

    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
    // Run only on mount for initial dashboard reveal
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Experience interactive state
  const [experienceDomain, setExperienceDomain] = useState<ExperienceDomain>('all');
  const [selectedExperienceId, setSelectedExperienceId] = useState<string>(EXPERIENCES[0].id);

  // Projects & Organization interactive state
  const [projectDomain, setProjectDomain] = useState<ProjectDomain>('all');
  const [highlightedProjectId, setHighlightedProjectId] = useState<string | null>(null);
  const [openOrgToken, setOpenOrgToken] = useState<number>(0);
  const [projectScrollJump, setProjectScrollJump] = useState<{ id: string; token: number } | null>(
    null
  );

  // Certifications & Education quick-jump state
  const [certScrollJump, setCertScrollJump] = useState<{ id: string; token: number } | null>(null);
  const [eduScrollJump, setEduScrollJump] = useState<{ id: string; token: number } | null>(null);
  const [courseworkJump, setCourseworkJump] = useState<{
    courseName: string;
    semester: number;
    token: number;
  } | null>(null);

  // Competency matrix interactive state (index stays synced across ID/EN switches)
  const [selectedSkillIndex, setSelectedSkillIndex] = useState<number>(0);

  const switchTab = useCallback(
    (tab: PortalTab) => {
      if (tab === activeTab && !isTransitioning) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

      if (prefersReducedMotion) {
        setActiveTab(tab);
        setPendingTab(null);
        setIsTransitioning(false);
        return;
      }

      setPendingTab(tab);
      setIsTransitioning(true);
      transitionTimerRef.current = window.setTimeout(() => {
        setActiveTab(tab);
        setPendingTab(null);
        setIsTransitioning(false);
        transitionTimerRef.current = null;
      }, 450);
    },
    [activeTab, isTransitioning]
  );

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      toast.info(
        next
          ? lang === 'en'
            ? 'Dark Mode Enabled'
            : 'Mode Gelap Aktif'
          : lang === 'en'
            ? 'Light Mode Enabled'
            : 'Mode Terang Aktif',
        next
          ? lang === 'en'
            ? 'Deep navy glassmorphism palette'
            : 'Palet biru-navy gelap aktif'
          : lang === 'en'
            ? 'Crisp daylight glass palette'
            : 'Palet kaca terang aktif'
      );
      return next;
    });
  }, [lang, toast]);

  const handleOpenCv = useCallback(() => {
    setCvModalOpen(true);
    toast.info(
      lang === 'en' ? 'CV & Portfolio Opened' : 'Membuka CV & Portofolio',
      lang === 'en' ? 'Preview & download ATS PDF' : 'Pratinjau & unduh dokumen PDF'
    );
  }, [lang, toast]);

  const handleOpenGallery = useCallback(
    (category: FieldSiteCategory = 'all', photoSrc?: string) => {
      setGalleryState({
        isOpen: true,
        category,
        photoSrc: photoSrc ?? null,
      });
    },
    []
  );

  // Global keyboard shortcuts (1–6 tabs + Ctrl/Cmd+B sidebar toggle)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setDesktopSidebarOpen((prev) => !prev);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || cvModalOpen || galleryState.isOpen || editorOpen || gateOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;

      const targetTab = TAB_SHORTCUTS[e.key];
      if (targetTab) {
        e.preventDefault();
        switchTab(targetTab);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [switchTab, cvModalOpen, galleryState.isOpen, editorOpen, gateOpen]);

  const handleDomainShortcut = useCallback(
    (domain: ExperienceDomain, targetTab: 'experience' | 'projects') => {
      if (targetTab === 'projects') {
        setProjectDomain('research-gis');
        switchTab('projects');
        return;
      }
      setExperienceDomain(domain);
      const firstMatch = data.experiences.find((exp) => domain === 'all' || exp.domain === domain);
      if (firstMatch) {
        setSelectedExperienceId(firstMatch.id);
      }
      switchTab('experience');
    },
    [switchTab, data.experiences]
  );

  const handleJumpToSkill = useCallback(
    (skillName: string) => {
      const normalized = skillName.toLowerCase();
      const matchedIdx = data.skills.findIndex(
        (s) =>
          s.name.toLowerCase() === normalized ||
          s.name.toLowerCase().includes(normalized) ||
          normalized.includes(s.name.toLowerCase())
      );
      if (matchedIdx >= 0) {
        setSelectedSkillIndex(matchedIdx);
      }
      switchTab('skills');
    },
    [switchTab, data.skills]
  );

  const handleJumpToExperience = useCallback(
    (expId: string) => {
      setExperienceDomain('all');
      setSelectedExperienceId(expId);
      switchTab('experience');
    },
    [switchTab]
  );

  const handleJumpToProject = useCallback(
    (projId: string) => {
      setProjectDomain('all');
      setHighlightedProjectId(projId);
      switchTab('projects');
    },
    [switchTab]
  );

  const handleJumpToOrganization = useCallback(() => {
    setOpenOrgToken((prev) => prev + 1);
    switchTab('projects');
  }, [switchTab]);

  const handleJumpToCoursework = useCallback(
    (courseName: string, semester: number) => {
      setCourseworkJump((prev) => ({
        courseName,
        semester,
        token: (prev?.token ?? 0) + 1,
      }));
      switchTab('education');
    },
    [switchTab]
  );

  const visibleNavTab = pendingTab ?? activeTab;

  // Contextual sticky quick-jump items for the active multi-entry tab
  const headerQuickJump = useMemo<HeaderQuickJumpConfig | null>(() => {
    if (visibleNavTab === 'experience') {
      return {
        items: data.experiences.map((exp) => ({
          id: exp.id,
          label: exp.organization,
          sublabel: `${exp.role} · ${exp.period}`,
          group: t.quickJump.groupExperience,
          badge: exp.isCurrent ? t.experience.active : undefined,
        })),
        activeId: selectedExperienceId,
        ariaLabel: t.quickJump.experienceAria,
        onSelect: (id) => {
          setExperienceDomain('all');
          setSelectedExperienceId(id);
          window.requestAnimationFrame(() => {
            document
              .getElementById('experience-detail-panel')
              ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          });
        },
      };
    }

    if (visibleNavTab === 'projects') {
      const org = data.organizations[0];
      return {
        items: [
          ...data.projects.map((proj) => ({
            id: proj.id,
            label: proj.shortTitle,
            sublabel: `${proj.domainLabel} · ${proj.year}`,
            group: t.quickJump.groupProjects,
          })),
          ...(org?.programs ?? []).map((prog, idx) => ({
            id: `org-${idx}`,
            label: prog.name,
            sublabel: [prog.role, prog.year].filter(Boolean).join(' · '),
            group: t.quickJump.groupOrg,
          })),
        ],
        activeId: projectScrollJump?.id ?? data.projects[0]?.id,
        ariaLabel: t.quickJump.projectsAria,
        onSelect: (id) => {
          setProjectScrollJump((prev) => ({ id, token: (prev?.token ?? 0) + 1 }));
        },
      };
    }

    if (visibleNavTab === 'certifications') {
      if (data.certifications.length <= 1) return null;
      return {
        items: data.certifications.map((c) => ({
          id: c.id,
          label: c.title,
          sublabel: `${c.issuer} · ${c.date}`,
          group: t.quickJump.groupCertUnits,
        })),
        activeId: certScrollJump?.id ?? data.certifications[0]?.id,
        ariaLabel: t.quickJump.certificationsAria,
        onSelect: (id) => {
          setCertScrollJump((prev) => ({ id, token: (prev?.token ?? 0) + 1 }));
        },
      };
    }

    if (visibleNavTab === 'education') {
      return {
        items: [
          {
            id: 'education',
            label: t.quickJump.educationTitle,
            sublabel: t.quickJump.educationSub,
            group: t.quickJump.groupEducation,
          },
          {
            id: 'coursework',
            label: t.quickJump.courseworkItemTitle,
            sublabel: t.quickJump.courseworkItemSub,
            group: t.quickJump.groupEducation,
          },
        ],
        activeId: eduScrollJump?.id ?? 'education',
        ariaLabel: t.quickJump.educationAria,
        onSelect: (id) => {
          setEduScrollJump((prev) => ({ id, token: (prev?.token ?? 0) + 1 }));
        },
      };
    }

    if (visibleNavTab === 'skills') {
      return {
        items: data.skills.map((skill, idx) => ({
          id: `skill-${idx}`,
          label: skill.name,
          sublabel: skill.description,
          group: skill.categoryLabel,
          badge: t.skills.evidenceCount(
            skill.relatedExperienceIds.length + skill.relatedProjectIds.length
          ),
        })),
        activeId: `skill-${selectedSkillIndex}`,
        ariaLabel: t.quickJump.skillsAria,
        onSelect: (id) => {
          const idx = Number.parseInt(id.replace('skill-', ''), 10);
          if (!Number.isNaN(idx)) {
            setSelectedSkillIndex(idx);
            window.requestAnimationFrame(() => {
              document
                .getElementById('skill-inspector-panel')
                ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            });
          }
        },
      };
    }

    return null;
  }, [
    visibleNavTab,
    data,
    t,
    selectedExperienceId,
    projectScrollJump?.id,
    certScrollJump?.id,
    eduScrollJump?.id,
    selectedSkillIndex,
  ]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col lg:flex-row ios-mesh-canvas text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <Sidebar
          activeTab={visibleNavTab}
          onSelectTab={switchTab}
          onJumpToActiveRole={() => handleJumpToExperience('exp-mayapada')}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onOpenCv={handleOpenCv}
          desktopOpen={desktopSidebarOpen}
          onToggleDesktopSidebar={handleToggleDesktopSidebar}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <GlobalSearchHeader
            activeTab={visibleNavTab}
            isTransitioning={isTransitioning}
            quickJump={headerQuickJump}
            desktopSidebarOpen={desktopSidebarOpen}
            onToggleDesktopSidebar={handleToggleDesktopSidebar}
            onSelectExperience={handleJumpToExperience}
            onSelectProject={handleJumpToProject}
            onSelectOrganization={handleJumpToOrganization}
            onSelectCertification={() => switchTab('certifications')}
            onSelectCoursework={handleJumpToCoursework}
            onSelectSkill={handleJumpToSkill}
          />

          <main className="flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
            {isTransitioning && pendingTab ? (
              <TabTransitionSkeleton tab={pendingTab} />
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  {activeTab === 'overview' && (
                    <OverviewSection
                      onOpenCv={handleOpenCv}
                      onNavigateTab={switchTab}
                      onSelectDomainShortcut={handleDomainShortcut}
                      onJumpToExperience={handleJumpToExperience}
                      onOpenGallery={handleOpenGallery}
                    />
                  )}

                  {activeTab === 'experience' && (
                    <ExperienceSection
                      activeDomain={experienceDomain}
                      onDomainChange={setExperienceDomain}
                      selectedExperienceId={selectedExperienceId}
                      onSelectExperience={setSelectedExperienceId}
                      onJumpToSkill={handleJumpToSkill}
                    />
                  )}

                  {activeTab === 'projects' && (
                    <ProjectsSection
                      activeDomain={projectDomain}
                      onDomainChange={setProjectDomain}
                      highlightedProjectId={highlightedProjectId}
                      onClearHighlight={() => setHighlightedProjectId(null)}
                      openOrgToken={openOrgToken}
                      scrollJumpRequest={projectScrollJump}
                      onJumpToSkill={handleJumpToSkill}
                      onOpenGallery={handleOpenGallery}
                    />
                  )}

                  {activeTab === 'certifications' && (
                    <CertificationsSection
                      scrollJumpRequest={certScrollJump}
                      onJumpToExperience={handleJumpToExperience}
                    />
                  )}

                  {activeTab === 'education' && (
                    <EducationSection
                      scrollJumpRequest={eduScrollJump}
                      courseworkJumpRequest={courseworkJump}
                      onJumpToProject={handleJumpToProject}
                      onJumpToExperience={handleJumpToExperience}
                    />
                  )}

                  {activeTab === 'skills' && (
                    <SkillsSection
                      selectedSkillIndex={selectedSkillIndex}
                      onSelectSkillIndex={setSelectedSkillIndex}
                      onJumpToExperience={handleJumpToExperience}
                      onJumpToProject={handleJumpToProject}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>

          <footer className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pb-6 pt-3">
            <div className="ios-glass rounded-[16px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-600 dark:text-slate-300">
              <p>
                © 2026 {profile.fullName}, {profile.degree} · {profile.shortLocation}
              </p>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center px-2 py-0.5 -mx-2 rounded-[8px] ios-nav-item font-medium hover:text-sky-700 dark:hover:text-sky-300"
              >
                {profile.email}
              </a>
            </div>
          </footer>
        </div>

        <CvModal isOpen={cvModalOpen} onClose={() => setCvModalOpen(false)} />
        <FieldPhotoGalleryModal
          isOpen={galleryState.isOpen}
          initialCategory={galleryState.category}
          initialPhotoSrc={galleryState.photoSrc}
          onClose={() => setGalleryState((prev) => ({ ...prev, isOpen: false }))}
        />
        <MobileContactFab />
        <OwnerGateModal />
        <OwnerFloatingBar />
        <OwnerEditorModal />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <PortfolioAuthProvider>
          <LanguageProvider>
            <PortfolioShell />
          </LanguageProvider>
        </PortfolioAuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
