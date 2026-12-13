import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  LayoutGrid,
  List,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { Project, ProjectDomain } from '../data/portfolioData';
import type { FieldSiteCategory } from '../data/fieldSitesData';
import { useLanguage } from '../i18n/LanguageContext';
import { ProjectVisual } from './ProjectVisuals';
import { ReadingTimeBadge } from './ReadingTimeBadge';
import { QuickJumpMenu, QuickJumpOption } from './QuickJumpMenu';
import { Tooltip } from './Tooltip';

interface ProjectsSectionProps {
  activeDomain: ProjectDomain;
  onDomainChange: (domain: ProjectDomain) => void;
  highlightedProjectId: string | null;
  onClearHighlight: () => void;
  openOrgToken?: number;
  scrollJumpRequest?: { id: string; token: number } | null;
  onJumpToSkill: (skillName: string) => void;
  onOpenGallery?: (category?: FieldSiteCategory, initialSrc?: string) => void;
}

type ExtendedFilter = ProjectDomain | 'organization';
type ProjectSortOption = 'year-desc' | 'year-asc' | 'agency-asc' | 'agency-desc';

function getProjectAgency(project: Project): string {
  return project.fundingAgency?.trim() || project.courseOrContext || project.location;
}

function parseProjectYear(yearStr: string): number {
  const match = String(yearStr || '').match(/\d{4}/);
  return match ? Number.parseInt(match[0], 10) : 0;
}

