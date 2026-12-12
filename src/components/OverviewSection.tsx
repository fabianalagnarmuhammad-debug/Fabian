import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Layers,
  MapPin,
} from 'lucide-react';
import { ExperienceDomain, HERO_PORTRAIT_URL, INSTITUTION_LOGOS } from '../data/portfolioData';
import type { FieldSiteCategory } from '../data/fieldSitesData';
import { useLanguage } from '../i18n/LanguageContext';
import { PortalTab } from './Sidebar';
import { ReadingTimeBadge } from './ReadingTimeBadge';
import { AnimatedCounter } from './AnimatedCounter';
import { Tooltip } from './Tooltip';

/** Tracks whether the initial first-load counter animation on Overview has already completed in this session. */
let hasOverviewCountersAnimated = false;

interface OverviewSectionProps {
  onOpenCv: () => void;
  onNavigateTab: (tab: PortalTab) => void;
  onSelectDomainShortcut: (domain: ExperienceDomain, targetTab: 'experience' | 'projects') => void;
  onJumpToExperience: (expId: string) => void;
  onOpenGallery?: (category?: FieldSiteCategory, initialSrc?: string) => void;
}

export function OverviewSection({
  onOpenCv,
  onNavigateTab,
  onSelectDomainShortcut,
  onJumpToExperience,
  onOpenGallery,
}: OverviewSectionProps) {
  const { lang, data, t } = useLanguage();
  const { profile, heroMetrics, domainPillars, careerMilestones } = data;

  const [animateCountersOnLoad] = useState<boolean>(() => !hasOverviewCountersAnimated);
  const [activePillarId, setActivePillarId] = useState<string>('hse');
  const [milestoneIdx, setMilestoneIdx] = useState<number>(3);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

  useEffect(() => {
    if (!animateCountersOnLoad) return;
    const timer = window.setTimeout(() => {
      hasOverviewCountersAnimated = true;
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [animateCountersOnLoad]);

  const activePillar =
    domainPillars.find((p) => p.id === activePillarId) ?? domainPillars[0];
  const activeMilestone = careerMilestones[milestoneIdx] ?? careerMilestones[0];

  const heroPortraitSrc = HERO_PORTRAIT_URL;

  const gpaNumeric = Number.parseFloat(profile.gpa) || 3.52;

  const portfolioStats = useMemo(() => {
    const totalCourses = data.coursework.reduce((acc, sem) => acc + sem.courses.length, 0);
    const totalSks = data.coursework.reduce(
      (acc, sem) => acc + sem.courses.reduce((s, c) => s + (c.sks || 0), 0),
      0
    );
    const courseSnapCount = data.coursework.reduce(
      (acc, sem) =>
        acc +
        sem.courses.reduce(
          (cs, c) =>
            cs + (c.documents ?? []).reduce((ds, d) => ds + (d.proofSnapshots?.length ?? 0), 0),
          0
        ),
      0
    );
    const expPhotoCount = data.experiences.reduce(
      (acc, e) => acc + (e.documentationPhotos?.length ?? 0),
      0
    );
    const projPhotoCount = data.projects.reduce(
      (acc, p) => acc + (p.evidencePhotos?.length ?? 0),
      0
    );
    const orgPhotoCount = data.organizations.reduce(
      (acc, o) =>
        acc + (o.programs ?? []).reduce((ps, pr) => ps + (pr.photos?.length ?? 0), 0),
      0
    );
    return {
      totalCourses,
      totalSks,
      totalSkills: data.skills.length,
      totalEvidence: courseSnapCount + expPhotoCount + projPhotoCount + orgPhotoCount,
      totalPillars: domainPillars.length,
    };
  }, [data, domainPillars.length]);

  const achievementItems: {
    id: string;
    value: number;
    decimals?: number;
    suffix?: string;
    label: string;
    context: string;
    targetTab: PortalTab;
  }[] = [
    {
      id: 'projects',
      value: data.projects.length,
      label: t.overview.achievements.projectsLabel,
      context: t.overview.achievements.projectsContext,
      targetTab: 'projects',
    },
    {
      id: 'roles',
      value: data.experiences.length,
      label: t.overview.achievements.experienceLabel,
      context: t.overview.achievements.experienceContext,
      targetTab: 'experience',
    },
    {
      id: 'certs',
      value: data.certifications.length,
      label: t.overview.achievements.certLabel,
      context: t.overview.achievements.certContext,
      targetTab: 'certifications',
    },
    {
      id: 'gpa',
      value: gpaNumeric,
      decimals: 2,
      label: t.overview.achievements.gpaLabel,
      context: t.overview.achievements.gpaContext,
      targetTab: 'education',
    },
  ];

  const leftAchievements = achievementItems.slice(0, 2);
  const rightAchievements = achievementItems.slice(2, 4);

  const readingTexts = useMemo(
    () => [
      profile.fullName,
      profile.headlineRole,
      profile.university,
      profile.bio,
      ...heroMetrics.flatMap((m) => [m.value, m.label, m.context]),
      ...domainPillars.flatMap((p) => [p.label, p.detail, p.evidence]),
      ...careerMilestones.flatMap((m) => [m.year, m.tag, ...m.points]),
    ],
    [profile, heroMetrics, domainPillars, careerMilestones]
  );

  const stepMilestone = (delta: number) => {
    setMilestoneIdx((prev) => (prev + delta + careerMilestones.length) % careerMilestones.length);
  };

  return (
    <div className="space-y-5 sm:space-y-6 w-full max-w-full overflow-x-clip">
      {/* Unified Executive Hero: Responsive CSS Grid Identity Header + Layered Portrait Flanked by Key Achievements */}
      <section className="relative overflow-hidden ios-glass rounded-[20px] transition-colors grid grid-cols-1 w-full min-w-0">
        {/* Top Editorial Identity & Actions */}
        <div className="p-4 sm:p-6 lg:p-7 border-b border-white/60 dark:border-white/10 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 sm:pb-3.5 border-b border-slate-200/60 dark:border-white/10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-sky-700 dark:text-sky-400">
              {profile.headlineRole}
            </p>
            <ReadingTimeBadge texts={readingTexts} />
          </div>

          <div className="mt-3.5 sm:mt-4 grid grid-cols-1 xl:grid-cols-12 items-end gap-4 sm:gap-5 min-w-0">
            <div className="xl:col-span-8 min-w-0">
              {(() => {
                const trimmedName = profile.fullName.trim();
                const lastSpace = trimmedName.lastIndexOf(' ');
                const namePrefix = lastSpace > 0 ? trimmedName.slice(0, lastSpace) : '';
                const nameLastWord = lastSpace > 0 ? trimmedName.slice(lastSpace + 1) : trimmedName;
                return (
                  <h1 className="font-display text-[clamp(1.65rem,3vw,2.55rem)] font-bold leading-[1.08] tracking-[-0.028em] text-slate-900 dark:text-slate-50 text-balance [text-shadow:0_1px_1px_rgba(255,255,255,0.75)] dark:[text-shadow:0_2px_10px_rgba(0,0,0,0.45)]">
                    {namePrefix ? `${namePrefix} ` : ''}
                    <span className="whitespace-nowrap">
                      {nameLastWord}
                      <span className="font-display font-semibold text-sky-700 dark:text-sky-400">
                        , {profile.degree}
                      </span>
                    </span>
                  </h1>
                );
              })()}

              <p className="mt-2 text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1 [text-shadow:0_1px_1px_rgba(255,255,255,0.65)] dark:[text-shadow:0_1px_6px_rgba(0,0,0,0.4)]">
                <span>{profile.university}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                  ·
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
                  <span>{profile.shortLocation}</span>
                </span>
              </p>

              <p className="mt-2.5 sm:mt-3 text-[13.5px] sm:text-[14.5px] leading-[1.65] text-slate-700 dark:text-slate-200 max-w-[64ch]">
                {profile.bio}
              </p>
            </div>

            <div className="xl:col-span-4 xl:justify-self-end flex flex-wrap items-center gap-2 sm:gap-2.5 min-w-0">
              <Tooltip
                content={lang === 'en' ? 'Browse work & internship roles' : 'Jelajahi riwayat pengalaman kerja & magang'}
                shortcut="2"
                side="top"
              >
                <button
                  type="button"
                  onClick={() => onNavigateTab('experience')}
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4.5 py-2 sm:py-2.5 text-xs sm:text-[13px] font-semibold text-white dark:text-slate-950 neu-btn-primary rounded-[12px] cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
                >
                  <span>{t.overview.ctaExperience}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </Tooltip>

              <Tooltip
                content={lang === 'en' ? 'Explore GIS, water & field projects' : 'Lihat proyek GIS, air & kegiatan lapangan'}
                shortcut="3"
                side="top"
              >
                <button
                  type="button"
                  onClick={() => onNavigateTab('projects')}
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-slate-100 neu-btn rounded-[12px] cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
                >
                  <span>{t.overview.ctaProjects}</span>
                </button>
              </Tooltip>

              <Tooltip
                content={lang === 'en' ? 'Preview & download CV PDF' : 'Buka pratinjau & unduh CV PDF'}
                side="top"
              >
                <button
                  type="button"
                  onClick={onOpenCv}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 sm:py-2.5 text-xs sm:text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 neu-btn rounded-[12px] cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
                >
                  <FileText className="w-4 h-4" />
                  <span>{t.overview.ctaCv}</span>
                </button>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Centerpiece Stage: Responsive CSS Grid with Key Achievements Flanking Left & Right of Layered Portrait */}
        <div
          aria-label={t.overview.achievementsHeading}
          className="portrait-stage-backdrop px-3.5 sm:px-6 lg:px-7 pt-4 sm:pt-5 pb-5 lg:pb-0 overflow-x-clip min-w-0"
        >
          {/* Compact Stage Section Label */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/60 dark:border-white/10">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
              <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.08em] text-slate-800 dark:text-slate-200">
                {t.overview.achievementsHeading}
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                · {t.overview.achievementsSub}
              </span>
            </div>
            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              {profile.degree} · {profile.graduationPeriod}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 items-end gap-4 lg:gap-5 w-full min-w-0">
            {/* Left Column: 2 Key Achievements Flanking Left of Portrait */}
            <div className="lg:col-span-3 order-2 lg:order-1 grid grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-3 lg:self-center lg:pb-6 min-w-0">
              {leftAchievements.map((item, idx) => {
                const counterDelay = 200 + idx * 140;
                const counterDuration = 1350;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.36, delay: idx * 0.09, ease: [0.16, 1, 0.3, 1] }}
                    className="min-w-0"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigateTab(item.targetTab)}
                      className="group relative overflow-hidden w-full h-full text-left p-3.5 sm:p-4 rounded-[16px] neu-tile cursor-pointer flex flex-col justify-between gap-2 min-w-0 active:scale-[0.98]"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-mono text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-50 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors tabular-nums">
                          <AnimatedCounter
                            value={item.value}
                            decimals={item.decimals}
                            suffix={item.suffix}
                            durationMs={counterDuration}
                            delayMs={counterDelay}
                            skipAnimation={!animateCountersOnLoad}
                          />
                        </p>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {item.context}
                        </p>
                      </div>
                      {animateCountersOnLoad && (
                        <span
                          aria-hidden="true"
                          className="counter-bar-fill pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-sky-500/80 via-cyan-400/75 to-sky-600/70"
                          style={{
                            animationDelay: `${counterDelay}ms`,
                            animationDuration: `${counterDuration}ms`,
                          }}
                        />
                      )}
                    </button>
                  </motion.div>
                );
              })}
            </div>

            {/* Center Column: Responsive CSS Grid Layered Portrait (Clean Stacking on Mobile, Overlapping Pop-Out on md+) */}
            <div className="lg:col-span-6 order-1 lg:order-2 w-full min-w-0 flex justify-center pt-1 sm:pt-3">
              <div className="relative w-full max-w-[380px] sm:max-w-[460px] lg:max-w-[520px] min-w-0 grid grid-cols-1 grid-rows-[auto_auto_auto] md:grid-rows-[auto_1fr] items-end">
                {/* Soft Adaptive Radial Ambient Glow Behind Graduation Portrait Card */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none col-start-1 row-start-1 row-span-2 self-center justify-self-center w-[92%] max-w-[440px] aspect-square rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.22)_0%,rgba(14,165,233,0.08)_46%,rgba(14,165,233,0)_74%)] dark:bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.32)_0%,rgba(37,99,235,0.14)_48%,rgba(15,23,42,0)_75%)] blur-3xl z-0"
                />

                {/* Layer 0: Offset Architectural Wireframe Behind Backdrop Card (md+ only to prevent mobile overflow) */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, x: 10, y: -8 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="hidden md:block pointer-events-none col-start-1 row-start-1 row-span-2 self-stretch mx-[8%] mb-3 rounded-2xl border border-[#C6D8EA] dark:border-sky-300/20 bg-white/50 dark:bg-transparent translate-x-2.5 -translate-y-2.5 z-0"
                />

                {/* Layer 1: Theme-Harmonized Architectural Card (Soft Ice-Slate in Light Mode, Deep Navy in Dark Mode) */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none col-start-1 row-start-1 row-span-2 self-stretch mx-0 md:mx-[8%] mb-0 md:mb-3 rounded-2xl bg-gradient-to-br from-[#F4F8FD]/95 via-[#E8F1FA]/92 to-[#DCE9F7]/90 dark:from-[#0D1C30]/92 dark:via-[#132B47]/90 dark:to-[#081220]/94 backdrop-blur-md border border-white/80 dark:border-sky-300/20 shadow-[0_18px_36px_-18px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.92)] dark:shadow-[0_24px_46px_-16px_rgba(0,0,0,0.72),0_0_28px_-10px_rgba(56,189,248,0.28),inset_0_1px_0_rgba(255,255,255,0.14)] overflow-hidden relative z-10"
                >
                  {/* Soft Studio Rim Light & Responsive Aspect-Square Ambient Glow Behind Cutout Shoulders */}
                  <div className="absolute inset-0 bg-[radial-gradient(62%_58%_at_50%_58%,rgba(255,255,255,0.92)_0%,rgba(224,242,254,0)_74%)] dark:bg-[radial-gradient(62%_58%_at_50%_54%,rgba(56,189,248,0.24)_0%,rgba(15,30,50,0)_72%)]" />
                  <div className="absolute inset-0 flex items-end justify-center overflow-hidden pointer-events-none">
                    <div className="hero-portrait-aura w-[74%] max-w-[230px] sm:max-w-[300px] lg:max-w-[340px] aspect-square mb-[-8%] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.34)_0%,rgba(14,165,233,0.14)_44%,rgba(14,165,233,0)_74%)] dark:bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.44)_0%,rgba(14,165,233,0.2)_44%,rgba(14,165,233,0)_74%)] blur-2xl" />
                  </div>

                  {/* Subtle Architectural / GIS Topographic Elevation Contours */}
                  <svg
                    viewBox="0 0 420 280"
                    fill="none"
                    preserveAspectRatio="xMidYMid slice"
                    className="absolute inset-0 w-full h-full text-sky-700/[0.13] dark:text-sky-300/[0.18]"
                  >
                    <path
                      d="M-30 220 C 70 155, 165 185, 250 120 C 315 70, 375 85, 455 30"
                      stroke="currentColor"
                      strokeWidth="1"
                    />
                    <path
                      d="M-20 250 C 90 190, 190 212, 278 148 C 340 102, 390 112, 460 65"
                      stroke="currentColor"
                      strokeWidth="0.9"
                    />
                    <path
                      d="M-10 175 C 85 110, 160 135, 238 78 C 295 36, 360 45, 445 -10"
                      stroke="currentColor"
                      strokeWidth="0.75"
                      strokeDasharray="3 5"
                    />
                    <circle cx="342" cy="72" r="46" stroke="currentColor" strokeWidth="0.75" />
                    <circle cx="342" cy="72" r="24" stroke="currentColor" strokeWidth="0.75" />
                    <circle cx="72" cy="198" r="54" stroke="currentColor" strokeWidth="0.7" />
                  </svg>
                </motion.div>

                {/* Grid Row 1: Dedicated Unobstructed Credential Header Band (Always Clear Above Floating Portrait) */}
                <div className="col-start-1 row-start-1 z-20 mx-0 md:mx-[8%] px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-t-2xl bg-white/75 dark:bg-[#0B1726]/72 backdrop-blur-md border-b border-[#CFE0F0]/90 dark:border-white/10 flex items-center justify-between gap-3 select-none min-w-0">
                  <div className="text-left min-w-0">
                    <p className="text-[9.5px] sm:text-[10px] font-mono font-semibold uppercase tracking-[0.12em] text-sky-800 dark:text-sky-300 truncate [text-shadow:0_1px_1px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
                      IPB UNIVERSITY
                    </p>
                    <p className="font-display text-xs sm:text-[15px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight mt-0.5 truncate [text-shadow:0_1px_1px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_8px_rgba(0,0,0,0.75)]">
                      {profile.degree}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[9.5px] sm:text-[10px] font-mono font-semibold uppercase tracking-[0.12em] text-sky-800 dark:text-sky-300 [text-shadow:0_1px_1px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_6px_rgba(0,0,0,0.7)]">
                      {lang === 'en' ? 'COHORT' : 'ANGKATAN'}
                    </p>
                    <p className="font-mono text-xs sm:text-[15px] font-bold text-slate-900 dark:text-white tabular-nums leading-tight mt-0.5 [text-shadow:0_1px_1px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_8px_rgba(0,0,0,0.75)]">
                      {profile.graduationPeriod}
                    </p>
                  </div>
                </div>

                {/* Grid Row 2: Responsive Aspect-Ratio Graduation Cutout with Safe Top Clearance & Floating Glow */}
                <div className="col-start-1 row-start-2 z-20 pt-4 sm:pt-5 px-2 sm:px-3 md:px-0 flex items-end justify-center min-w-0">
                  <div className="hero-portrait-float w-full max-w-[330px] sm:max-w-[430px] lg:max-w-[500px] aspect-[1200/683] flex items-end justify-center">
                    {!heroImgFailed ? (
                      <motion.img
                        src={heroPortraitSrc}
                        alt={`Foto wisuda ${profile.fullName}, ${profile.degree} — ${profile.university}`}
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                        className="hero-portrait-glow block w-full h-full object-contain object-bottom select-none"
                      />
                    ) : (
                      <img
                        src={profile.portraitUrl}
                        alt={`Foto ${profile.fullName}`}
                        referrerPolicy="no-referrer"
                        className="hero-portrait-glow w-full max-w-[210px] aspect-[4/5] object-cover object-top rounded-t-2xl shadow-lg"
                      />
                    )}
                  </div>
                </div>

                {/* Grid Row 3 on Mobile/Small Tablets (Clean Stacked Cards Below Portrait), Overlapping Bottom Corners on md+ */}
                <div className="col-start-1 row-start-3 md:row-start-2 z-30 mt-3 md:mt-0 md:px-1.5 md:pb-3 grid grid-cols-1 min-[420px]:grid-cols-2 md:flex md:items-end md:justify-between gap-2 sm:gap-2.5 md:pointer-events-none w-full min-w-0">
                  {/* Bottom-Left Active Role Badge */}
                  <motion.div
                    initial={{ opacity: 0, x: -10, y: 8 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-auto min-w-0 md:max-w-[236px]"
                  >
                    <button
                      type="button"
                      onClick={() => onJumpToExperience('exp-mayapada')}
                      className="group w-full text-left flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 md:py-1.5 rounded-[14px] ios-glass ios-glass-card cursor-pointer min-w-0"
                    >
                      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-[8px] bg-white/90 border border-white/80 p-0.5 flex items-center justify-center shrink-0">
                        <img
                          src={INSTITUTION_LOGOS.mayapada.src}
                          alt="Mayapada Hospital"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.06em] text-sky-700 dark:text-sky-400 leading-tight">
                          {t.nav.currentRoleTag}
                        </p>
                        <p className="text-[10.5px] sm:text-[11px] font-bold leading-tight text-slate-900 dark:text-slate-50 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                          <span className="md:hidden">HSE Intern — Mayapada</span>
                          <span className="hidden md:inline">{t.nav.currentRoleTitle}</span>
                        </p>
                      </div>
                    </button>
                  </motion.div>

                  {/* Bottom-Right Credential Badge */}
                  <motion.div
                    initial={{ opacity: 0, x: 10, y: 8 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-auto min-w-0 md:max-w-[196px]"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigateTab('certifications')}
                      className="group w-full text-left flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 md:py-1.5 rounded-[14px] ios-glass ios-glass-card cursor-pointer min-w-0"
                    >
                      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-[8px] bg-white/90 border border-white/80 p-0.5 flex items-center justify-center shrink-0">
                        <img
                          src={INSTITUTION_LOGOS.ipb.src}
                          alt="IPB University"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] font-mono font-semibold tabular-nums text-sky-700 dark:text-sky-400 leading-tight">
                          {lang === 'en' ? 'CERTIFIED OHS' : 'TERSERTIFIKASI K3'}
                        </p>
                        <p className="text-[10.5px] sm:text-[11px] font-bold leading-tight text-slate-900 dark:text-slate-50 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                          LSP Vokasi IPB
                        </p>
                      </div>
                    </button>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Right Column: 2 Key Achievements Flanking Right of Portrait */}
            <div className="lg:col-span-3 order-3 grid grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-3 lg:self-center lg:pb-6 min-w-0">
              {rightAchievements.map((item, idx) => {
                const counterDelay = 200 + (idx + 2) * 140;
                const counterDuration = item.decimals ? 1650 : 1350;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.36, delay: (idx + 2) * 0.09, ease: [0.16, 1, 0.3, 1] }}
                    className="min-w-0"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigateTab(item.targetTab)}
                      className="group relative overflow-hidden w-full h-full text-left p-3.5 sm:p-4 rounded-[16px] neu-tile cursor-pointer flex flex-col justify-between gap-2 min-w-0 active:scale-[0.98]"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-mono text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-50 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors tabular-nums">
                          <AnimatedCounter
                            value={item.value}
                            decimals={item.decimals}
                            suffix={item.suffix}
                            durationMs={counterDuration}
                            delayMs={counterDelay}
                            skipAnimation={!animateCountersOnLoad}
                          />
                        </p>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {item.context}
                        </p>
                      </div>
                      {animateCountersOnLoad && (
                        <span
                          aria-hidden="true"
                          className="counter-bar-fill pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-sky-500/80 via-cyan-400/75 to-sky-600/70"
                          style={{
                            animationDelay: `${counterDelay}ms`,
                            animationDuration: `${counterDuration}ms`,
                          }}
                        />
                      )}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Compact Live-Computed Portfolio Statistics Strip */}
      <section
        aria-label={lang === 'en' ? 'Portfolio Statistics' : 'Statistik & Metrik Portofolio'}
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 w-full min-w-0"
      >
        {[
          {
            id: 'stat-courses',
            value: portfolioStats.totalCourses,
            suffix: '',
            label: lang === 'en' ? 'Courses Completed' : 'Mata Kuliah Ditempuh',
            sub: `${portfolioStats.totalSks} SKS · ${data.coursework.length} Semester`,
            icon: BookOpen,
            onClick: () => onNavigateTab('education'),
          },
          {
            id: 'stat-skills',
            value: portfolioStats.totalSkills,
            suffix: '',
            label: lang === 'en' ? 'Mapped Competencies' : 'Keahlian Terpetakan',
            sub: lang === 'en' ? 'Software, Env. & Soft Skills' : 'Software, Lingkungan & Soft Skill',
            icon: Layers,
            onClick: () => onNavigateTab('skills'),
          },
          {
            id: 'stat-evidence',
            value: portfolioStats.totalEvidence,
            suffix: '+',
            label: lang === 'en' ? 'Field & Lab Records' : 'Dokumentasi & Bukti',
            sub: lang === 'en' ? 'Photos, Labs & Course Archives' : 'Foto Lapangan, Lab & Arsip',
            icon: Camera,
            onClick: () => (onOpenGallery ? onOpenGallery('all') : onNavigateTab('projects')),
          },
          {
            id: 'stat-pillars',
            value: portfolioStats.totalPillars,
            suffix: '',
            label: lang === 'en' ? 'Core Domain Pillars' : 'Pilar Keahlian Utama',
            sub: 'HSE · Air · GIS · AMDAL',
            icon: Compass,
            onClick: () => onNavigateTab('projects'),
          },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          const counterDelay = 340 + idx * 120;
          const counterDuration = stat.value > 20 ? 1550 : 1250;
          return (
            <motion.button
              key={stat.id}
              type="button"
              onClick={stat.onClick}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.12 + idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="group relative overflow-hidden ios-glass rounded-[16px] px-3.5 py-3 sm:px-4 sm:py-3.5 text-left cursor-pointer hover:border-sky-400/55 dark:hover:border-sky-400/40 active:scale-[0.98] transition-all min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors tabular-nums">
                  <AnimatedCounter
                    value={stat.value}
                    suffix={stat.suffix}
                    durationMs={counterDuration}
                    delayMs={counterDelay}
                    skipAnimation={!animateCountersOnLoad}
                  />
                </p>
                <span className="w-7 h-7 rounded-[9px] ios-grouped-inset flex items-center justify-center text-sky-700 dark:text-sky-400 shrink-0">
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 text-[11.5px] sm:text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug truncate">
                {stat.label}
              </p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {stat.sub}
              </p>
              {animateCountersOnLoad && (
                <span
                  aria-hidden="true"
                  className="counter-bar-fill pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-sky-500/75 via-cyan-400/70 to-teal-500/65"
                  style={{
                    animationDelay: `${counterDelay}ms`,
                    animationDuration: `${counterDuration}ms`,
                  }}
                />
              )}
            </motion.button>
          );
        })}
      </section>

      {/* Lower Editorial Grid: Domain Expertise Matrix + Career Trajectory Timeline (Staged Scroll Reveal) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 items-stretch w-full min-w-0">
        {/* Left: Core Competency Focus Matrix */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.14 }}
          transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
          className="xl:col-span-6 ios-glass widget-lift-card rounded-[20px] p-4 sm:p-6 flex flex-col justify-between gap-4 transition-colors min-w-0"
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-200/60 dark:border-white/10">
              <h2 className="font-display text-base font-bold tracking-[-0.015em] text-slate-900 dark:text-slate-50">
                {t.overview.domainMapTitle}
              </h2>
              <button
                type="button"
                onClick={() => onSelectDomainShortcut(activePillar.domain, activePillar.target)}
                className="inline-flex items-center gap-1 px-2.5 py-1 -mr-2.5 rounded-[9px] ios-nav-item text-xs font-semibold text-sky-700 dark:text-sky-400 cursor-pointer whitespace-nowrap active:scale-[0.98]"
              >
                <span>
                  {t.overview.openPrefix} {activePillar.shortLabel}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {domainPillars.map((pillar, idx) => {
                const isActive = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActivePillarId(pillar.id)}
                    className={`domain-pillar-card text-left px-3.5 py-3 rounded-[14px] cursor-pointer active:scale-[0.98] ${
                      isActive
                        ? 'neu-btn-primary domain-pillar-active text-white dark:text-slate-950'
                        : 'neu-tile text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <p
                      className={`font-mono text-[10px] font-semibold tabular-nums ${
                        isActive
                          ? 'text-sky-200 dark:text-sky-700'
                          : 'text-sky-700 dark:text-sky-400'
                      }`}
                    >
                      0{idx + 1}
                    </p>
                    <p className="text-xs font-bold mt-0.5 truncate">{pillar.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3.5 rounded-[14px] ios-grouped-inset min-h-[68px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.14 }}
              >
                <p className="text-xs font-bold text-slate-900 dark:text-slate-50">
                  {activePillar.detail}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {activePillar.evidence}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Right: Career Snapshot Timeline (2023 – 2026) */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.14 }}
          transition={{ duration: 0.44, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="xl:col-span-6 ios-glass widget-lift-card rounded-[20px] p-4 sm:p-6 flex flex-col justify-between gap-4 transition-colors min-w-0"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-slate-200/60 dark:border-white/10">
              <h2 className="font-display text-base font-bold tracking-[-0.015em] text-slate-900 dark:text-slate-50">
                {t.overview.timelineTitle}
              </h2>

              <div className="flex items-center gap-1.5">
                <div
                  role="tablist"
                  aria-label={t.overview.timelineTitle}
                  className="flex items-center gap-0.5 p-1 neu-well rounded-[12px]"
                >
                  {careerMilestones.map((item, idx) => {
                    const isSelected = idx === milestoneIdx;
                    return (
                      <button
                        key={item.year}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setMilestoneIdx(idx)}
                        className={`px-2.5 py-1 text-xs font-mono font-semibold tabular-nums rounded-[8px] transition-all cursor-pointer ${
                          isSelected
                            ? 'neu-thumb text-slate-950 dark:text-white'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {item.year}
                      </button>
                    );
                  })}
                </div>

                <div className="hidden sm:flex items-center gap-1.5">
                  <Tooltip content={t.overview.prevYear} side="top">
                    <button
                      type="button"
                      onClick={() => stepMilestone(-1)}
                      aria-label={t.overview.prevYear}
                      className="w-7 h-7 rounded-[9px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                  <Tooltip content={t.overview.nextYear} side="top">
                    <button
                      type="button"
                      onClick={() => stepMilestone(1)}
                      aria-label={t.overview.nextYear}
                      className="w-7 h-7 rounded-[9px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeMilestone.year}-${activeMilestone.tag}`}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {activeMilestone.tag}
                    </p>
                    <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
                      {activeMilestone.year}
                    </span>
                  </div>

                  <ul className="space-y-2 text-[13.5px] text-slate-700 dark:text-slate-200">
                    {activeMilestone.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 leading-snug">
                        <span
                          className="text-sky-700 dark:text-sky-400 font-bold mt-0.5 shrink-0"
                          aria-hidden="true"
                        >
                          —
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
            {onOpenGallery ? (
              <button
                type="button"
                onClick={() => onOpenGallery('all')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 -ml-2.5 rounded-[9px] ios-nav-item text-xs font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap cursor-pointer active:scale-[0.98]"
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Field Photo Gallery' : 'Galeri Foto Lapangan'}</span>
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => onJumpToExperience(activeMilestone.expId)}
              className="inline-flex items-center gap-1 px-2.5 py-1 -mr-2.5 rounded-[9px] ios-nav-item text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 whitespace-nowrap cursor-pointer active:scale-[0.98]"
            >
              <span>{t.overview.viewRoleDetail}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
