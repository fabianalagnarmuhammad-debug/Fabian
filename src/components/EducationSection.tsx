import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { EDUCATION_PORTRAIT_URL, INSTITUTION_LOGOS } from '../data/portfolioData';
import { CourseDocument } from '../data/courseworkData';
import { useLanguage } from '../i18n/LanguageContext';
import { usePortfolioAuth } from '../context/PortfolioAuthContext';
import { InstitutionLogo } from './InstitutionLogo';
import { ReadingTimeBadge } from './ReadingTimeBadge';
import { QuickJumpMenu, QuickJumpOption } from './QuickJumpMenu';
import { Tooltip } from './Tooltip';
import { CourseDocumentsModal } from './CourseDocumentsModal';

interface EducationSectionProps {
  scrollJumpRequest?: { id: string; token: number } | null;
  courseworkJumpRequest?: { courseName: string; semester: number; token: number } | null;
  onJumpToProject: (projId: string) => void;
  onJumpToExperience: (expId: string) => void;
}

type SemesterFilter = number | 'all';

export function EducationSection({
  scrollJumpRequest,
  courseworkJumpRequest,
  onJumpToProject,
  onJumpToExperience,
}: EducationSectionProps) {
  const { lang, data, t } = useLanguage();
  const { isVerifiedOwner, previewAsVisitor } = usePortfolioAuth();
  const isEditorMode = isVerifiedOwner && !previewAsVisitor;

  const [selectedSemester, setSelectedSemester] = useState<SemesterFilter>(1);
  const [courseQuery, setCourseQuery] = useState('');
  const [courseStatusFilter, setCourseStatusFilter] = useState<'all' | 'linked'>('all');
  const [pulsedBlock, setPulsedBlock] = useState<'education' | 'coursework' | null>(null);
  const [pulsedCourseName, setPulsedCourseName] = useState<string | null>(null);
  const [eduImgFailed, setEduImgFailed] = useState<boolean>(false);
  const [activeDocCourse, setActiveDocCourse] = useState<{
    courseName: string;
    courseCode: string;
    semesterLabel: string;
    documents: CourseDocument[];
  } | null>(null);

  const eduCardRef = useRef<HTMLDivElement>(null);
  const courseworkCardRef = useRef<HTMLDivElement>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const coursePulseTimerRef = useRef<number | null>(null);

  const profile = data.profile;
  const semesters = data.coursework;
  const taPhotos =
    data.projects.find((p) => p.id === 'proj-ta-longsor')?.evidencePhotos ?? [];

  const totalCourseCount = useMemo(
    () => semesters.reduce((sum, sem) => sum + sem.courses.length, 0),
    [semesters]
  );

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      if (coursePulseTimerRef.current !== null) {
        window.clearTimeout(coursePulseTimerRef.current);
      }
    };
  }, []);

  const quickJumpItems = useMemo<QuickJumpOption[]>(
    () => [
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
    [t]
  );

  const handleQuickJump = useCallback((targetId: string) => {
    if (targetId !== 'education' && targetId !== 'coursework') {
      return;
    }

    setPulsedBlock(targetId);
    if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => {
      setPulsedBlock(null);
      pulseTimerRef.current = null;
    }, 1800);

    const refMap = {
      education: eduCardRef,
      coursework: courseworkCardRef,
    };
    refMap[targetId].current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  useEffect(() => {
    if (scrollJumpRequest && scrollJumpRequest.token > 0) {
      handleQuickJump(scrollJumpRequest.id);
    }
  }, [scrollJumpRequest, handleQuickJump]);

  useEffect(() => {
    if (!courseworkJumpRequest || courseworkJumpRequest.token <= 0) return;

    setCourseQuery('');
    setSelectedSemester(courseworkJumpRequest.semester);
    setPulsedBlock('coursework');
    setPulsedCourseName(courseworkJumpRequest.courseName);

    if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => {
      setPulsedBlock(null);
      pulseTimerRef.current = null;
    }, 1800);

    if (coursePulseTimerRef.current !== null) window.clearTimeout(coursePulseTimerRef.current);
    coursePulseTimerRef.current = window.setTimeout(() => {
      setPulsedCourseName(null);
      coursePulseTimerRef.current = null;
    }, 2400);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        courseworkCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }, [courseworkJumpRequest]);

  const activeSemesterData = useMemo(
    () => semesters.find((s) => s.semester === selectedSemester) ?? semesters[0],
    [semesters, selectedSemester]
  );

  const displayedCourses = useMemo(() => {
    const q = courseQuery.trim().toLowerCase();
    let list: Array<
      (typeof semesters)[number]['courses'][number] & {
        semester: number;
        termLabel: string;
      }
    >;

    if (q) {
      list = semesters.flatMap((sem) =>
        sem.courses
          .filter(
            (course) =>
              course.name.toLowerCase().includes(q) ||
              course.code.toLowerCase().includes(q) ||
              (course.focus?.toLowerCase().includes(q) ?? false) ||
              (course.documents?.some(
                (d) =>
                  d.title.toLowerCase().includes(q) ||
                  d.subtitle.toLowerCase().includes(q) ||
                  d.summary.toLowerCase().includes(q)
              ) ??
                false) ||
              `semester ${sem.semester}`.includes(q)
          )
          .map((course) => ({
            ...course,
            semester: sem.semester,
            termLabel: sem.termLabel,
          }))
      );
    } else if (selectedSemester === 'all') {
      list = semesters.flatMap((sem) =>
        sem.courses.map((course) => ({
          ...course,
          semester: sem.semester,
          termLabel: sem.termLabel,
        }))
      );
    } else if (!activeSemesterData) {
      list = [];
    } else {
      list = activeSemesterData.courses.map((course) => ({
        ...course,
        semester: activeSemesterData.semester,
        termLabel: activeSemesterData.termLabel,
      }));
    }

    if (courseStatusFilter === 'linked') {
      return list.filter(
        (c) =>
          Boolean(c.linkedProjectId) ||
          Boolean(c.linkedExperienceId) ||
          Boolean(c.documents && c.documents.length > 0)
      );
    }

    return list;
  }, [semesters, selectedSemester, activeSemesterData, courseQuery, courseStatusFilter]);

  const readingTexts = useMemo(
    () => [
      profile.university,
      profile.headlineRole,
      t.certifications.thesisTitle,
      ...displayedCourses.map((c) => c.name),
    ],
    [profile, t, displayedCourses]
  );

  const isSearchingOrAll = courseQuery.trim().length > 0 || selectedSemester === 'all';

  return (
    <section className="space-y-5">
      <div className="pb-4 border-b border-white/60 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-900 dark:text-slate-50">
            {t.education.title}
          </h1>
          <ReadingTimeBadge texts={readingTexts} />
          <QuickJumpMenu
            items={quickJumpItems}
            activeId={pulsedBlock ?? 'education'}
            onSelect={handleQuickJump}
            triggerPrefix={t.quickJump.label}
            ariaLabel={t.quickJump.educationAria}
          />
        </div>
        <span className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
          {t.education.badge(profile.gpa)}
        </span>
      </div>

      {/* Education & Final Thesis Spotlight Card */}
      <motion.div
        ref={eduCardRef}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className={`ios-glass widget-lift-card rounded-[20px] p-5 sm:p-6 transition-colors duration-200 scroll-mt-24 ${
          pulsedBlock === 'education' ? 'ring-2 ring-sky-500/45' : ''
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
          {/* Left Column: Academic Credentials + Final Thesis */}
          <div className="lg:col-span-7 min-w-0 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-sky-700 dark:text-sky-400 font-mono tabular-nums">
                    {profile.graduationPeriod}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1 [text-shadow:0_1px_1px_rgba(255,255,255,0.7)] dark:[text-shadow:0_1px_8px_rgba(0,0,0,0.45)]">
                    IPB University
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 mt-1.5 leading-snug">
                    {t.certifications.degreeFull(profile.degree)}
                  </p>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-1">
                    {profile.university}
                  </p>
                </div>
                <InstitutionLogo
                  src={INSTITUTION_LOGOS.ipb.src}
                  alt="Logo IPB University"
                  size="md"
                />
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="px-3.5 py-2.5 rounded-[14px] ios-grouped-inset flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {t.certifications.gpaLabel}
                  </span>
                  <span className="font-mono text-lg font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                    {profile.gpa} / 4.00
                  </span>
                </div>
                <div className="px-3.5 py-2.5 rounded-[14px] ios-grouped-inset flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {lang === 'en' ? 'Total Courses' : 'Total Mata Kuliah'}
                  </span>
                  <span className="font-mono text-lg font-bold text-sky-700 dark:text-sky-400 tabular-nums">
                    {totalCourseCount} {lang === 'en' ? 'Courses' : 'MK'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200/60 dark:border-white/10">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.certifications.thesisHeader}
                </p>
                <Tooltip
                  content={
                    lang === 'en'
                      ? 'Open final thesis project details'
                      : 'Buka rincian proyek Tugas Akhir'
                  }
                  side="top"
                >
                  <button
                    type="button"
                    onClick={() => onJumpToProject('proj-ta-longsor')}
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 -mr-2 rounded-[8px] ios-nav-item text-xs font-semibold text-sky-700 dark:text-sky-400 cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.certifications.openDetail}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </Tooltip>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                {t.certifications.thesisTitle}
              </p>

              {taPhotos.length > 0 && (
                <div className="mt-3 grid grid-cols-5 gap-2">
                  {taPhotos.map((photo) => (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => onJumpToProject('proj-ta-longsor')}
                      title={photo.caption}
                      className={`group relative h-14 sm:h-16 rounded-lg overflow-hidden border border-white/75 dark:border-white/15 hover:border-sky-400/75 hover:-translate-y-0.5 hover:shadow-[0_6px_14px_-4px_rgba(14,165,233,0.28)] active:scale-[0.97] cursor-pointer ${
                        photo.isMap ? 'bg-white' : ''
                      }`}
                    >
                      <img
                        src={photo.src}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${
                          photo.isMap ? 'object-contain p-0.5' : 'object-cover'
                        } group-hover:scale-105 transition-transform duration-200`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Layered Overlapping Graduation Portrait */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end pt-1">
            <div className="relative w-full max-w-[300px] grid grid-cols-1 grid-rows-[auto_1fr] items-end">
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, x: 8, y: -6 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="hidden sm:block pointer-events-none col-start-1 row-start-1 row-span-2 self-stretch mx-[6%] mb-2 rounded-2xl border border-[#C6D8EA] dark:border-slate-700/65 bg-white/50 dark:bg-transparent translate-x-2 -translate-y-2 z-0"
              />

              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none col-start-1 row-start-1 row-span-2 self-stretch mx-0 sm:mx-[6%] mb-0 sm:mb-2 rounded-2xl bg-gradient-to-br from-[#F4F8FD] via-[#E8F1FA] to-[#DCE9F7] dark:from-[#0D1C30] dark:via-[#132B47] dark:to-[#081220] border border-[#C9DCEF] dark:border-slate-700/75 shadow-[0_14px_28px_-16px_rgba(15,23,42,0.14)] dark:shadow-[0_18px_34px_-16px_rgba(0,0,0,0.68)] overflow-hidden relative z-10"
              >
                <div className="absolute inset-0 bg-[radial-gradient(64%_58%_at_50%_60%,rgba(255,255,255,0.92)_0%,rgba(224,242,254,0)_74%)] dark:bg-[radial-gradient(64%_58%_at_50%_54%,rgba(56,189,248,0.22)_0%,rgba(15,30,50,0)_72%)]" />
                <svg
                  viewBox="0 0 280 240"
                  fill="none"
                  preserveAspectRatio="xMidYMid slice"
                  className="absolute inset-0 w-full h-full text-sky-700/[0.13] dark:text-sky-300/[0.18]"
                >
                  <path
                    d="M-20 190 C 55 135, 125 160, 195 102 C 235 68, 265 78, 310 38"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <path
                    d="M-10 218 C 70 165, 145 182, 212 128 C 250 95, 275 105, 315 68"
                    stroke="currentColor"
                    strokeWidth="0.85"
                  />
                  <path
                    d="M-5 148 C 65 95, 118 118, 182 68 C 220 38, 255 46, 305 12"
                    stroke="currentColor"
                    strokeWidth="0.7"
                    strokeDasharray="3 5"
                  />
                  <circle cx="222" cy="64" r="34" stroke="currentColor" strokeWidth="0.75" />
                  <circle cx="222" cy="64" r="18" stroke="currentColor" strokeWidth="0.75" />
                  <circle cx="48" cy="172" r="40" stroke="currentColor" strokeWidth="0.7" />
                </svg>
              </motion.div>

              <div className="col-start-1 row-start-1 z-20 mx-0 sm:mx-[6%] px-3 py-2 rounded-t-2xl bg-white/75 dark:bg-[#0B1726]/72 backdrop-blur-md border-b border-[#CFE0F0]/90 dark:border-white/10 flex items-center justify-between gap-2 select-none">
                <div className="min-w-0 text-left">
                  <p className="text-[8.5px] font-mono font-semibold uppercase tracking-[0.1em] text-sky-800 dark:text-sky-300 truncate [text-shadow:0_1px_1px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_5px_rgba(0,0,0,0.7)]">
                    IPB UNIVERSITY
                  </p>
                  <p className="font-display text-[11.5px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight mt-0.5 truncate [text-shadow:0_1px_1px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_6px_rgba(0,0,0,0.75)]">
                    {profile.degree}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[8.5px] font-mono font-semibold uppercase tracking-[0.1em] text-sky-800 dark:text-sky-300 [text-shadow:0_1px_1px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_5px_rgba(0,0,0,0.7)]">
                    {lang === 'en' ? 'CLASS' : 'LULUSAN'}
                  </p>
                  <p className="font-mono text-[11px] font-bold text-slate-900 dark:text-white tabular-nums leading-tight mt-0.5 [text-shadow:0_1px_1px_rgba(255,255,255,0.85)] dark:[text-shadow:0_1px_6px_rgba(0,0,0,0.75)]">
                    2026
                  </p>
                </div>
              </div>

              <div className="col-start-1 row-start-2 z-20 pt-2 flex items-end justify-center">
                {!eduImgFailed ? (
                  <motion.img
                    src={EDUCATION_PORTRAIT_URL}
                    alt={`Foto wisuda ${profile.fullName} — ${profile.university}`}
                    referrerPolicy="no-referrer"
                    onError={() => setEduImgFailed(true)}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="block w-full h-auto object-contain object-bottom select-none drop-shadow-[0_12px_18px_rgba(15,23,42,0.18)] dark:drop-shadow-[0_18px_26px_rgba(0,0,0,0.72)]"
                  />
                ) : (
                  <div className="w-full py-10 flex flex-col items-center justify-center gap-2 text-center">
                    <InstitutionLogo
                      src={INSTITUTION_LOGOS.ipb.src}
                      alt="Logo IPB University"
                      size="md"
                    />
                    <span className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300">
                      {profile.degree} · IPB
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Interactive University Coursework Card */}
      <motion.div
        ref={courseworkCardRef}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className={`ios-glass rounded-[20px] p-4 sm:p-6 transition-colors duration-200 scroll-mt-24 ${
          pulsedBlock === 'coursework' ? 'ring-2 ring-sky-500/45' : ''
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-200/60 dark:border-white/10">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-[11px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 mt-0.5">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 leading-tight">
                {t.certifications.courseworkTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                IPB University · {t.certifications.courseworkMeta(totalCourseCount)}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={courseQuery}
                onChange={(e) => setCourseQuery(e.target.value)}
                placeholder={t.certifications.courseworkSearchPlaceholder}
                aria-label={t.certifications.courseworkSearchPlaceholder}
                className="w-full pl-8 pr-8 py-2 sm:py-1.5 text-xs ios-input rounded-[11px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              {courseQuery && (
                <Tooltip content={t.header.clearQuery} side="bottom">
                  <button
                    type="button"
                    onClick={() => setCourseQuery('')}
                    aria-label={t.header.clearQuery}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </Tooltip>
              )}
            </div>

            <select
              aria-label={lang === 'en' ? 'Filter courses' : 'Filter mata kuliah'}
              value={courseStatusFilter}
              onChange={(e) => setCourseStatusFilter(e.target.value as 'all' | 'linked')}
              className="w-full sm:w-auto px-3 py-2 sm:py-1.5 text-xs font-medium ios-input rounded-[11px] text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
            >
              <option value="all">
                {lang === 'en' ? 'All Courses' : 'Semua Mata Kuliah'}
              </option>
              <option value="linked">
                {lang === 'en' ? 'Linked to Portfolio' : 'Terhubung ke Portofolio'}
              </option>
            </select>
          </div>
        </div>

        {/* Semester Filter Strip (Horizontal swipeable row on mobile, wrapping on sm+) */}
        <div className="mt-3.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label={t.certifications.courseworkTitle}
            className="flex items-center gap-1 p-1 neu-well rounded-[12px] overflow-x-auto max-w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap"
          >
            {semesters.map((sem) => {
              const isSelected = !courseQuery.trim() && selectedSemester === sem.semester;
              return (
                <button
                  key={sem.semester}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setCourseQuery('');
                    setSelectedSemester(sem.semester);
                  }}
                  className={`px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-semibold rounded-[8px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'neu-thumb text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {t.certifications.semesterShort(sem.semester)}
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              aria-selected={!courseQuery.trim() && selectedSemester === 'all'}
              onClick={() => {
                setCourseQuery('');
                setSelectedSemester('all');
              }}
              className={`px-3 py-1.5 sm:px-2.5 sm:py-1 text-xs font-semibold rounded-[8px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                !courseQuery.trim() && selectedSemester === 'all'
                  ? 'neu-thumb text-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {t.certifications.allSemesters} ({totalCourseCount})
            </button>
          </div>

          {!isSearchingOrAll && activeSemesterData && (
            <p className="text-[11.5px] sm:text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {t.certifications.semesterFull(activeSemesterData.semester)} ·{' '}
              {activeSemesterData.termLabel} · {activeSemesterData.courses.length}{' '}
              {lang === 'en' ? 'courses' : 'MK'}
            </p>
          )}
        </div>

        {/* Unified Spacious Coursework Table */}
        <div className="mt-4">
          {displayedCourses.length === 0 ? (
            <div className="py-8 text-center rounded-[16px] ios-grouped-inset">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {t.certifications.noCourseMatch}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCourseQuery('');
                  setCourseStatusFilter('all');
                  setSelectedSemester('all');
                }}
                className="mt-2 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
              >
                {t.certifications.resetCourseFilter}
              </button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`table-${selectedSemester}-${courseStatusFilter}-${courseQuery.trim()}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[18px] overflow-hidden border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-slate-900/55 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.14)] dark:shadow-[0_18px_36px_-16px_rgba(0,0,0,0.55)]"
              >
                <table className="modern-table w-full table-auto">
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="hidden sm:table-cell w-14 text-center !py-3.5 !px-3 text-[10.5px]"
                      >
                        No.
                      </th>
                      <th scope="col" className="!py-3.5 !px-4 sm:!px-5 text-[10.5px]">
                        {lang === 'en' ? 'Course & Focus' : 'Mata Kuliah & Fokus'}
                      </th>
                      <th
                        scope="col"
                        className="hidden sm:table-cell w-[1%] whitespace-nowrap text-right !py-3.5 !px-5 text-[10.5px]"
                      >
                        {lang === 'en' ? 'Documentation & Work' : 'Dokumentasi & Karya'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/65 dark:divide-white/[0.07]">
                    {displayedCourses.map((course, idx) => {
                      const isHighlightedCourse = pulsedCourseName === course.name;
                      const linkedProject = course.linkedProjectId
                        ? data.projects.find((p) => p.id === course.linkedProjectId) ?? null
                        : null;
                      const linkedExperience = course.linkedExperienceId
                        ? data.experiences.find((e) => e.id === course.linkedExperienceId) ?? null
                        : null;
                      const courseDocs = course.documents ?? [];
                      const hasDocuments = courseDocs.length > 0;
                      const hasPdfDocs = courseDocs.some((d) => Boolean(d.src));
                      const isLinked = Boolean(linkedProject || linkedExperience || hasDocuments);

                      const openDocsModal = () => {
                        setActiveDocCourse({
                          courseName: course.name,
                          courseCode: course.code,
                          semesterLabel: `${t.certifications.semesterFull(course.semester)} · ${course.termLabel}`,
                          documents: courseDocs,
                        });
                      };

                      const handleRowAction = () => {
                        if (hasDocuments) {
                          openDocsModal();
                        } else if (linkedProject) {
                          onJumpToProject(linkedProject.id);
                        } else if (linkedExperience) {
                          onJumpToExperience(linkedExperience.id);
                        }
                      };

                      const docsButtonLabel =
                        isEditorMode && hasPdfDocs
                          ? lang === 'en'
                            ? 'Open PDFs'
                            : 'Buka PDF'
                          : /instrumentasi|instrumentation|ekologi|ecology|fisika|physics/i.test(
                                course.name
                              )
                            ? lang === 'en'
                              ? 'View Lab Docs'
                              : 'Lihat Praktikum'
                            : /bahasa inggris|english|ekonomi lingkungan|environmental economics/i.test(
                                  course.name
                                )
                              ? lang === 'en'
                                ? 'View Docs'
                                : 'Lihat Dokumentasi'
                              : !hasPdfDocs
                                ? lang === 'en'
                                  ? 'View Slides'
                                  : 'Lihat Slide'
                                : lang === 'en'
                                  ? 'View Archive'
                                  : 'Lihat Arsip';

                      const rowNum = String(idx + 1).padStart(2, '0');

                      const renderActionButtons = (mobileLayout: boolean) => (
                        <div
                          className={
                            mobileLayout
                              ? 'mt-3 flex flex-wrap items-center gap-2 sm:hidden'
                              : 'inline-flex flex-wrap items-center justify-end gap-2'
                          }
                        >
                          {hasDocuments && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openDocsModal();
                              }}
                              className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] neu-btn active:scale-[0.97] font-semibold cursor-pointer transition-colors text-amber-700 dark:text-amber-300 whitespace-nowrap ${
                                mobileLayout
                                  ? 'min-h-[34px] px-3 py-1.5 text-[11.5px]'
                                  : 'px-3.5 py-1.5 text-[11.5px]'
                              }`}
                            >
                              {isEditorMode && hasPdfDocs ? (
                                <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              ) : (
                                <ShieldCheck
                                  className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                                  aria-hidden="true"
                                />
                              )}
                              <span>{docsButtonLabel}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            </button>
                          )}
                          {linkedProject && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onJumpToProject(linkedProject.id);
                              }}
                              className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] neu-btn active:scale-[0.97] font-semibold cursor-pointer transition-colors text-sky-700 dark:text-sky-300 whitespace-nowrap ${
                                mobileLayout
                                  ? 'min-h-[34px] px-3 py-1.5 text-[11.5px]'
                                  : 'px-3.5 py-1.5 text-[11.5px]'
                              }`}
                            >
                              <span>{lang === 'en' ? 'Open Project' : 'Lihat Proyek'}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            </button>
                          )}
                          {linkedExperience && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onJumpToExperience(linkedExperience.id);
                              }}
                              className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] neu-btn active:scale-[0.97] font-semibold cursor-pointer transition-colors text-emerald-700 dark:text-emerald-300 whitespace-nowrap ${
                                mobileLayout
                                  ? 'min-h-[34px] px-3 py-1.5 text-[11.5px]'
                                  : 'px-3.5 py-1.5 text-[11.5px]'
                              }`}
                            >
                              <span>{lang === 'en' ? 'Internship' : 'Lihat Magang'}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      );

                      return (
                        <tr
                          key={`row-${course.semester}-${course.code}-${idx}`}
                          onClick={isLinked ? handleRowAction : undefined}
                          className={`group transition-colors duration-200 ${
                            isHighlightedCourse
                              ? 'bg-sky-500/12 dark:bg-sky-400/15'
                              : 'even:bg-slate-50/55 dark:even:bg-white/[0.02] hover:bg-sky-500/[0.055] dark:hover:bg-sky-400/[0.08]'
                          } ${isLinked ? 'cursor-pointer' : 'cursor-default'}`}
                        >
                          <td className="hidden sm:table-cell align-middle text-center !py-4 !px-3 font-mono text-[11.5px] tabular-nums text-slate-400 dark:text-slate-500">
                            {rowNum}
                          </td>
                          <td className="align-middle !py-4 !px-4 sm:!px-5 min-w-0">
                            <div className="flex items-start justify-between gap-2.5">
                              <p className="text-[14px] sm:text-[14.5px] font-semibold text-slate-900 dark:text-slate-50 leading-snug group-hover:text-sky-800 dark:group-hover:text-sky-300 transition-colors">
                                <span className="sm:hidden font-mono text-[11px] font-medium text-slate-400 dark:text-slate-500 mr-1.5">
                                  {rowNum}
                                </span>
                                {course.name}
                              </p>
                              {isSearchingOrAll && (
                                <span className="text-[10.5px] font-mono font-semibold tabular-nums px-2 py-0.5 rounded-[7px] bg-sky-500/10 text-sky-700 dark:text-sky-300 shrink-0">
                                  {t.certifications.semesterShort(course.semester)}
                                </span>
                              )}
                            </div>
                            {course.focus && (
                              <p className="text-[12px] sm:text-[12.5px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                                {course.focus}
                              </p>
                            )}
                            {isLinked && renderActionButtons(true)}
                          </td>
                          <td className="hidden sm:table-cell align-middle text-right !py-4 !px-5 whitespace-nowrap">
                            {isLinked ? (
                              renderActionButtons(false)
                            ) : (
                              <span
                                className="inline-block px-2 text-xs text-slate-300 dark:text-slate-600 select-none"
                                aria-hidden="true"
                              >
                                —
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </motion.div>

      <CourseDocumentsModal
        isOpen={Boolean(activeDocCourse)}
        onClose={() => setActiveDocCourse(null)}
        courseName={activeDocCourse?.courseName ?? ''}
        courseCode={activeDocCourse?.courseCode ?? ''}
        semesterLabel={activeDocCourse?.semesterLabel ?? ''}
        documents={activeDocCourse?.documents ?? []}
        lang={lang}
      />
    </section>
  );
}