export function ProjectsSection({
  activeDomain,
  onDomainChange,
  highlightedProjectId,
  onClearHighlight,
  openOrgToken = 0,
  scrollJumpRequest,
  onJumpToSkill,
  onOpenGallery,
}: ProjectsSectionProps) {
  const { lang, data, t } = useLanguage();
  const projects = data.projects;
  const org = data.organizations[0];
  const prefersReducedMotion = useReducedMotion();

  const [showOrgTab, setShowOrgTab] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<ProjectSortOption>('year-desc');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedAgency, setSelectedAgency] = useState<string>('all');
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [sortDropdownAlign, setSortDropdownAlign] = useState<'left' | 'right'>('left');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeModalProjectId, setActiveModalProjectId] = useState<string | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);
  const [photoZoomed, setPhotoZoomed] = useState<boolean>(false);
  const [orgPhotoIndices, setOrgPhotoIndices] = useState<Record<number, number>>({});
  const [orgLightbox, setOrgLightbox] = useState<{ progIdx: number; photoIdx: number } | null>(null);
  const [pulsedItemId, setPulsedItemId] = useState<string | null>(null);
  const [lastJumpedId, setLastJumpedId] = useState<string | null>(null);
  const [failedImageUrls, setFailedImageUrls] = useState<Record<string, boolean>>({});
  const pulseTimerRef = useRef<number | null>(null);
  const sortDropdownRef = useRef<HTMLDivElement | null>(null);

  const projectFilters: { id: ExtendedFilter; label: string }[] = [
    { id: 'all', label: t.projects.filters.all(projects.length) },
    { id: 'research-gis', label: t.projects.filters.researchGis },
    { id: 'waste-treatment', label: t.projects.filters.wasteTreatment },
    { id: 'conservation', label: t.projects.filters.conservation },
    { id: 'organization', label: t.projects.filters.organization(org.programs.length) },
  ];

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setActivePhotoIdx(0);
    setPhotoZoomed(false);
  }, [activeModalProjectId]);

  useEffect(() => {
    if (highlightedProjectId) {
      setShowOrgTab(false);
      setActiveModalProjectId(highlightedProjectId);
      onClearHighlight();
    }
  }, [highlightedProjectId, onClearHighlight]);

  useEffect(() => {
    if (openOrgToken > 0) {
      setShowOrgTab(true);
      setActiveModalProjectId(null);
    }
  }, [openOrgToken]);

  useEffect(() => {
    setSelectedAgency('all');
  }, [lang]);

  const updateSortDropdownAlign = useCallback(() => {
    const el = sortDropdownRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const panelWidth = Math.min(window.innerWidth - 32, 320);
    const spaceRight = window.innerWidth - rect.left - 16;
    const spaceLeft = rect.right - 16;
    if (spaceRight >= panelWidth || spaceRight >= spaceLeft) {
      setSortDropdownAlign('left');
    } else {
      setSortDropdownAlign('right');
    }
  }, []);

  useEffect(() => {
    if (!sortDropdownOpen) return;
    updateSortDropdownAlign();
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(event.target as Node)
      ) {
        setSortDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSortDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', updateSortDropdownAlign);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', updateSortDropdownAlign);
    };
  }, [sortDropdownOpen, updateSortDropdownAlign]);

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(projects.map((p) => p.year).filter(Boolean)));
    return years.sort((a, b) => parseProjectYear(b) - parseProjectYear(a));
  }, [projects]);

  const availableAgencies = useMemo(() => {
    const agencies = Array.from(new Set(projects.map((p) => getProjectAgency(p)).filter(Boolean)));
    return agencies.sort((a, b) => a.localeCompare(b, lang));
  }, [projects, lang]);

  const sortOptions: { id: ProjectSortOption; label: string }[] = [
    { id: 'year-desc', label: t.projects.sortOptions.yearDesc },
    { id: 'year-asc', label: t.projects.sortOptions.yearAsc },
    { id: 'agency-asc', label: t.projects.sortOptions.agencyAsc },
    { id: 'agency-desc', label: t.projects.sortOptions.agencyDesc },
  ];

  const activeSortLabel =
    sortOptions.find((opt) => opt.id === sortBy)?.label ?? t.projects.sortOptions.yearDesc;
  const activeExtraFilterCount =
    (selectedYear !== 'all' ? 1 : 0) + (selectedAgency !== 'all' ? 1 : 0);

  const currentTab: ExtendedFilter = showOrgTab ? 'organization' : activeDomain;

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = projects.filter((project) => {
      const matchesDomain = activeDomain === 'all' || project.domain === activeDomain;
      if (!matchesDomain) return false;
      if (selectedYear !== 'all' && project.year !== selectedYear) return false;
      const agency = getProjectAgency(project);
      if (selectedAgency !== 'all' && agency !== selectedAgency) return false;
      if (!q) return true;
      return [
        project.title,
        project.shortTitle,
        project.role,
        project.location,
        project.courseOrContext,
        agency,
        project.year,
        project.summary,
        ...project.appliedSkills,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    return [...matched].sort((a, b) => {
      const yearA = parseProjectYear(a.year);
      const yearB = parseProjectYear(b.year);
      const agencyA = getProjectAgency(a);
      const agencyB = getProjectAgency(b);

      if (sortBy === 'year-desc') {
        return yearB - yearA || projects.indexOf(a) - projects.indexOf(b);
      }
      if (sortBy === 'year-asc') {
        return yearA - yearB || projects.indexOf(a) - projects.indexOf(b);
      }
      if (sortBy === 'agency-asc') {
        return agencyA.localeCompare(agencyB, lang) || yearB - yearA;
      }
      return agencyB.localeCompare(agencyA, lang) || yearB - yearA;
    });
  }, [projects, activeDomain, selectedYear, selectedAgency, searchQuery, sortBy, lang]);

  const quickJumpItems = useMemo<QuickJumpOption[]>(() => {
    const projOpts: QuickJumpOption[] = projects.map((proj) => ({
      id: proj.id,
      label: proj.shortTitle,
      sublabel: `${proj.domainLabel} · ${proj.year}`,
      group: t.quickJump.groupProjects,
    }));
    const orgOpts: QuickJumpOption[] = org.programs.map((prog, idx) => ({
      id: `org-${idx}`,
      label: prog.name,
      sublabel: [prog.role, prog.year].filter(Boolean).join(' · '),
      group: t.quickJump.groupOrg,
    }));
    return [...projOpts, ...orgOpts];
  }, [projects, org, t]);

  const handleQuickJump = useCallback(
    (targetId: string) => {
      setLastJumpedId(targetId);
      setPulsedItemId(targetId);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      pulseTimerRef.current = window.setTimeout(() => {
        setPulsedItemId(null);
        pulseTimerRef.current = null;
      }, 1900);

      if (targetId.startsWith('org-')) {
        setShowOrgTab(true);
        setActiveModalProjectId(null);
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            const el = document.getElementById(`project-jump-${targetId}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
        });
        return;
      }

      setShowOrgTab(false);
      setSearchQuery('');
      setSelectedYear('all');
      setSelectedAgency('all');
      const proj = projects.find((p) => p.id === targetId);
      if (proj && activeDomain !== 'all' && proj.domain !== activeDomain) {
        onDomainChange('all');
      }
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(`project-jump-${targetId}`);
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      });
    },
    [projects, activeDomain, onDomainChange]
  );

  useEffect(() => {
    if (scrollJumpRequest && scrollJumpRequest.token > 0) {
      handleQuickJump(scrollJumpRequest.id);
    }
  }, [scrollJumpRequest, handleQuickJump]);

  const activeModalIndex = activeModalProjectId
    ? projects.findIndex((p) => p.id === activeModalProjectId)
    : -1;
  const activeModalProject: Project | null =
    activeModalIndex >= 0 ? projects[activeModalIndex] : null;

  useEffect(() => {
    if (!activeModalProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModalProjectId(null);
      } else if (e.key === 'ArrowRight') {
        setActiveModalProjectId(projects[(activeModalIndex + 1) % projects.length].id);
      } else if (e.key === 'ArrowLeft') {
        setActiveModalProjectId(
          projects[(activeModalIndex - 1 + projects.length) % projects.length].id
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalProject, activeModalIndex, projects]);

  useEffect(() => {
    if (!orgLightbox) return;
    const photos = org.programs[orgLightbox.progIdx]?.photos ?? [];
    if (photos.length === 0) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOrgLightbox(null);
      } else if (e.key === 'ArrowRight') {
        setOrgLightbox((prev) =>
          prev ? { ...prev, photoIdx: (prev.photoIdx + 1) % photos.length } : null
        );
      } else if (e.key === 'ArrowLeft') {
        setOrgLightbox((prev) =>
          prev ? { ...prev, photoIdx: (prev.photoIdx - 1 + photos.length) % photos.length } : null
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [orgLightbox, org.programs]);

  const readingTexts = useMemo(() => {
    if (showOrgTab) {
      return [
        org.organization,
        org.institution,
        ...org.programs.flatMap((p) => [p.name, p.role, p.focus]),
      ];
    }
    return filteredProjects.flatMap((p) => [
      p.title,
      p.role,
      p.summary,
      p.impact,
      ...p.details,
    ]);
  }, [showOrgTab, org, filteredProjects]);

  return (
    <section className="space-y-5">
      {/* Compact Single-Row Header + Quick-Jump + Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-4 border-b border-white/60 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-900 dark:text-slate-50 whitespace-nowrap">
            {t.projects.title}
          </h1>
          <ReadingTimeBadge texts={readingTexts} />
          <QuickJumpMenu
            items={quickJumpItems}
            activeId={activeModalProjectId ?? lastJumpedId ?? (showOrgTab ? 'org-0' : projects[0]?.id)}
            onSelect={handleQuickJump}
            triggerPrefix={t.quickJump.label}
            ariaLabel={t.quickJump.projectsAria}
          />
          {onOpenGallery && (
            <button
              type="button"
              onClick={() => onOpenGallery('all')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] neu-btn text-xs font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap cursor-pointer active:scale-[0.98]"
            >
              <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{lang === 'en' ? 'Field Gallery' : 'Galeri Foto'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LayoutGroup id="projects-domain-tabs">
            <div
              role="tablist"
              aria-label={t.projects.title}
              className="flex flex-wrap items-center gap-1 p-1 neu-well rounded-[12px]"
            >
              {projectFilters.map((tab) => {
                const isSelected = currentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      if (tab.id === 'organization') {
                        setShowOrgTab(true);
                      } else {
                        setShowOrgTab(false);
                        onDomainChange(tab.id);
                      }
                    }}
                    className={`relative px-2.5 py-1 text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'text-slate-950 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="projects-domain-pill"
                        aria-hidden="true"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : { type: 'spring', stiffness: 460, damping: 34, mass: 0.8 }
                        }
                        className="absolute inset-0 rounded-[8px] neu-thumb pointer-events-none"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          {!showOrgTab && (
            <>
              {/* Sort & Filter Dropdown (Year & Funding Agency) */}
              <div ref={sortDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (!sortDropdownOpen) {
                      updateSortDropdownAlign();
                    }
                    setSortDropdownOpen((prev) => !prev);
                  }}
                  aria-expanded={sortDropdownOpen}
                  aria-haspopup="dialog"
                  aria-label={t.projects.sortFilterLabel}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[11px] neu-btn whitespace-nowrap shrink-0 cursor-pointer ${
                    sortDropdownOpen || activeExtraFilterCount > 0 || sortBy !== 'year-desc'
                      ? 'text-sky-700 dark:text-sky-400 border-sky-400/50 dark:border-sky-400/40'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <ArrowDownUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="max-w-[145px] truncate">{activeSortLabel}</span>
                  {activeExtraFilterCount > 0 && (
                    <span className="font-mono tabular-nums text-[10px] font-bold text-sky-700 dark:text-sky-300">
                      · +{activeExtraFilterCount}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                      sortDropdownOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {sortDropdownOpen && (
                  <div
                    role="dialog"
                    aria-label={t.projects.sortFilterLabel}
                    className={`absolute ${
                      sortDropdownAlign === 'right' ? 'right-0' : 'left-0'
                    } mt-2 w-[min(calc(100vw-2rem),20rem)] max-h-[min(70vh,28rem)] overflow-y-auto ios-glass-modal rounded-[16px] p-3.5 z-40 space-y-3.5 modal-dialog-enter`}
                  >
                    {/* Sort Order Section */}
                    <div>
                      <div className="flex items-center justify-between gap-2 px-1 mb-1.5">
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {t.projects.sortByHeading}
                        </p>
                        <button
                          type="button"
                          onClick={() => setSortDropdownOpen(false)}
                          aria-label={t.projects.closeDetail}
                          className="p-1 -mr-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        {sortOptions.map((opt) => {
                          const isActive = sortBy === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSortBy(opt.id)}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[10px] text-xs font-medium text-left transition-colors cursor-pointer ${
                                isActive
                                  ? 'neu-thumb text-sky-700 dark:text-sky-300 font-semibold'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
                              }`}
                            >
                              <span className="truncate">{opt.label}</span>
                              {isActive && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Year Quick Filter */}
                    <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/10">
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1 mb-1.5">
                        {t.projects.filterYearHeading}
                      </p>
                      <div className="flex flex-wrap items-center gap-1 p-1 neu-well rounded-[11px]">
                        <button
                          type="button"
                          onClick={() => setSelectedYear('all')}
                          className={`px-2 py-1 text-[11px] font-semibold rounded-[7px] transition-all cursor-pointer whitespace-nowrap ${
                            selectedYear === 'all'
                              ? 'neu-thumb text-slate-950 dark:text-white'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                          }`}
                        >
                          {t.projects.allYears}
                        </button>
                        {availableYears.map((yr) => {
                          const isSelected = selectedYear === yr;
                          return (
                            <button
                              key={yr}
                              type="button"
                              onClick={() => setSelectedYear(yr)}
                              className={`px-2 py-1 text-[11px] font-mono tabular-nums font-semibold rounded-[7px] transition-all cursor-pointer whitespace-nowrap ${
                                isSelected
                                  ? 'neu-thumb text-slate-950 dark:text-white'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                              }`}
                            >
                              {yr}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Funding Agency Filter */}
                    <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/10">
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1 mb-1.5">
                        {t.projects.filterAgencyHeading}
                      </p>
                      <div className="max-h-40 overflow-y-auto space-y-1 pr-0.5">
                        <button
                          type="button"
                          onClick={() => setSelectedAgency('all')}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[10px] text-xs font-medium text-left transition-colors cursor-pointer ${
                            selectedAgency === 'all'
                              ? 'neu-thumb text-sky-700 dark:text-sky-300 font-semibold'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
                          }`}
                        >
                          <span className="truncate">{t.projects.allAgencies}</span>
                          {selectedAgency === 'all' && (
                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                        {availableAgencies.map((agency) => {
                          const isSelected = selectedAgency === agency;
                          return (
                            <button
                              key={agency}
                              type="button"
                              onClick={() => setSelectedAgency(agency)}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[10px] text-xs font-medium text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? 'neu-thumb text-sky-700 dark:text-sky-300 font-semibold'
                                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
                              }`}
                            >
                              <span className="truncate">{agency}</span>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {(sortBy !== 'year-desc' || activeExtraFilterCount > 0) && (
                      <div className="pt-2 border-t border-slate-200/70 dark:border-white/10 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setSortBy('year-desc');
                            setSelectedYear('all');
                            setSelectedAgency('all');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[9px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 ios-nav-item cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          <span>{t.projects.resetFilter}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="relative w-40 sm:w-48">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.projects.searchPlaceholder}
                  aria-label={t.projects.searchPlaceholder}
                  className="w-full pl-8 pr-7 py-1.5 text-xs ios-input rounded-[11px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                />
                {searchQuery && (
                  <Tooltip content={t.header.clearQuery} side="bottom">
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label={t.header.clearQuery}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                )}
              </div>

              <LayoutGroup id="projects-view-mode-tabs">
                <div
                  role="group"
                  aria-label="View mode"
                  className="flex items-center gap-0.5 p-1 neu-well rounded-[12px]"
                >
                  <Tooltip
                    content={lang === 'en' ? 'Grid card layout' : 'Tampilan kartu grid'}
                    side="bottom"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      aria-pressed={viewMode === 'grid'}
                      aria-label={lang === 'en' ? 'Grid view' : 'Tampilan grid'}
                      className={`relative p-1 rounded-[8px] transition-colors cursor-pointer ${
                        viewMode === 'grid'
                          ? 'text-slate-950 dark:text-white'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {viewMode === 'grid' && (
                        <motion.span
                          layoutId="projects-view-mode-pill"
                          aria-hidden="true"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 480, damping: 34, mass: 0.8 }
                          }
                          className="absolute inset-0 rounded-[8px] neu-thumb pointer-events-none"
                        />
                      )}
                      <LayoutGrid className="w-3.5 h-3.5 relative z-10" />
                    </button>
                  </Tooltip>
                  <Tooltip
                    content={lang === 'en' ? 'Compact list layout' : 'Tampilan daftar ringkas'}
                    side="bottom"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-pressed={viewMode === 'list'}
                      aria-label={lang === 'en' ? 'List view' : 'Tampilan daftar'}
                      className={`relative p-1 rounded-[8px] transition-colors cursor-pointer ${
                        viewMode === 'list'
                          ? 'text-slate-950 dark:text-white'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {viewMode === 'list' && (
                        <motion.span
                          layoutId="projects-view-mode-pill"
                          aria-hidden="true"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 480, damping: 34, mass: 0.8 }
                          }
                          className="absolute inset-0 rounded-[8px] neu-thumb pointer-events-none"
                        />
                      )}
                      <List className="w-3.5 h-3.5 relative z-10" />
                    </button>
                  </Tooltip>
                </div>
              </LayoutGroup>
            </>
          )}
        </div>
      </div>

      {/* Animated Content Switcher (Organization / Empty / Grid / List) */}
      <AnimatePresence mode="wait" initial={false}>
        {showOrgTab ? (
          <motion.div
            key="projects-org-view"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.99 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
            }
            className="ios-glass rounded-[20px] p-6 space-y-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200/60 dark:border-white/10">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                  {org.organization}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {org.institution} · {org.location}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-400">
                {org.period}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {org.programs.map((prog, idx) => {
                const isPulsed = pulsedItemId === `org-${idx}`;
                const photos = prog.photos ?? [];
                const selectedIdx = Math.min(orgPhotoIndices[idx] ?? 0, Math.max(0, photos.length - 1));
                const activePhoto = photos[selectedIdx] ?? null;

                return (
                  <motion.div
                    key={prog.name}
                    id={`project-jump-org-${idx}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.28, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }
                    }
                    className={`p-5 rounded-[18px] neu-tile flex flex-col justify-between gap-4 scroll-mt-28 ${
                      isPulsed ? 'ring-2 ring-sky-500/45' : ''
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <p className="font-semibold text-sky-700 dark:text-sky-400">
                          {[
                            `0${idx + 1}`,
                            prog.role,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        <div className="flex items-center gap-2 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                          {photos.length > 0 && (
                            <span className="inline-flex items-center gap-1 font-sans font-semibold text-sky-700 dark:text-sky-400">
                              <Camera className="w-3 h-3" aria-hidden="true" />
                              <span>
                                {lang === 'en' ? `${photos.length} Photos` : `${photos.length} Foto`}
                              </span>
                            </span>
                          )}
                          <span>{prog.year}</span>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-display text-base sm:text-[17px] font-bold text-slate-900 dark:text-slate-50 leading-snug">
                          {prog.name}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                          {prog.focus}
                        </p>
                      </div>

                      {/* Embedded Documentation Gallery */}
                      {photos.length > 0 && activePhoto && (
                        <div className="space-y-2.5 pt-1">
                          <div className="rounded-[14px] overflow-hidden ios-grouped-inset border border-white/60 dark:border-white/10">
                            <button
                              type="button"
                              onClick={() => setOrgLightbox({ progIdx: idx, photoIdx: selectedIdx })}
                              aria-label={`${
                                lang === 'en' ? 'Expand photo' : 'Perbesar foto'
                              }: ${activePhoto.caption}`}
                              className="group relative block w-full aspect-[16/10] bg-slate-900/90 overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                            >
                              <img
                                src={activePhoto.src}
                                alt=""
                                aria-hidden="true"
                                className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 pointer-events-none select-none"
                              />
                              <AnimatePresence mode="wait" initial={false}>
                                <motion.img
                                  key={activePhoto.src}
                                  src={activePhoto.src}
                                  alt={activePhoto.caption}
                                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                                  transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
                                  className={`relative z-10 w-full h-full ${
                                    activePhoto.isDocument ? 'object-contain p-2' : 'object-contain p-1'
                                  } transition-transform duration-300 group-hover:scale-[1.02]`}
                                />
                              </AnimatePresence>
                              <span
                                aria-hidden="true"
                                className="absolute right-2.5 bottom-2.5 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-[8px] bg-slate-950/65 text-white text-[10px] font-medium backdrop-blur-md opacity-85 group-hover:opacity-100 transition-opacity"
                              >
                                <Maximize2 className="w-3 h-3" />
                                <span>{lang === 'en' ? 'Expand' : 'Perbesar'}</span>
                              </span>
                              {photos.length > 1 && (
                                <span
                                  aria-hidden="true"
                                  className="absolute left-2.5 bottom-2.5 z-20 px-2 py-0.5 rounded-[7px] bg-slate-950/65 text-white text-[10px] font-mono tabular-nums backdrop-blur-md"
                                >
                                  {selectedIdx + 1}/{photos.length}
                                </span>
                              )}
                            </button>

                            <div className="px-3.5 py-2.5 border-t border-slate-200/50 dark:border-white/10">
                              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                                {activePhoto.caption}
                              </p>
                              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                                {activePhoto.context}
                              </p>
                            </div>
                          </div>

                          {photos.length > 1 && (
                            <div
                              className={`grid gap-1.5 ${
                                photos.length >= 4
                                  ? 'grid-cols-3 sm:grid-cols-6'
                                  : 'grid-cols-2 max-w-[200px]'
                              }`}
                            >
                              {photos.map((photo, pIdx) => {
                                const isSelected = pIdx === selectedIdx;
                                return (
                                  <button
                                    key={photo.src}
                                    type="button"
                                    onClick={() =>
                                      setOrgPhotoIndices((prev) => ({ ...prev, [idx]: pIdx }))
                                    }
                                    aria-label={photo.caption}
                                    aria-pressed={isSelected}
                                    className={`relative aspect-[4/3] rounded-[9px] overflow-hidden cursor-pointer transition-all duration-200 ${
                                      photo.isDocument ? 'bg-white' : 'bg-slate-900/80'
                                    } ${
                                      isSelected
                                        ? 'ring-2 ring-sky-500 dark:ring-sky-400 opacity-100 shadow-sm'
                                        : 'opacity-65 hover:opacity-100 ring-1 ring-slate-200/70 dark:ring-white/10'
                                    }`}
                                  >
                                    <img
                                      src={photo.src}
                                      alt={photo.caption}
                                      loading="lazy"
                                      className={`w-full h-full ${
                                        photo.isDocument ? 'object-contain p-0.5' : 'object-cover'
                                      }`}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {prog.linkedProjectId && (
                      <div className="pt-2 border-t border-slate-200/50 dark:border-white/10 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setShowOrgTab(false);
                            onDomainChange('all');
                            setActiveModalProjectId(prog.linkedProjectId!);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] ios-nav-item text-xs font-semibold text-sky-700 dark:text-sky-400 cursor-pointer"
                        >
                          <span>
                            {lang === 'en' ? 'Open full project detail' : 'Lihat detail lengkap proyek'}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ) : filteredProjects.length === 0 ? (
          <motion.div
            key="projects-empty-view"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            className="ios-glass rounded-[20px] p-8 text-center"
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.projects.notFound}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedYear('all');
                setSelectedAgency('all');
                setSortBy('year-desc');
                onDomainChange('all');
              }}
              className="mt-3 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 neu-btn-primary rounded-[11px] cursor-pointer"
            >
              {t.projects.resetFilter}
            </button>
          </motion.div>
        ) : viewMode === 'grid' ? (
          /* Balanced 2x2 Grid with Framer Motion popLayout filter transitions */
          <motion.div
            key="projects-grid-view"
            layout
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredProjects.map((project, idx) => {
                const isPulsed = pulsedItemId === project.id;
                return (
                  <motion.article
                    key={project.id}
                    layout="position"
                    id={`project-jump-${project.id}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.94 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : {
                            opacity: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                            y: {
                              duration: 0.28,
                              delay: Math.min(idx * 0.04, 0.16),
                              ease: [0.22, 1, 0.36, 1],
                            },
                            scale: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
                            layout: { type: 'spring', stiffness: 380, damping: 32 },
                          }
                    }
                    onClick={() => setActiveModalProjectId(project.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveModalProjectId(project.id);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={project.title}
                    className={`group ios-glass ios-glass-card rounded-[20px] overflow-hidden flex flex-col justify-between cursor-pointer scroll-mt-28 ${
                      isPulsed ? 'ring-2 ring-sky-500/45' : ''
                    }`}
                  >
                    <div>
                      <div className="h-32 overflow-hidden relative bg-slate-100 dark:bg-[#0B121C]">
                        {project.evidencePhotos && project.evidencePhotos.length > 0 ? (
                          <img
                            src={project.evidencePhotos[0].src}
                            alt={project.evidencePhotos[0].caption}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full ${
                              project.evidencePhotos[0].isMap
                                ? 'object-cover object-left-top bg-white'
                                : 'object-cover'
                            } group-hover:scale-[1.03] transition-transform duration-200`}
                          />
                        ) : (
                          <ProjectVisual motif={project.visualMotif} compact />
                        )}
                      </div>

                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-sky-700 dark:text-sky-400 truncate">
                            {project.role ? `${project.domainLabel} · ${project.role}` : project.domainLabel}
                          </span>
                          <span className="font-mono tabular-nums shrink-0">{project.year}</span>
                        </div>

                        <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors mt-1.5 leading-snug line-clamp-2">
                          {project.shortTitle}
                        </h2>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                          {getProjectAgency(project)}
                        </p>

                        {project.imageUrl && !failedImageUrls[project.id] ? (
                          <div className="mt-2.5 flex items-start gap-3.5">
                            <p className="flex-1 min-w-0 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                              {project.summary}
                            </p>
                            <div className="w-24 h-20 sm:w-28 sm:h-20 rounded-xl overflow-hidden border border-slate-200/90 dark:border-slate-800 bg-slate-100 dark:bg-[#0B121C] shrink-0 shadow-2xs">
                              <img
                                src={project.imageUrl}
                                alt={project.title}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImageUrls((prev) => ({ ...prev, [project.id]: true }))
                                }
                                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-200"
                              />
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed line-clamp-2">
                            {project.summary}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-5 pb-3.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400 truncate inline-flex items-center gap-1.5">
                        {project.evidencePhotos && project.evidencePhotos.length > 0 ? (
                          <>
                            <Camera className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0" />
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              {project.evidencePhotos.some((p) => p.isMap)
                                ? t.projects.evidenceMapAndPhoto(project.evidencePhotos.length)
                                : t.projects.evidencePhotosOnly(project.evidencePhotos.length)}
                            </span>
                          </>
                        ) : (
                          <span>{project.location}</span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-semibold text-slate-900 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0 transition-colors">
                        <span>{t.projects.detail}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* iOS Settings-Style Grouped Stacked List with Framer Motion popLayout */
          <motion.div
            key="projects-list-view"
            layout
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            className="ios-glass rounded-[20px] p-2.5 space-y-1.5 overflow-hidden"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredProjects.map((project, idx) => {
                const isPulsed = pulsedItemId === project.id;
                return (
                  <motion.button
                    key={project.id}
                    layout="position"
                    id={`project-jump-${project.id}`}
                    type="button"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : {
                            opacity: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                            y: {
                              duration: 0.26,
                              delay: Math.min(idx * 0.035, 0.14),
                              ease: [0.22, 1, 0.36, 1],
                            },
                            scale: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                            layout: { type: 'spring', stiffness: 400, damping: 34 },
                          }
                    }
                    onClick={() => setActiveModalProjectId(project.id)}
                    className={`group w-full text-left px-4 py-3.5 rounded-[14px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer scroll-mt-28 ${
                      isPulsed
                        ? 'neu-tile ring-2 ring-sky-500/45'
                        : 'ios-nav-item'
                    }`}
                  >
                    <div className="min-w-0 flex items-center gap-3.5">
                      <span className="font-mono text-xs text-sky-700 dark:text-sky-400 font-semibold tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      {project.imageUrl && !failedImageUrls[project.id] && (
                        <div className="w-16 h-12 rounded-[10px] overflow-hidden border border-white/70 dark:border-white/10 bg-white/70 dark:bg-slate-900 shrink-0">
                          <img
                            src={project.imageUrl}
                            alt={project.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImageUrls((prev) => ({ ...prev, [project.id]: true }))
                            }
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-200"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-display text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-50 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors truncate">
                          {project.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {[project.role, getProjectAgency(project), project.location]
                            .filter(Boolean)
                            .join(' · ')}{' '}
                          · <span className="font-mono tabular-nums">{project.year}</span>
                        </p>
                        {project.imageUrl && !failedImageUrls[project.id] && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                            {project.summary}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-900 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-sky-400 whitespace-nowrap shrink-0">
                      <span>{t.projects.detail}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Project Lightbox Modal */}
      {activeModalProject && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-md flex items-center justify-center p-4 modal-backdrop-enter"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setActiveModalProjectId(null)}
        >
          <div
            className="ios-glass-modal rounded-[20px] w-full max-w-2xl max-h-[90vh] overflow-y-auto modal-dialog-enter"
            onClick={(e) => e.stopPropagation()}
          >
            {activeModalProject.evidencePhotos && activeModalProject.evidencePhotos.length > 0 ? (
              (() => {
                const currentPhoto =
                  activeModalProject.evidencePhotos[activePhotoIdx] ??
                  activeModalProject.evidencePhotos[0];
                return (
                  <div className="bg-[#090E15]">
                    <div
                      className={`relative overflow-hidden transition-all ${
                        photoZoomed ? 'h-[380px] sm:h-[460px]' : 'h-60 sm:h-72'
                      } ${currentPhoto.isMap ? 'bg-white' : 'bg-[#090E15]'}`}
                    >
                      <img
                        src={currentPhoto.src}
                        alt={currentPhoto.caption}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${
                          currentPhoto.isMap ? 'object-contain p-1.5' : 'object-cover'
                        }`}
                      />

                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <Tooltip
                          content={photoZoomed ? t.projects.zoomOut : t.projects.zoomIn}
                          side="bottom"
                        >
                          <button
                            type="button"
                            onClick={() => setPhotoZoomed((prev) => !prev)}
                            aria-label={photoZoomed ? t.projects.zoomOut : t.projects.zoomIn}
                            className="w-9 h-9 rounded-xl bg-black/65 hover:bg-black/85 border border-white/15 hover:border-sky-400/60 hover:-translate-y-0.5 active:scale-[0.97] text-white flex items-center justify-center cursor-pointer"
                          >
                            {photoZoomed ? (
                              <Minimize2 className="w-4 h-4" />
                            ) : (
                              <Maximize2 className="w-4 h-4" />
                            )}
                          </button>
                        </Tooltip>
                        <Tooltip content={t.projects.closeDetail} shortcut="Esc" side="bottom">
                          <button
                            type="button"
                            onClick={() => setActiveModalProjectId(null)}
                            aria-label={t.projects.closeDetail}
                            className="w-9 h-9 rounded-xl bg-black/65 hover:bg-black/85 border border-white/15 hover:border-sky-400/60 hover:-translate-y-0.5 active:scale-[0.97] text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </Tooltip>
                      </div>
                    </div>

                    <div className="px-4 py-3 bg-[#0A1019] border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {currentPhoto.caption}
                        </p>
                        {(() => {
                          const metaParts = [
                            currentPhoto.coords || currentPhoto.locationDetail,
                            currentPhoto.altitude,
                            currentPhoto.date,
                          ].filter(Boolean);
                          return metaParts.length > 0 ? (
                            <p className="text-[11px] font-mono tabular-nums text-slate-400 truncate mt-0.5">
                              {metaParts.join(' · ')}
                            </p>
                          ) : null;
                        })()}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 overflow-x-auto">
                        {activeModalProject.evidencePhotos.map((photo, pIdx) => (
                          <button
                            key={photo.src}
                            type="button"
                            onClick={() => setActivePhotoIdx(pIdx)}
                            title={photo.caption}
                            aria-label={photo.caption}
                            className={`w-12 h-8 rounded-md overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                              photo.isMap ? 'bg-white' : 'bg-slate-900'
                            } ${
                              pIdx === activePhotoIdx
                                ? 'border-sky-400 opacity-100'
                                : 'border-transparent opacity-55 hover:opacity-90'
                            }`}
                          >
                            <img
                              src={photo.src}
                              alt={photo.caption}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full ${
                                photo.isMap ? 'object-contain' : 'object-cover'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="relative h-36 overflow-hidden">
                <ProjectVisual motif={activeModalProject.visualMotif} />
                <Tooltip content={t.projects.closeDetail} shortcut="Esc" side="left">
                  <button
                    type="button"
                    onClick={() => setActiveModalProjectId(null)}
                    aria-label={t.projects.closeDetail}
                    className="absolute top-3 right-3 w-9 h-9 rounded-xl neu-btn flex items-center justify-center text-slate-900 dark:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </Tooltip>
              </div>
            )}

            <div className="p-6">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-sky-700 dark:text-sky-400">
                  {activeModalProject.domainLabel}
                </span>{' '}
                · <span className="font-mono tabular-nums">{activeModalProject.year}</span> ·{' '}
                {activeModalProject.location}
              </p>

              <h3
                id="project-modal-title"
                className="font-display text-xl font-bold text-slate-900 dark:text-slate-50 mt-1.5 leading-snug"
              >
                {activeModalProject.title}
              </h3>

              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                {[
                  activeModalProject.role,
                  activeModalProject.courseOrContext,
                  activeModalProject.fundingAgency
                    ? `${t.projects.fundingAgencyLabel}: ${activeModalProject.fundingAgency}`
                    : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>

              {activeModalProject.imageUrl && !failedImageUrls[activeModalProject.id] && (
                <div className="mt-4 p-3.5 rounded-xl bg-slate-50/90 dark:bg-[#0B121C] border border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-start gap-4">
                  <div className="w-full sm:w-44 h-32 rounded-lg overflow-hidden border border-slate-200/90 dark:border-slate-800 bg-slate-100 dark:bg-[#090E15] shrink-0">
                    <img
                      src={activeModalProject.imageUrl}
                      alt={activeModalProject.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImageUrls((prev) => ({
                          ...prev,
                          [activeModalProject.id]: true,
                        }))
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="flex-1 min-w-0 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeModalProject.summary}
                  </p>
                </div>
              )}

              <ul className="mt-4 space-y-2">
                {activeModalProject.details.map((detail, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500 pt-0.5 tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 px-4 py-3 rounded-[14px] ios-grouped-inset">
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {t.projects.keyImpact}
                </p>
                <p className="text-sm text-slate-900 dark:text-slate-100 mt-0.5">
                  {activeModalProject.impact}
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  {t.projects.skillsLabel}
                </span>
                {activeModalProject.appliedSkills.map((skill, idx) => (
                  <span key={skill} className="inline-flex items-center gap-3">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        /
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModalProjectId(null);
                        onJumpToSkill(skill);
                      }}
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 -mx-1.5 rounded-[7px] ios-nav-item font-semibold text-sky-700 dark:text-sky-400 cursor-pointer"
                    >
                      <span>{skill}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setActiveModalProjectId(
                      projects[(activeModalIndex - 1 + projects.length) % projects.length].id
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] neu-btn font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.projects.prev}</span>
                </button>
                <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                  {activeModalIndex + 1} / {projects.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveModalProjectId(projects[(activeModalIndex + 1) % projects.length].id)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] neu-btn font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                >
                  <span>{t.projects.next}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Organization Documentation Full-Resolution Lightbox */}
      {orgLightbox && (() => {
        const prog = org.programs[orgLightbox.progIdx];
        const photos = prog?.photos ?? [];
        const currentPhoto = photos[orgLightbox.photoIdx];
        if (!prog || !currentPhoto) return null;
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={currentPhoto.caption}
            onClick={() => setOrgLightbox(null)}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 modal-backdrop-enter"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="ios-glass-modal rounded-[22px] max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden modal-dialog-enter"
            >
              <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-sky-700 dark:text-sky-400 truncate">
                      {prog.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {orgLightbox.photoIdx + 1}/{photos.length}
                    </span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate mt-0.5">
                    {currentPhoto.caption}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setOrgLightbox(null)}
                  aria-label={t.projects.closeDetail}
                  className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative flex-1 min-h-0 bg-slate-950/90 flex items-center justify-center p-3 sm:p-5 overflow-hidden">
                <img
                  src={currentPhoto.src}
                  alt={currentPhoto.caption}
                  className="max-h-[60vh] max-w-full w-auto h-auto object-contain rounded-[10px] shadow-2xl"
                />

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setOrgLightbox((prev) =>
                          prev
                            ? {
                                ...prev,
                                photoIdx: (prev.photoIdx - 1 + photos.length) % photos.length,
                              }
                            : null
                        )
                      }
                      aria-label={t.projects.prev}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-[11px] bg-white/85 dark:bg-slate-900/85 text-slate-900 dark:text-white border border-white/60 dark:border-white/15 backdrop-blur-md shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOrgLightbox((prev) =>
                          prev ? { ...prev, photoIdx: (prev.photoIdx + 1) % photos.length } : null
                        )
                      }
                      aria-label={t.projects.next}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-[11px] bg-white/85 dark:bg-slate-900/85 text-slate-900 dark:text-white border border-white/60 dark:border-white/15 backdrop-blur-md shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200/60 dark:border-white/10 space-y-3">
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {currentPhoto.context}
                </p>

                {photos.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                    {photos.map((photo, pIdx) => {
                      const isSelected = pIdx === orgLightbox.photoIdx;
                      return (
                        <button
                          key={photo.src}
                          type="button"
                          onClick={() => {
                            setOrgLightbox((prev) => (prev ? { ...prev, photoIdx: pIdx } : null));
                            setOrgPhotoIndices((prev) => ({
                              ...prev,
                              [orgLightbox.progIdx]: pIdx,
                            }));
                          }}
                          aria-label={photo.caption}
                          className={`relative w-16 h-12 rounded-[9px] overflow-hidden shrink-0 cursor-pointer transition-all ${
                            photo.isDocument ? 'bg-white' : 'bg-slate-900'
                          } ${
                            isSelected
                              ? 'ring-2 ring-sky-500 dark:ring-sky-400 opacity-100'
                              : 'opacity-55 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={photo.src}
                            alt={photo.caption}
                            className={`w-full h-full ${
                              photo.isDocument ? 'object-contain p-0.5' : 'object-cover'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
