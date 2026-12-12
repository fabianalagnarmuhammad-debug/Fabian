import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { SkillCategory } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';
import { ReadingTimeBadge } from './ReadingTimeBadge';
import { QuickJumpMenu, QuickJumpOption } from './QuickJumpMenu';
import { Tooltip } from './Tooltip';

const skillsGridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.04,
    },
  },
};

const skillTileVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

interface SkillsSectionProps {
  selectedSkillIndex: number;
  onSelectSkillIndex: (index: number) => void;
  onJumpToExperience: (expId: string) => void;
  onJumpToProject: (projId: string) => void;
}

export function SkillsSection({
  selectedSkillIndex,
  onSelectSkillIndex,
  onJumpToExperience,
  onJumpToProject,
}: SkillsSectionProps) {
  const { data, t } = useLanguage();
  const { skills, experiences, projects } = data;

  const [activeSkillTab, setActiveSkillTab] = useState<'all' | SkillCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const inspectorRef = useRef<HTMLDivElement>(null);

  const skillTabs: { id: 'all' | SkillCategory; label: string }[] = [
    { id: 'all', label: t.skills.tabs.all(skills.length) },
    { id: 'technical', label: t.skills.tabs.technical },
    { id: 'environmental', label: t.skills.tabs.environmental },
    { id: 'soft', label: t.skills.tabs.soft },
  ];

  const indexedSkills = useMemo(
    () => skills.map((skill, idx) => ({ skill, idx })),
    [skills]
  );

  const visibleSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return indexedSkills.filter(({ skill }) => {
      const matchesCat = activeSkillTab === 'all' || skill.category === activeSkillTab;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        skill.name.toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q)
      );
    });
  }, [indexedSkills, activeSkillTab, searchQuery]);

  const selectedEntry =
    indexedSkills[selectedSkillIndex] ?? visibleSkills[0] ?? indexedSkills[0];
  const selectedSkill = selectedEntry.skill;

  const quickJumpItems = useMemo<QuickJumpOption[]>(
    () =>
      indexedSkills.map(({ skill, idx }) => ({
        id: `skill-${idx}`,
        label: skill.name,
        sublabel: skill.description,
        group: skill.categoryLabel,
        badge: t.skills.evidenceCount(
          skill.relatedExperienceIds.length + skill.relatedProjectIds.length
        ),
      })),
    [indexedSkills, t]
  );

  const handleQuickJump = (targetId: string) => {
    const idx = Number.parseInt(targetId.replace('skill-', ''), 10);
    if (Number.isNaN(idx) || !indexedSkills[idx]) return;
    if (
      activeSkillTab !== 'all' &&
      indexedSkills[idx].skill.category !== activeSkillTab
    ) {
      setActiveSkillTab('all');
    }
    if (searchQuery) {
      setSearchQuery('');
    }
    onSelectSkillIndex(idx);
    window.requestAnimationFrame(() => {
      inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const matchedExperiences = experiences.filter((exp) =>
    selectedSkill.relatedExperienceIds.includes(exp.id)
  );
  const matchedProjects = projects.filter((proj) =>
    selectedSkill.relatedProjectIds.includes(proj.id)
  );

  const expBarPct = Math.min(100, Math.round((matchedExperiences.length / experiences.length) * 100));
  const projBarPct = Math.min(100, Math.round((matchedProjects.length / projects.length) * 100));

  const readingTexts = useMemo(
    () => visibleSkills.flatMap(({ skill }) => [skill.name, skill.categoryLabel, skill.description]),
    [visibleSkills]
  );

  return (
    <section className="space-y-5">
      {/* Compact Single-Row Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-4 border-b border-white/60 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-900 dark:text-slate-50 whitespace-nowrap">
            {t.skills.title}
          </h1>
          <ReadingTimeBadge texts={readingTexts} />
          <QuickJumpMenu
            items={quickJumpItems}
            activeId={`skill-${selectedEntry.idx}`}
            onSelect={handleQuickJump}
            triggerPrefix={t.quickJump.label}
            ariaLabel={t.quickJump.skillsAria}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label={t.skills.title}
            className="flex flex-wrap items-center gap-1 p-1 neu-well rounded-[12px]"
          >
            {skillTabs.map((tab) => {
              const isSelected = activeSkillTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveSkillTab(tab.id);
                    const nextList =
                      tab.id === 'all'
                        ? indexedSkills
                        : indexedSkills.filter((entry) => entry.skill.category === tab.id);
                    if (
                      nextList.length > 0 &&
                      !nextList.some((entry) => entry.idx === selectedEntry.idx)
                    ) {
                      onSelectSkillIndex(nextList[0].idx);
                    }
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-[8px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'neu-thumb text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-44 sm:w-52">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.skills.searchPlaceholder}
              aria-label={t.skills.searchPlaceholder}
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
        </div>
      </div>

      {/* Single-Viewport Grid + Animated Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <motion.div
          key={activeSkillTab}
          variants={skillsGridVariants}
          initial="hidden"
          animate="visible"
          className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3"
        >
          {visibleSkills.map(({ skill, idx }) => {
            const isSelected = idx === selectedEntry.idx;
            const totalEvidence =
              skill.relatedExperienceIds.length + skill.relatedProjectIds.length;
            return (
              <motion.div key={idx} variants={skillTileVariants}>
                <button
                  type="button"
                  onClick={() => onSelectSkillIndex(idx)}
                  className={`w-full h-full text-left px-3.5 py-3 rounded-[15px] cursor-pointer ${
                    isSelected
                      ? 'neu-btn-primary text-white dark:text-slate-950'
                      : 'neu-tile text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <p className="text-xs sm:text-sm font-bold truncate">{skill.name}</p>
                  <p
                    className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                      isSelected
                        ? 'text-slate-300 dark:text-slate-600'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {t.skills.evidenceCount(totalEvidence)}
                  </p>
                </button>
              </motion.div>
            );
          })}
        </motion.div>

        <motion.div
          ref={inspectorRef}
          id="skill-inspector-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="xl:col-span-5 ios-glass widget-lift-card rounded-[20px] p-6 transition-colors scroll-mt-24"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedEntry.idx}-${selectedSkill.name}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                {selectedSkill.categoryLabel}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50 mt-0.5">
                {selectedSkill.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                {selectedSkill.description}
              </p>

              {/* Animated Visual Coverage Bars */}
              <div className="mt-4 p-3.5 rounded-[15px] ios-grouped-inset space-y-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      {t.skills.expCoverage}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {matchedExperiences.length} / {experiences.length}
                    </span>
                  </div>
                  <div className="h-2 rounded-full neu-well overflow-hidden p-[1px]">
                    <motion.div
                      className="h-full rounded-full bg-slate-900 dark:bg-sky-400"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.max(matchedExperiences.length > 0 ? 12 : 0, expBarPct)}%`,
                      }}
                      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      {t.skills.projCoverage}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {matchedProjects.length} / {projects.length}
                    </span>
                  </div>
                  <div className="h-2 rounded-full neu-well overflow-hidden p-[1px]">
                    <motion.div
                      className="h-full rounded-full bg-sky-700 dark:bg-sky-300"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.max(matchedProjects.length > 0 ? 12 : 0, projBarPct)}%`,
                      }}
                      transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-200/60 dark:border-white/10 space-y-3">
                {matchedExperiences.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      {t.skills.relatedExp}
                    </p>
                    <div className="space-y-1.5">
                      {matchedExperiences.map((exp) => (
                        <button
                          key={exp.id}
                          type="button"
                          onClick={() => onJumpToExperience(exp.id)}
                          className="w-full text-left px-3.5 py-2.5 rounded-[12px] neu-btn flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {exp.organization}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-sky-700 dark:text-sky-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {matchedProjects.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      {t.skills.relatedProj}
                    </p>
                    <div className="space-y-1.5">
                      {matchedProjects.map((proj) => (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => onJumpToProject(proj.id)}
                          className="w-full text-left px-3.5 py-2.5 rounded-[12px] neu-btn flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {proj.shortTitle}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-sky-700 dark:text-sky-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
