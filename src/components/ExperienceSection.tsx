import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  ArrowDownUp,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';
import { ExperienceDomain, ExperienceItem } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';
import { InstitutionLogo } from './InstitutionLogo';
import { ReadingTimeBadge } from './ReadingTimeBadge';
import { QuickJumpMenu, QuickJumpOption } from './QuickJumpMenu';
import { Tooltip } from './Tooltip';

interface ExperienceSectionProps {
  activeDomain: ExperienceDomain;
  onDomainChange: (domain: ExperienceDomain) => void;
  selectedExperienceId: string;
  onSelectExperience: (id: string) => void;
  onJumpToSkill: (skillName: string) => void;
}

export function ExperienceSection({
  activeDomain,
  onDomainChange,
  selectedExperienceId,
  onSelectExperience,
  onJumpToSkill,
}: ExperienceSectionProps) {
  const { lang, data, t } = useLanguage();
  const experiences = data.experiences;
  const prefersReducedMotion = useReducedMotion();

  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [focusedTaskIdx, setFocusedTaskIdx] = useState<number | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const detailPanelRef = useRef<HTMLDivElement>(null);

  const domainFilters: { id: ExperienceDomain; label: string }[] = [
    { id: 'all', label: t.experience.filters.all(experiences.length) },
    { id: 'hse', label: t.experience.filters.hse },
    { id: 'water', label: t.experience.filters.water },
    { id: 'environment', label: t.experience.filters.environment },
    { id: 'academic', label: t.experience.filters.academic },
  ];

  const filteredExperiences = useMemo(() => {
    const base =
      activeDomain === 'all'
        ? [...experiences]
        : experiences.filter((item) => item.domain === activeDomain);
    return sortOrder === 'newest' ? base : base.reverse();
  }, [experiences, activeDomain, sortOrder]);

  useEffect(() => {
    if (
      filteredExperiences.length > 0 &&
      !filteredExperiences.some((item) => item.id === selectedExperienceId)
    ) {
      onSelectExperience(filteredExperiences[0].id);
    }
  }, [filteredExperiences, selectedExperienceId, onSelectExperience]);

  useEffect(() => {
    setFocusedTaskIdx(null);
    setActivePhotoIdx(0);
    setLightboxOpen(false);
  }, [selectedExperienceId]);

  const activeIndex = Math.max(
    0,
    filteredExperiences.findIndex((item) => item.id === selectedExperienceId)
  );
  const activeExperience: ExperienceItem =
    filteredExperiences[activeIndex] ?? experiences[0];

  const activePhotos = activeExperience.documentationPhotos ?? [];
  const safePhotoIdx =
    activePhotos.length > 0 ? Math.min(activePhotoIdx, activePhotos.length - 1) : 0;
  const activePhoto = activePhotos[safePhotoIdx] ?? null;

  const handlePhotoStep = (delta: number) => {
    if (activePhotos.length <= 1) return;
    setActivePhotoIdx((prev) => (prev + delta + activePhotos.length) % activePhotos.length);
  };

  useEffect(() => {
    if (!lightboxOpen || activePhotos.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowLeft') {
        setActivePhotoIdx((prev) => (prev - 1 + activePhotos.length) % activePhotos.length);
      } else if (e.key === 'ArrowRight') {
        setActivePhotoIdx((prev) => (prev + 1) % activePhotos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, activePhotos.length]);

  const handleStep = (delta: number) => {
    if (filteredExperiences.length <= 1) return;
    const nextIdx = (activeIndex + delta + filteredExperiences.length) % filteredExperiences.length;
    onSelectExperience(filteredExperiences[nextIdx].id);
  };

  const quickJumpItems = useMemo<QuickJumpOption[]>(
    () =>
      experiences.map((exp) => ({
        id: exp.id,
        label: exp.organization,
        sublabel: `${exp.role} · ${exp.period}`,
        group: t.quickJump.groupExperience,
        badge: exp.isCurrent ? t.experience.active : undefined,
      })),
    [experiences, t]
  );

  const handleQuickJump = (expId: string) => {
    if (
      activeDomain !== 'all' &&
      !filteredExperiences.some((item) => item.id === expId)
    ) {
      onDomainChange('all');
    }
    onSelectExperience(expId);
    window.requestAnimationFrame(() => {
      detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const readingTexts = useMemo(
    () =>
      filteredExperiences.flatMap((exp) => [
        exp.role,
        exp.organization,
        exp.summary,
        exp.keyDeliverable,
        ...exp.responsibilities,
      ]),
    [filteredExperiences]
  );

  const progressPct =
    filteredExperiences.length > 0
      ? Math.round(((activeIndex + 1) / filteredExperiences.length) * 100)
      : 100;

  return (
    <section className="space-y-5">
      {/* Compact Single-Row Header + Quick-Jump + Filters */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-4 border-b border-white/60 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-900 dark:text-slate-50">
            {t.experience.title}
          </h1>
          <ReadingTimeBadge texts={readingTexts} />
          <QuickJumpMenu
            items={quickJumpItems}
            activeId={activeExperience.id}
            onSelect={handleQuickJump}
            triggerPrefix={t.quickJump.label}
            ariaLabel={t.quickJump.experienceAria}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LayoutGroup id="experience-domain-tabs">
            <div
              role="tablist"
              aria-label={t.experience.title}
              className="flex flex-wrap items-center gap-1 p-1 neu-well rounded-[12px]"
            >
              {domainFilters.map((tab) => {
                const isSelected = activeDomain === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onDomainChange(tab.id)}
                    className={`relative px-2.5 py-1 text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'text-slate-950 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="experience-domain-pill"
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

          <Tooltip
            content={
              sortOrder === 'newest'
                ? lang === 'en'
                  ? 'Sort oldest first'
                  : 'Urutkan dari terlama'
                : lang === 'en'
                ? 'Sort newest first'
                : 'Urutkan dari terbaru'
            }
            side="bottom"
          >
            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 neu-btn rounded-[11px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowDownUp className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>{sortOrder === 'newest' ? t.experience.newest : t.experience.oldest}</span>
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Side-by-Side Master-Detail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left List of Interactive Experience Entry Cards (iOS Grouped List) */}
        <LayoutGroup id="experience-list-items">
          <motion.div
            layout
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 420, damping: 36 }
            }
            className="xl:col-span-5 ios-glass rounded-[20px] p-2.5 space-y-1.5 relative overflow-hidden"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredExperiences.map((exp, index) => {
                const isActive = exp.id === activeExperience.id;
                return (
                  <motion.button
                    key={exp.id}
                    layout="position"
                    type="button"
                    onClick={() => onSelectExperience(exp.id)}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : {
                            opacity: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                            y: {
                              duration: 0.26,
                              delay: Math.min(index * 0.035, 0.14),
                              ease: [0.22, 1, 0.36, 1],
                            },
                            scale: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                            layout: { type: 'spring', stiffness: 420, damping: 34 },
                          }
                    }
                    className={`group relative w-full text-left px-3.5 py-3.5 rounded-[14px] cursor-pointer flex items-center justify-between gap-3 ${
                      isActive
                        ? 'neu-tile ring-1 ring-sky-500/45 dark:ring-sky-400/50'
                        : 'ios-nav-item'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="experience-active-rail"
                        aria-hidden="true"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : { type: 'spring', stiffness: 460, damping: 34 }
                        }
                        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full bg-gradient-to-b from-sky-500 to-cyan-400 dark:from-sky-400 dark:to-cyan-300 pointer-events-none"
                      />
                    )}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="transition-transform duration-200 group-hover:scale-105 shrink-0">
                        <InstitutionLogo
                          src={exp.logo.src}
                          darkSrc={exp.logo.darkSrc}
                          alt={`Logo ${exp.organization}`}
                          size="sm"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                            <span
                              className={isActive ? 'text-sky-700 dark:text-sky-400 font-semibold' : ''}
                            >
                              0{index + 1}
                            </span>
                            <span aria-hidden="true">/</span>
                            <span>{exp.period}</span>
                          </span>

                          {(exp.isCurrent ||
                            (exp.documentationPhotos && exp.documentationPhotos.length > 0)) && (
                            <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-sans font-semibold">
                              {exp.isCurrent && (
                                <span className="status-pill status-pill-emerald !py-0.5 !px-2 !text-[10px]">
                                  <span
                                    className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{t.experience.active}</span>
                                </span>
                              )}
                              {exp.documentationPhotos && exp.documentationPhotos.length > 0 && (
                                <span className="status-pill status-pill-sky !py-0.5 !px-2 !text-[10px]">
                                  <Camera className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                  <span>{t.experience.photoCount(exp.documentationPhotos.length)}</span>
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                        <h2
                          className={`font-display text-sm sm:text-[15px] font-bold mt-0.5 truncate transition-colors ${
                            isActive
                              ? 'text-slate-950 dark:text-white'
                              : 'text-slate-800 dark:text-slate-100 group-hover:text-slate-950 dark:group-hover:text-white'
                          }`}
                        >
                          {exp.role}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {exp.organization} · {exp.location}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isActive
                          ? 'text-slate-900 dark:text-sky-400 translate-x-0.5'
                          : 'text-slate-400 dark:text-slate-600 group-hover:text-sky-700 dark:group-hover:text-sky-400'
                      }`}
                    />
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </LayoutGroup>

        {/* Right Crisp Animated Detail Panel */}
        <div
          ref={detailPanelRef}
          id="experience-detail-panel"
          className="xl:col-span-7 ios-glass widget-lift-card rounded-[20px] overflow-hidden transition-colors duration-200 scroll-mt-24"
        >
          {/* Interactive Progress Hairline */}
          <div className="h-[3px] w-full bg-white/50 dark:bg-white/10" aria-hidden="true">
            <motion.div
              className="h-full bg-slate-900 dark:bg-sky-400"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { type: 'spring', stiffness: 320, damping: 32 }
              }
            />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${activeExperience.id}-${activeExperience.role}`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.99 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              }
              className="p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <div>
                  <span className="font-semibold text-sky-700 dark:text-sky-400">
                    {activeExperience.domainLabel}
                  </span>{' '}
                  <span aria-hidden="true">·</span> {t.experience.typeLabel[activeExperience.type]}{' '}
                  <span aria-hidden="true">·</span> {activeExperience.location}
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                    {activeExperience.period}
                  </span>
                  {filteredExperiences.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <Tooltip content={t.experience.prev} side="top">
                        <button
                          type="button"
                          onClick={() => handleStep(-1)}
                          aria-label={t.experience.prev}
                          className="w-7 h-7 rounded-[9px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                      </Tooltip>
                      <span className="text-[11px] font-mono tabular-nums px-1 text-slate-500 dark:text-slate-400">
                        {activeIndex + 1}/{filteredExperiences.length}
                      </span>
                      <Tooltip content={t.experience.next} side="top">
                        <button
                          type="button"
                          onClick={() => handleStep(1)}
                          aria-label={t.experience.next}
                          className="w-7 h-7 rounded-[9px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </Tooltip>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3.5">
                <InstitutionLogo
                  src={activeExperience.logo.src}
                  darkSrc={activeExperience.logo.darkSrc}
                  alt={`Logo ${activeExperience.organization}`}
                  size="lg"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-bold tracking-[-0.015em] text-slate-900 dark:text-slate-50 leading-tight">
                    {activeExperience.role}
                  </h2>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mt-0.5">
                    {activeExperience.organization}
                  </p>
                </div>
              </div>

              <div className="mt-4 px-4 py-3 rounded-[14px] ios-grouped-inset flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                  {t.experience.keyDeliverable}
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {activeExperience.keyDeliverable}
                </span>
              </div>

              <ul className="mt-4 space-y-1.5">
                {activeExperience.responsibilities.map((item, idx) => {
                  const isHighlighted = focusedTaskIdx === idx;
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => setFocusedTaskIdx(isHighlighted ? null : idx)}
                        className={`w-full text-left flex items-start gap-2.5 px-3 py-2 -mx-3 rounded-[12px] text-sm leading-relaxed cursor-pointer ${
                          isHighlighted
                            ? 'ios-grouped-inset text-slate-950 dark:text-white font-medium'
                            : 'ios-nav-item text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {isHighlighted ? (
                          <CheckCircle2 className="w-4 h-4 text-sky-700 dark:text-sky-400 mt-0.5 shrink-0" />
                        ) : (
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500 pt-0.5 tabular-nums shrink-0">
                            0{idx + 1}.
                          </span>
                        )}
                        <span>{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {activePhotos.length > 0 && activePhoto && (
                <div className="mt-5 pt-4 border-t border-slate-200/60 dark:border-white/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Camera
                        className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {t.experience.documentationTitle}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span className="text-xs font-medium text-sky-700 dark:text-sky-400 truncate">
                        {activePhoto.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {activePhotos.length > 1 && (
                        <>
                          <Tooltip content={t.experience.prevPhoto} side="top">
                            <button
                              type="button"
                              onClick={() => handlePhotoStep(-1)}
                              aria-label={t.experience.prevPhoto}
                              className="w-7 h-7 rounded-[9px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                          </Tooltip>
                          <span className="text-[11px] font-mono tabular-nums px-1 text-slate-500 dark:text-slate-400">
                            {safePhotoIdx + 1}/{activePhotos.length}
                          </span>
                          <Tooltip content={t.experience.nextPhoto} side="top">
                            <button
                              type="button"
                              onClick={() => handlePhotoStep(1)}
                              aria-label={t.experience.nextPhoto}
                              className="w-7 h-7 rounded-[9px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </Tooltip>
                        </>
                      )}
                      <Tooltip content={t.experience.expandPhoto} side="top">
                        <button
                          type="button"
                          onClick={() => setLightboxOpen(true)}
                          aria-label={t.experience.expandPhoto}
                          className="w-7 h-7 rounded-[9px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  {/* Interactive Featured Viewer (uncropped contain over ambient backdrop for clear document legibility) */}
                  <div className="rounded-[16px] overflow-hidden ios-grouped-inset border border-white/60 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label={`${t.experience.expandPhoto}: ${activePhoto.caption}`}
                      className="group relative block w-full aspect-[16/10] bg-slate-900/90 overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                    >
                      <img
                        src={activePhoto.src}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35 pointer-events-none select-none"
                      />
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={activePhoto.src}
                          src={activePhoto.src}
                          alt={activePhoto.caption}
                          initial={{ opacity: 0, scale: 0.985 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.985 }}
                          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                          className="relative z-10 w-full h-full object-contain p-1.5 sm:p-2 transition-transform duration-300 group-hover:scale-[1.015]"
                        />
                      </AnimatePresence>
                      <span
                        aria-hidden="true"
                        className="absolute right-2.5 bottom-2.5 z-20 inline-flex items-center gap-1 px-2 py-1 rounded-[9px] bg-slate-950/65 text-white text-[11px] font-medium backdrop-blur-md opacity-85 group-hover:opacity-100 transition-opacity"
                      >
                        <Maximize2 className="w-3 h-3" />
                        <span>{t.experience.expandPhoto}</span>
                      </span>
                    </button>

                    <div className="px-4 py-3 border-t border-slate-200/50 dark:border-white/10">
                      <p className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                        {activePhoto.caption}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {activePhoto.context}
                      </p>
                    </div>
                  </div>

                  {/* Thumbnail Selector Strip */}
                  {activePhotos.length > 1 && (
                    <div
                      className={`grid gap-2 ${
                        activePhotos.length === 4 || activePhotos.length === 8
                          ? 'grid-cols-4'
                          : 'grid-cols-5'
                      }`}
                    >
                      {activePhotos.map((photo, idx) => {
                        const isSelected = idx === safePhotoIdx;
                        return (
                          <button
                            key={photo.src}
                            type="button"
                            onClick={() => setActivePhotoIdx(idx)}
                            aria-label={photo.caption}
                            aria-pressed={isSelected}
                            className={`relative aspect-[4/3] rounded-[10px] overflow-hidden cursor-pointer transition-all duration-200 ${
                              isSelected
                                ? 'ring-2 ring-sky-500 dark:ring-sky-400 opacity-100 shadow-sm scale-[1.01]'
                                : 'opacity-65 hover:opacity-100 ring-1 ring-slate-200/70 dark:ring-white/10'
                            }`}
                          >
                            <img
                              src={photo.src}
                              alt={photo.caption}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-slate-950/65 text-[10px] font-mono tabular-nums text-white leading-none"
                            >
                              {idx + 1}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-slate-200/60 dark:border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  {t.experience.competencies}
                </span>
                {activeExperience.appliedSkills.map((skill, idx) => (
                  <span key={skill} className="inline-flex items-center gap-3">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        /
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onJumpToSkill(skill)}
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 -mx-1.5 rounded-[7px] ios-nav-item font-semibold text-sky-700 dark:text-sky-400 cursor-pointer"
                    >
                      <span>{skill}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Full-Resolution Documentation Lightbox */}
      <AnimatePresence>
        {lightboxOpen && activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={() => setLightboxOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.caption}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 6 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="ios-glass-modal rounded-[22px] max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">
                      {activePhoto.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{activeExperience.organization}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {safePhotoIdx + 1}/{activePhotos.length}
                    </span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate mt-0.5">
                    {activePhoto.caption}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label={t.experience.closePreview}
                  className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative flex-1 min-h-0 bg-slate-950/90 flex items-center justify-center p-3 sm:p-5 overflow-hidden">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.caption}
                  className="max-h-[60vh] max-w-full w-auto h-auto object-contain rounded-[10px] shadow-2xl"
                />

                {activePhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handlePhotoStep(-1)}
                      aria-label={t.experience.prevPhoto}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-[11px] bg-white/85 dark:bg-slate-900/85 text-slate-900 dark:text-white border border-white/60 dark:border-white/15 backdrop-blur-md shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePhotoStep(1)}
                      aria-label={t.experience.nextPhoto}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-[11px] bg-white/85 dark:bg-slate-900/85 text-slate-900 dark:text-white border border-white/60 dark:border-white/15 backdrop-blur-md shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200/60 dark:border-white/10 space-y-3">
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activePhoto.context}
                </p>

                {activePhotos.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                    {activePhotos.map((photo, idx) => {
                      const isSelected = idx === safePhotoIdx;
                      return (
                        <button
                          key={photo.src}
                          type="button"
                          onClick={() => setActivePhotoIdx(idx)}
                          aria-label={photo.caption}
                          className={`relative w-16 h-12 rounded-[9px] overflow-hidden shrink-0 cursor-pointer transition-all ${
                            isSelected
                              ? 'ring-2 ring-sky-500 dark:ring-sky-400 opacity-100'
                              : 'opacity-55 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={photo.src}
                            alt={photo.caption}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
