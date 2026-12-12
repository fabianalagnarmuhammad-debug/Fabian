import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getLocalizedPortfolioData,
  Language,
  LocalizedPortfolioData,
  UI_COPY,
  UiCopy,
} from '../data/localizedContent';
import { usePortfolioAuth } from '../context/PortfolioAuthContext';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  data: LocalizedPortfolioData;
  getEffectiveData: (targetLang: Language) => LocalizedPortfolioData;
  t: UiCopy;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'fabian-portfolio-lang';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { cloudOverrides } = usePortfolioAuth();

  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'id' || stored === 'en') return stored;
      } catch {
        // ignore storage errors
      }
    }
    return 'id';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'id' ? 'en' : 'id'));
  }, []);

  const getEffectiveData = useCallback(
    (targetLang: Language): LocalizedPortfolioData => {
      const base = getLocalizedPortfolioData(targetLang);
      const override = cloudOverrides[targetLang];
      if (!override) return base;

      return {
        ...base,
        profile: override.profile ? { ...base.profile, ...override.profile } : base.profile,
        experiences: Array.isArray(override.experiences) ? override.experiences : base.experiences,
        projects: Array.isArray(override.projects) ? override.projects : base.projects,
        organizations: Array.isArray(override.organizations)
          ? override.organizations
          : base.organizations,
        certifications: Array.isArray(override.certifications)
          ? override.certifications
          : base.certifications,
        skills: Array.isArray(override.skills) ? override.skills : base.skills,
        domainPillars: Array.isArray(override.domainPillars)
          ? override.domainPillars
          : base.domainPillars,
        careerMilestones: Array.isArray(override.careerMilestones)
          ? override.careerMilestones
          : base.careerMilestones,
        coursework: Array.isArray(override.coursework)
          ? override.coursework.map((sem) => {
              const baseSem = base.coursework.find((b) => b.semester === sem.semester);
              if (!baseSem) return sem;
              return {
                ...sem,
                courses: sem.courses.map((course) => {
                  const baseCourse = baseSem.courses.find((bc) => bc.code === course.code);
                  if (!baseCourse) return course;
                  return {
                    ...course,
                    focus: course.focus ?? baseCourse.focus,
                    linkedProjectId: course.linkedProjectId ?? baseCourse.linkedProjectId,
                    linkedExperienceId:
                      course.linkedExperienceId ?? baseCourse.linkedExperienceId,
                    documents:
                      course.documents && course.documents.length > 0
                        ? course.documents.map((doc) => {
                            const baseDoc = baseCourse.documents?.find((bd) => bd.id === doc.id);
                            if (!baseDoc) return doc;
                            return {
                              ...doc,
                              proofSnapshots:
                                doc.proofSnapshots && doc.proofSnapshots.length > 0
                                  ? doc.proofSnapshots
                                  : baseDoc.proofSnapshots,
                            };
                          })
                        : baseCourse.documents,
                  };
                }),
              };
            })
          : base.coursework,
      };
    },
    [cloudOverrides]
  );

  const data = useMemo(() => getEffectiveData(lang), [getEffectiveData, lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      data,
      getEffectiveData,
      t: UI_COPY[lang],
    }),
    [lang, setLang, toggleLang, data, getEffectiveData]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
