import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { INSTITUTION_LOGOS } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';
import { InstitutionLogo } from './InstitutionLogo';
import { ReadingTimeBadge } from './ReadingTimeBadge';
import { QuickJumpMenu, QuickJumpOption } from './QuickJumpMenu';

const certGridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const certCardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.32,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const competencyGridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.08,
    },
  },
};

const gridItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

interface CertificationsSectionProps {
  scrollJumpRequest?: { id: string; token: number } | null;
  onJumpToExperience: (expId: string) => void;
}

export function CertificationsSection({
  scrollJumpRequest,
  onJumpToExperience,
}: CertificationsSectionProps) {
  const { lang, data, t } = useLanguage();
  const [pulsedCertId, setPulsedCertId] = useState<string | null>(null);
  const certRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pulseTimerRef = useRef<number | null>(null);

  const primaryCert = data.certifications[0];
  const additionalCerts = data.certifications.slice(1);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const quickJumpItems = useMemo<QuickJumpOption[]>(
    () =>
      data.certifications.map((c) => ({
        id: c.id,
        label: c.title,
        sublabel: `${c.issuer} · ${c.date}`,
        group: t.quickJump.groupCertUnits,
      })),
    [data.certifications, t.quickJump.groupCertUnits]
  );

  const handleQuickJump = useCallback((targetId: string) => {
    const matched = certRefs.current[targetId] ?? (primaryCert ? certRefs.current[primaryCert.id] : null);
    if (!matched) return;
    const activeId = certRefs.current[targetId] ? targetId : primaryCert?.id ?? null;
    setPulsedCertId(activeId);
    if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => {
      setPulsedCertId(null);
      pulseTimerRef.current = null;
    }, 1800);
    matched.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [primaryCert]);

  useEffect(() => {
    if (scrollJumpRequest && scrollJumpRequest.token > 0) {
      handleQuickJump(scrollJumpRequest.id);
    }
  }, [scrollJumpRequest, handleQuickJump]);

  const readingTexts = useMemo(
    () => [
      ...data.certifications.flatMap((c) => [c.title, c.issuer, c.summary, ...c.competencyAreas]),
    ],
    [data.certifications]
  );

  const relatedExperiences = useMemo(() => {
    if (!primaryCert?.relatedExperienceIds?.length) return [];
    return primaryCert.relatedExperienceIds
      .map((id) => data.experiences.find((e) => e.id === id))
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
  }, [primaryCert, data.experiences]);

  return (
    <section className="space-y-5">
      <div className="pb-4 border-b border-white/60 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-900 dark:text-slate-50">
            {t.certifications.title}
          </h1>
          <ReadingTimeBadge texts={readingTexts} />
          {quickJumpItems.length > 1 && (
            <QuickJumpMenu
              items={quickJumpItems}
              activeId={pulsedCertId ?? primaryCert?.id ?? ''}
              onSelect={handleQuickJump}
              triggerPrefix={t.quickJump.label}
              ariaLabel={t.quickJump.certificationsAria}
            />
          )}
        </div>
        <span className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400 font-semibold">
          {t.certifications.badge}
        </span>
      </div>

      {/* Primary Certification Spotlight */}
      {primaryCert ? (
        <motion.div
          ref={(el) => {
            certRefs.current[primaryCert.id] = el;
          }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className={`ios-glass widget-lift-card rounded-[20px] p-5 sm:p-6 transition-colors duration-200 scroll-mt-24 ${
            pulsedCertId === primaryCert.id ? 'ring-2 ring-sky-500/45' : ''
          }`}
        >
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Left Column: Certification Credentials & Summary */}
            <div className="xl:col-span-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                        {primaryCert.schemeType} ·{' '}
                        <span className="font-mono tabular-nums">{primaryCert.date}</span>
                      </p>
                      <span className="status-pill status-pill-emerald">
                        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                        {lang === 'en' ? 'Verified' : 'Terverifikasi'}
                      </span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 mt-1.5 leading-snug">
                      {primaryCert.title}
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-1">
                      {primaryCert.issuer} · {primaryCert.location}
                    </p>
                  </div>
                  <InstitutionLogo
                    src={INSTITUTION_LOGOS.ipb.src}
                    alt="Logo LSP Vokasi IPB University"
                    size="md"
                  />
                </div>

                <p className="mt-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {primaryCert.summary}
                </p>
              </div>

              {/* Applied Field Implementation Links */}
              {relatedExperiences.length > 0 && (
                <div className="pt-4 border-t border-slate-200/60 dark:border-white/10 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {lang === 'en' ? 'Applied in Industry Roles' : 'Penerapan di Pengalaman Kerja'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {relatedExperiences.map((exp) => (
                      <button
                        key={exp.id}
                        type="button"
                        onClick={() => onJumpToExperience(exp.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[11px] neu-btn active:scale-[0.98] text-xs font-semibold text-sky-700 dark:text-sky-300 cursor-pointer"
                      >
                        <span>{exp.organization}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Competency Units Grid */}
            <div className="xl:col-span-6 xl:pl-5 xl:border-l border-slate-200/60 dark:border-white/10">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                {t.certifications.competencyHeading}
              </p>
              <motion.div
                variants={competencyGridVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {primaryCert.competencyAreas.map((unit, idx) => (
                  <motion.div
                    key={`${unit}-${idx}`}
                    variants={gridItemVariants}
                    className="p-3.5 rounded-[14px] ios-grouped-inset"
                  >
                    <p className="font-mono text-[11px] font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                      {t.certifications.unitPrefix} 0{idx + 1}
                    </p>
                    <p className="text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-slate-200 mt-1 leading-snug">
                      {unit}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="ios-glass rounded-[20px] py-10 text-center text-xs text-slate-500 dark:text-slate-400">
          {lang === 'en' ? 'No certifications listed yet.' : 'Belum ada sertifikasi yang ditampilkan.'}
        </div>
      )}

      {/* Additional Certifications added by Owner */}
      {additionalCerts.length > 0 && (
        <motion.div
          variants={certGridVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {additionalCerts.map((extraCert) => (
            <motion.div
              key={extraCert.id}
              ref={(el) => {
                certRefs.current[extraCert.id] = el;
              }}
              variants={certCardVariants}
            >
              <div
                className={`h-full ios-glass hover:-translate-y-0.5 hover:border-sky-400/55 dark:hover:border-sky-300/40 hover:bg-white/85 dark:hover:bg-[#162438]/85 rounded-[20px] p-5 flex flex-col gap-3 transition-all duration-[250ms] ease-[cubic-bezier(0.4,0,0.2,1)] scroll-mt-24 ${
                  pulsedCertId === extraCert.id ? 'ring-2 ring-sky-500/45' : ''
                }`}
              >
                <div>
                  <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                    {extraCert.schemeType} ·{' '}
                    <span className="font-mono tabular-nums">{extraCert.date}</span>
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50 mt-1 leading-snug">
                    {extraCert.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {extraCert.issuer} · {extraCert.location}
                  </p>
                </div>
                {extraCert.summary && (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {extraCert.summary}
                  </p>
                )}
                {extraCert.competencyAreas.length > 0 && (
                  <div className="pt-3 border-t border-slate-200/60 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {extraCert.competencyAreas.map((unit, idx) => (
                      <div
                        key={`${extraCert.id}-${idx}`}
                        className="px-3 py-2 rounded-[12px] ios-grouped-inset"
                      >
                        <p className="font-mono text-[10px] font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                          {t.certifications.unitPrefix} 0{idx + 1}
                        </p>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 leading-snug">
                          {unit}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}
