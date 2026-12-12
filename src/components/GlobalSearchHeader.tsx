import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Briefcase,
  CornerDownLeft,
  FolderKanban,
  Globe,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useToast } from '../context/ToastContext';
import { PortalTab } from './Sidebar';
import { QuickJumpMenu, QuickJumpOption } from './QuickJumpMenu';
import { Tooltip } from './Tooltip';

export type SearchResultType =
  | 'experience'
  | 'project'
  | 'organization'
  | 'certification'
  | 'coursework'
  | 'skill';

export interface GlobalSearchResult {
  id: string;
  type: SearchResultType;
  typeLabel: string;
  title: string;
  subtitle: string;
  targetId: string;
  semester?: number;
  searchBlob: string;
}

export interface HeaderQuickJumpConfig {
  items: QuickJumpOption[];
  activeId?: string | null;
  ariaLabel: string;
  onSelect: (id: string) => void;
}

interface GlobalSearchHeaderProps {
  activeTab: PortalTab;
  isTransitioning: boolean;
  quickJump?: HeaderQuickJumpConfig | null;
  desktopSidebarOpen?: boolean;
  onToggleDesktopSidebar?: () => void;
  onSelectExperience: (expId: string) => void;
  onSelectProject: (projId: string) => void;
  onSelectOrganization: () => void;
  onSelectCertification: () => void;
  onSelectCoursework: (courseName: string, semester: number) => void;
  onSelectSkill: (skillName: string) => void;
}

export function GlobalSearchHeader({
  activeTab,
  isTransitioning,
  quickJump,
  desktopSidebarOpen = true,
  onToggleDesktopSidebar,
  onSelectExperience,
  onSelectProject,
  onSelectOrganization,
  onSelectCertification,
  onSelectCoursework,
  onSelectSkill,
}: GlobalSearchHeaderProps) {
  const { lang, setLang, data, t } = useLanguage();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScrollMetrics = () => {
      rafId = null;
      const docEl = document.documentElement;
      const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
      const currentY = window.scrollY;
      const nextProgress = maxScroll > 2 ? Math.min(1, Math.max(0, currentY / maxScroll)) : 0;
      setScrollProgress(nextProgress);
      setIsScrolled(currentY > 85);
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScrollMetrics);
    };

    updateScrollMetrics();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => scheduleUpdate())
        : null;
    if (resizeObserver) {
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, [activeTab, isTransitioning]);

  const quickKeywords =
    lang === 'en'
      ? ['QGIS', 'HSE', 'Landslide', 'Water Treatment', 'SIMPEL', 'Mayapada']
      : ['QGIS', 'K3/HSE', 'Longsor', 'Water Treatment', 'SIMPEL', 'Mayapada'];

  const allItems = useMemo<GlobalSearchResult[]>(() => {
    const expItems: GlobalSearchResult[] = data.experiences.map((exp) => ({
      id: `exp-${exp.id}`,
      type: 'experience',
      typeLabel: t.header.types.experience,
      title: exp.role,
      subtitle: `${exp.organization} · ${exp.period}`,
      targetId: exp.id,
      searchBlob: [
        exp.role,
        exp.organization,
        exp.domainLabel,
        exp.location,
        exp.period,
        exp.summary,
        exp.keyDeliverable,
        ...exp.responsibilities,
        ...exp.appliedSkills,
      ]
        .join(' ')
        .toLowerCase(),
    }));

    const projItems: GlobalSearchResult[] = data.projects.map((proj) => ({
      id: `proj-${proj.id}`,
      type: 'project',
      typeLabel: t.header.types.project,
      title: proj.title,
      subtitle: `${proj.domainLabel} · ${proj.location} (${proj.year})`,
      targetId: proj.id,
      searchBlob: [
        proj.title,
        proj.shortTitle,
        proj.courseOrContext,
        proj.role,
        proj.domainLabel,
        proj.location,
        proj.year,
        proj.summary,
        proj.impact,
        ...proj.details,
        ...proj.appliedSkills,
      ]
        .join(' ')
        .toLowerCase(),
    }));

    const orgItems: GlobalSearchResult[] = data.organizations.flatMap((org) =>
      org.programs.map((prog) => ({
        id: `org-${prog.name}`,
        type: 'organization' as const,
        typeLabel: t.header.types.organization,
        title: prog.name,
        subtitle: [prog.role, org.organization].filter(Boolean).join(' · '),
        targetId: org.id,
        searchBlob: [org.organization, org.institution, prog.name, prog.role, prog.focus, prog.year]
          .join(' ')
          .toLowerCase(),
      }))
    );

    const certItems: GlobalSearchResult[] = data.certifications.map((cert) => ({
      id: `cert-${cert.id}`,
      type: 'certification',
      typeLabel: t.header.types.certification,
      title: cert.title,
      subtitle: `${cert.issuer} · ${cert.date}`,
      targetId: cert.id,
      searchBlob: [
        cert.title,
        cert.issuer,
        cert.schemeType,
        cert.date,
        cert.summary,
        ...cert.competencyAreas,
        'ipb university pendidikan education ipk gpa 3.52',
      ]
        .join(' ')
        .toLowerCase(),
    }));

    const skillItems: GlobalSearchResult[] = data.skills.map((skill) => ({
      id: `skill-${skill.name}`,
      type: 'skill',
      typeLabel: t.header.types.skill,
      title: skill.name,
      subtitle: `${skill.categoryLabel} · ${skill.description}`,
      targetId: skill.name,
      searchBlob: [skill.name, skill.categoryLabel, skill.description].join(' ').toLowerCase(),
    }));

    const courseworkItems: GlobalSearchResult[] = data.coursework.flatMap((sem) =>
      sem.courses.map((course) => ({
        id: `course-${sem.semester}-${course.code}`,
        type: 'coursework' as const,
        typeLabel: t.header.types.coursework,
        title: course.name,
        subtitle: `IPB University · ${t.certifications.semesterFull(sem.semester)} (${sem.termLabel})`,
        targetId: course.name,
        semester: sem.semester,
        searchBlob: [
          course.name,
          `semester ${sem.semester}`,
          sem.termLabel,
          'mata kuliah coursework ipb',
        ]
          .join(' ')
          .toLowerCase(),
      }))
    );

    return [...expItems, ...projItems, ...skillItems, ...certItems, ...orgItems, ...courseworkItems];
  }, [data, t]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return allItems
      .filter((item) => tokens.every((tok) => item.searchBlob.includes(tok)))
      .slice(0, 8);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        (e.target as HTMLElement | null)?.isContentEditable;

      if (!isTyping && e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectItem = (item: GlobalSearchResult) => {
    setIsOpen(false);
    setQuery('');
    inputRef.current?.blur();

    if (item.type === 'experience') {
      onSelectExperience(item.targetId);
    } else if (item.type === 'project') {
      onSelectProject(item.targetId);
    } else if (item.type === 'organization') {
      onSelectOrganization();
    } else if (item.type === 'certification') {
      onSelectCertification();
    } else if (item.type === 'coursework') {
      onSelectCoursework(item.targetId, item.semester ?? 1);
    } else if (item.type === 'skill') {
      onSelectSkill(item.targetId);
    }
  };

  const renderTypeIcon = (type: SearchResultType) => {
    const cls = 'w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0';
    switch (type) {
      case 'experience':
        return <Briefcase className={cls} aria-hidden="true" />;
      case 'project':
        return <FolderKanban className={cls} aria-hidden="true" />;
      case 'organization':
        return <Users className={cls} aria-hidden="true" />;
      case 'certification':
        return <Award className={cls} aria-hidden="true" />;
      case 'coursework':
        return <BookOpen className={cls} aria-hidden="true" />;
      case 'skill':
        return <Layers className={cls} aria-hidden="true" />;
    }
  };

  const progressPercent = Math.round(scrollProgress * 100);
  const ringRadius = 5.5;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - scrollProgress);

  return (
    <header className="sticky top-12 lg:top-0 z-30 ios-glass-header transition-colors">
      <div className="w-full max-w-[1140px] mx-auto px-3 sm:px-6 lg:px-8 h-[48px] sm:h-[54px] flex items-center justify-between gap-2.5 sm:gap-3">
        {/* Left: Desktop Sidebar Toggle + Section Breadcrumb + Subtle Scroll Progress + Quick-Jump */}
        <div className="hidden md:flex items-center gap-2 min-w-0 text-xs">
          {onToggleDesktopSidebar && (
            <Tooltip
              content={
                desktopSidebarOpen
                  ? lang === 'en'
                    ? 'Hide sidebar'
                    : 'Tutup sidebar'
                  : lang === 'en'
                    ? 'Show sidebar'
                    : 'Buka sidebar'
              }
              shortcut="Ctrl+B"
              side="bottom"
            >
              <button
                type="button"
                onClick={onToggleDesktopSidebar}
                aria-expanded={desktopSidebarOpen}
                aria-label={desktopSidebarOpen ? t.nav.closeSidebar : t.nav.openSidebar}
                className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-[10px] neu-btn text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 shrink-0 mr-1 cursor-pointer active:scale-[0.97]"
              >
                {desktopSidebarOpen ? (
                  <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </Tooltip>
          )}
          <span className="font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {t.header.portal}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            /
          </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
            {t.header.tabs[activeTab]}
          </span>

          {/* Compact Integrated Scroll Progress Ring (visible when scrolling long-form sections) */}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{
              opacity: scrollProgress > 0.015 ? 1 : 0,
              x: scrollProgress > 0.015 ? 0 : -4,
            }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="inline-flex items-center gap-1.5 ml-1 pl-2 border-l border-slate-300/60 dark:border-white/10 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 select-none pointer-events-none"
          >
            <svg className="w-3.5 h-3.5 -rotate-90 shrink-0" viewBox="0 0 14 14" fill="none">
              <circle
                cx="7"
                cy="7"
                r={ringRadius}
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="1.6"
              />
              <circle
                cx="7"
                cy="7"
                r={ringRadius}
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
                className="text-sky-600 dark:text-sky-400 transition-[stroke-dashoffset] duration-100 ease-out"
              />
            </svg>
            <span className="w-[3ch] text-right font-medium text-slate-600 dark:text-slate-300">
              {progressPercent}%
            </span>
          </motion.span>

          {quickJump && isScrolled && (
            <div className="ml-1 pl-2.5 border-l border-slate-200/90 dark:border-slate-800">
              <QuickJumpMenu
                items={quickJump.items}
                activeId={quickJump.activeId}
                onSelect={quickJump.onSelect}
                triggerPrefix={t.quickJump.stickyLabel}
                ariaLabel={quickJump.ariaLabel}
                compact
              />
            </div>
          )}
        </div>

        {/* Right: Global Search Input + Compact ID/EN Switch */}
        <div className="flex items-center gap-2 flex-1 md:flex-none justify-end min-w-0">
          <div ref={containerRef} className="relative flex-1 md:flex-none md:w-[330px] lg:w-[400px]">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onFocus={() => setIsOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIsOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setIsOpen(false);
                    inputRef.current?.blur();
                  } else if (e.key === 'ArrowDown' && results.length > 0) {
                    e.preventDefault();
                    setActiveIdx((prev) => (prev + 1) % results.length);
                  } else if (e.key === 'ArrowUp' && results.length > 0) {
                    e.preventDefault();
                    setActiveIdx((prev) => (prev - 1 + results.length) % results.length);
                  } else if (e.key === 'Enter' && results[activeIdx]) {
                    e.preventDefault();
                    handleSelectItem(results[activeIdx]);
                  }
                }}
                placeholder={t.header.searchPlaceholder}
                aria-label={t.header.searchAria}
                aria-expanded={isOpen}
                aria-autocomplete="list"
                className="w-full pl-9 pr-14 py-2 text-xs sm:text-[13px] ios-input rounded-[12px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
              />

              <div className="absolute right-2 flex items-center gap-1">
                {query ? (
                  <Tooltip content={t.header.clearQuery} side="bottom">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        inputRef.current?.focus();
                      }}
                      aria-label={t.header.clearQuery}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                ) : (
                  <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 bg-white/75 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10 rounded-[6px] pointer-events-none">
                    Ctrl K
                  </kbd>
                )}
              </div>
            </div>

            {/* Search Dropdown Results */}
            {isOpen && (
              <div
                role="listbox"
                aria-label={t.header.searchAria}
                className="absolute right-0 left-0 mt-2 ios-glass-modal rounded-[18px] overflow-hidden z-50"
              >
                {query.trim() === '' ? (
                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Sparkles className="w-3 h-3 text-sky-700 dark:text-sky-400" />
                        {t.header.quickKeywords}
                      </span>
                      <span className="font-mono">{t.header.shortcutHint}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {quickKeywords.map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          onClick={() => {
                            setQuery(kw);
                            inputRef.current?.focus();
                          }}
                          className="px-2.5 py-1 text-xs font-medium rounded-[10px] neu-btn text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          {kw}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : results.length === 0 ? (
                  <div className="p-5 text-center">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {t.header.noResultsTitle(query)}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {t.header.noResultsHint}
                    </p>
                  </div>
                ) : (
                  <div className="p-1.5 max-h-[340px] overflow-y-auto space-y-1">
                    {results.map((item, idx) => {
                      const isFocused = idx === activeIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={isFocused}
                          onMouseEnter={() => setActiveIdx(idx)}
                          onClick={() => handleSelectItem(item)}
                          className={`w-full text-left px-3 py-2.5 rounded-[12px] ios-nav-item flex items-center justify-between gap-3 cursor-pointer ${
                            isFocused
                              ? 'bg-white/80 dark:bg-white/[0.09] border-sky-400/40 dark:border-sky-300/30'
                              : ''
                          }`}
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className="mt-0.5">{renderTypeIcon(item.type)}</div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                                  {item.title}
                                </p>
                                <span className="text-[10px] font-semibold text-sky-700 dark:text-sky-400 shrink-0">
                                  {item.typeLabel}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          {isFocused && (
                            <CornerDownLeft
                              className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Crisp Soft UI ID / EN Version Switcher */}
          <div
            role="group"
            aria-label={t.nav.langGroupLabel}
            className="inline-flex items-center gap-0.5 p-1 rounded-[12px] neu-well shrink-0"
          >
            <Globe
              className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 ml-1.5 mr-0.5 hidden sm:block"
              aria-hidden="true"
            />
            <Tooltip
              content={lang === 'en' ? 'Switch to Bahasa Indonesia' : 'Bahasa Indonesia'}
              side="bottom"
            >
              <button
                type="button"
                onClick={() => {
                  if (lang !== 'id') {
                    setLang('id');
                    toast.info('Bahasa diubah ke Indonesia', 'Seluruh konten & dokumen diperbarui');
                  }
                }}
                aria-pressed={lang === 'id'}
                className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-[8px] active:scale-[0.98] cursor-pointer ${
                  lang === 'id'
                    ? 'neu-thumb text-slate-950 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                ID
              </button>
            </Tooltip>
            <Tooltip
              content={lang === 'en' ? 'English version' : 'Beralih ke Bahasa Inggris'}
              side="bottom"
            >
              <button
                type="button"
                onClick={() => {
                  if (lang !== 'en') {
                    setLang('en');
                    toast.info('Switched to English', 'All sections & documents updated');
                  }
                }}
                aria-pressed={lang === 'en'}
                className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-[8px] active:scale-[0.98] cursor-pointer ${
                  lang === 'en'
                    ? 'neu-thumb text-slate-950 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                EN
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Integrated Bottom-Edge Scroll Progress Bar */}
      <div
        role="progressbar"
        aria-label={t.scrollProgress.ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-slate-200/40 dark:bg-white/[0.06] overflow-hidden"
      >
        <motion.div
          initial={false}
          animate={{
            scaleX: isTransitioning ? 1 : scrollProgress,
            opacity: isTransitioning ? 0.85 : scrollProgress > 0.005 ? 1 : 0,
          }}
          transition={
            isTransitioning
              ? { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0.1, ease: 'linear' }
          }
          className="origin-left h-full w-full bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-400 dark:from-sky-400 dark:via-cyan-300 dark:to-teal-300 shadow-[0_0_8px_rgba(14,165,233,0.45)]"
        />
      </div>
    </header>
  );
}
