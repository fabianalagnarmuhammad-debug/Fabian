import {
  getLocalizedPortfolioData,
  type Language,
  type LocalizedPortfolioData,
} from './localizedContent';
import {
  HERO_PORTRAIT_URL,
  type ExperienceItem,
  type ProjectItem,
} from './portfolioData';

export interface DeckPhoto {
  src: string;
  caption: string;
  fit?: 'cover' | 'contain';
  /** Vertical focal point for cover crops (0 = top, 0.5 = center, 1 = bottom) */
  focusY?: number;
}

export interface CoverSlide {
  kind: 'cover';
  id: string;
  navTitle: string;
  editionLabel: string;
  periodLabel: string;
  disciplineKicker: string;
  name: string;
  degree: string;
  subtitle: string;
  tagline: string;
  institutionStamp: string;
  metrics: { value: string; label: string }[];
  contactLine: string;
  portraitSrc: string;
}

export interface OverviewSlide {
  kind: 'overview';
  id: string;
  navTitle: string;
  eyebrow: string;
  title: string;
  bio: string;
  pillars: { tag: string; title: string; orgs: string; proof: string }[];
  timelineTitle: string;
  timeline: { year: string; title: string; detail: string }[];
}

export interface ExperienceFeatureSlide {
  kind: 'experience-feature';
  id: string;
  navTitle: string;
  eyebrow: string;
  title: string;
  org: string;
  role: string;
  meta: string;
  badge?: string;
  deliverableLabel: string;
  deliverable: string;
  summary: string;
  bullets: string[];
  appliedSkills: string[];
  logoSrc?: string;
  photos: DeckPhoto[];
}

export interface ExperienceSplitSlide {
  kind: 'experience-split';
  id: string;
  navTitle: string;
  eyebrow: string;
  title: string;
  primary: {
    org: string;
    role: string;
    meta: string;
    deliverable: string;
    bullets: string[];
    logoSrc?: string;
    photos: DeckPhoto[];
  };
  secondary: {
    org: string;
    role: string;
    meta: string;
    bullets: string[];
    logoSrc?: string;
  };
}

export interface ProjectShowcaseSlide {
  kind: 'project-showcase';
  id: string;
  navTitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  meta: string;
  bullets: string[];
  impactLabel: string;
  impact: string;
  photos: DeckPhoto[];
}

export interface ProjectFeatureSlide {
  kind: 'project-feature';
  id: string;
  navTitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  meta: string;
  summary: string;
  bullets: string[];
  appliedSkills: string[];
  impactLabel: string;
  impact: string;
  photos: DeckPhoto[];
}

export interface ProjectPairSlide {
  kind: 'project-pair';
  id: string;
  navTitle: string;
  eyebrow: string;
  title: string;
  items: {
    title: string;
    context: string;
    meta: string;
    summary: string;
    bullets: string[];
    photos: DeckPhoto[];
  }[];
}

export interface LeadershipOrgSlide {
  kind: 'leadership-org';
  id: string;
  navTitle: string;
  eyebrow: string;
  title: string;
  orgSubtitle: string;
  programs: {
    name: string;
    roleOrTag: string;
    year: string;
    summary: string;
    bullets: string[];
    photos: DeckPhoto[];
  }[];
}

export interface CredentialsSkillsSlide {
  kind: 'credentials-skills';
  id: string;
  navTitle: string;
  eyebrow: string;
  title: string;
  education: {
    heading: string;
    university: string;
    degree: string;
    period: string;
    gpa: string;
    capstoneLabel: string;
    capstoneText: string;
    logoSrc: string;
  };
  certifications: {
    heading: string;
    title: string;
    issuer: string;
    date: string;
    areas: string[];
  }[];
  skillsHeading: string;
  skillGroups: {
    title: string;
    items: string[];
  }[];
  languagesLine: string;
}

export interface ClosingSlide {
  kind: 'closing';
  id: string;
  navTitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  headlineRole: string;
  university: string;
  availability: string;
  contacts: { label: string; value: string }[];
  location: string;
  crestLogoSrc: string;
  focusAreas: string[];
}

export type DynamicSlide =
  | CoverSlide
  | OverviewSlide
  | ExperienceFeatureSlide
  | ExperienceSplitSlide
  | ProjectShowcaseSlide
  | ProjectFeatureSlide
  | ProjectPairSlide
  | LeadershipOrgSlide
  | CredentialsSkillsSlide
  | ClosingSlide;

export interface DynamicPortfolioDeck {
  lang: Language;
  ownerName: string;
  ownerDegree: string;
  university: string;
  pptxUrl: string;
  pptxDownloadName: string;
  slides: DynamicSlide[];
  slideTitles: string[];
}

function shorten(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trim()}…`;
}

const EXCLUDED_DECK_PHOTO_PATTERNS = [
  // Exclude OMATA trophy handover & trophy award photos from PPT deck
  'img_20261206_181020_42a64570',
  'omata_juara_2024',
];

const UPPER_FOCUS_PHOTO_PATTERNS = [
  'img-20251005-wa0009_1__7ceea866',
  'img_20261206_174418_2228bc01',
  'img-20241021-wa0011_671056e8',
  'img-20241021-wa0042_bd81efb8',
];

function isExcludedDeckPhoto(src: string): boolean {
  const lower = src.toLowerCase();
  return EXCLUDED_DECK_PHOTO_PATTERNS.some((p) => lower.includes(p));
}

function getPhotoFocusY(src: string): number | undefined {
  const lower = src.toLowerCase();
  return UPPER_FOCUS_PHOTO_PATTERNS.some((p) => lower.includes(p))
    ? 0.24
    : undefined;
}

function isTeachingAssistantExperience(exp: ExperienceItem): boolean {
  const idLower = exp.id.toLowerCase();
  const roleLower = exp.role.toLowerCase();
  return (
    idLower === 'exp-ipb-asdos' ||
    roleLower.includes('asisten dosen') ||
    roleLower.includes('teaching assistant')
  );
}

function sanitizeDeckText(text: string): string {
  return text
    // Remove light/dark mode phrases in ID & EN
    .replace(/,\s*responsif,\s*dan\s+mendukung\s+mode\s+terang\/gelap/gi, ' dan responsif')
    .replace(/\s*dan\s+mendukung\s+mode\s+terang\/gelap/gi, '')
    .replace(/\s*mendukung\s+mode\s+terang\/gelap/gi, '')
    .replace(/\s+with\s+light\/dark\s+mode\s+support/gi, '')
    .replace(/\s*\(?(?:light\s*\/\s*dark|dark\s*\/\s*light)\s*mode\)?/gi, '')
    .replace(/\s*\((?:light|dark)\s+mode\)/gi, '')
    .replace(/\s*\(mode\s+(?:terang|gelap)\)/gi, '')
    .replace(/\bmode\s+terang\/gelap\b/gi, '')
    // Clean Teaching Assistant / Asdos references in overview pillars & timeline
    .replace(/\s*·\s*Asdos\s+GIS\s+IPB/gi, '')
    .replace(/\s*·\s*IPB\s+GIS\s+Assistant/gi, '')
    .replace(/\s*·\s*Eks\s+Asisten\s+Dosen\s+IPB\s*\([^)]*\)/gi, '')
    .replace(/\s*·\s*Former\s+IPB\s+Teaching\s+Assistant\s*\([^)]*\)/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
}

function pickExperiencePhotos(exp: ExperienceItem): DeckPhoto[] {
  const list = (exp.documentationPhotos ?? []).filter(
    (ph) => ph.src && !isExcludedDeckPhoto(ph.src)
  );
  if (list.length === 0) return [];

  // Curated highlights for multi-photo default roles when intact
  // Tirta Asasta uses widescreen audit photo (index 7) as Fig. 01 so portrait photo (index 0) fits cleanly in Fig. 02
  const preferredIndices: Record<string, number[]> = {
    'exp-mayapada': [0, 1, 2],
    'exp-tirta-asasta': [7, 0, 4],
    'exp-pln-bogor': [0, 2, 3],
    'exp-dlh-bogor': [0, 1, 4],
  };

  const indices = preferredIndices[exp.id];
  const chosen =
    indices && indices.every((i) => i < list.length)
      ? indices.map((i) => list[i])
      : list.slice(0, 3);

  return chosen.map((ph) => {
    const isContain =
      ph.src.toLowerCase().includes('zona_gitet') ||
      ph.src.toLowerCase().includes('peta_');
    return {
      src: ph.src,
      caption: sanitizeDeckText(ph.caption),
      fit: isContain ? 'contain' : 'cover',
      focusY: isContain ? undefined : getPhotoFocusY(ph.src),
    };
  });
}

function pickProjectPhotos(proj: ProjectItem, maxCount: number): DeckPhoto[] {
  const result: DeckPhoto[] = [];
  if (proj.evidencePhotos && proj.evidencePhotos.length > 0) {
    const filtered = proj.evidencePhotos.filter(
      (ph) => ph.src && !isExcludedDeckPhoto(ph.src)
    );
    for (const ph of filtered.slice(0, maxCount)) {
      if (ph.src) {
        result.push({
          src: ph.src,
          caption: sanitizeDeckText(ph.caption || proj.shortTitle),
          fit: ph.isMap ? 'contain' : 'cover',
          focusY: ph.isMap ? undefined : getPhotoFocusY(ph.src),
        });
      }
    }
  } else if (proj.imageUrl && !isExcludedDeckPhoto(proj.imageUrl)) {
    result.push({
      src: proj.imageUrl,
      caption: sanitizeDeckText(proj.shortTitle || proj.title),
      fit: 'cover',
      focusY: getPhotoFocusY(proj.imageUrl),
    });
  }
  return result;
}

function buildDynamicPortfolioDeck(
  data: LocalizedPortfolioData,
  lang: Language
): DynamicPortfolioDeck {
  const isEn = lang === 'en';
  const slides: DynamicSlide[] = [];
  let chapter = 1;
  const nextChapter = (label: string) =>
    `${String(chapter++).padStart(2, '0')} · ${label}`;

  const firstCert = data.certifications[0];
  const certShortVal = firstCert
    ? firstCert.issuer.includes('LSP')
      ? isEn
        ? 'LSP OHS'
        : 'LSP K3'
      : shorten(firstCert.schemeType || firstCert.title, 14)
    : isEn
    ? 'Certified'
    : 'Tersertifikasi';
  const certShortLabel = firstCert
    ? `${isEn ? 'Certified' : 'Tersertifikasi'} · ${firstCert.date}`
    : isEn
    ? 'OHS Competency'
    : 'Kompetensi K3';

  const latestYear =
    data.careerMilestones[data.careerMilestones.length - 1]?.year || '2026';
  const earliestYear = data.careerMilestones[0]?.year || '2023';
  const periodRange =
    earliestYear === latestYear ? latestYear : `${earliestYear} – ${latestYear}`;

  const contactParts = [
    data.profile.shortLocation,
    data.profile.phone,
    data.profile.email,
    `LinkedIn: ${data.profile.fullName}`,
  ].filter(Boolean);

  // Exclude Teaching Assistant (Asisten Dosen) experience from PPT deck
  const deckExperiences = data.experiences.filter(
    (exp) => !isTeachingAssistantExperience(exp)
  );

  // 1. COVER SLIDE (Overlapping Portrait Monograph)
  slides.push({
    kind: 'cover',
    id: 'slide-cover',
    navTitle: isEn ? 'Portfolio Cover' : 'Sampul Portofolio',
    editionLabel: isEn ? 'Professional Portfolio' : 'Portofolio Profesional',
    periodLabel: periodRange,
    disciplineKicker: data.profile.headlineRole.toUpperCase(),
    name: data.profile.fullName,
    degree: data.profile.degree,
    subtitle: isEn
      ? `Applied Bachelor of ${data.profile.headlineRole} · ${data.profile.university}`
      : `Sarjana Terapan ${data.profile.headlineRole} · ${data.profile.university}`,
    tagline: data.profile.bio,
    institutionStamp: data.profile.university.toUpperCase(),
    metrics: [
      {
        value: data.profile.gpa,
        label: isEn ? 'IPB University GPA' : 'IPK IPB University',
      },
      {
        value: `${deckExperiences.length} ${isEn ? 'Roles' : 'Peran'}`,
        label: isEn ? 'Work & Internships' : 'Kerja & Magang',
      },
      {
        value: `${data.projects.length} ${isEn ? 'Projects' : 'Proyek'}`,
        label: isEn ? 'Research, Field & Event' : 'Riset, Lapangan & Event',
      },
      {
        value: certShortVal,
        label: certShortLabel,
      },
    ],
    contactLine: contactParts.join('  |  '),
    portraitSrc: HERO_PORTRAIT_URL,
  });

  // 2. EXECUTIVE OVERVIEW & PILLARS
  const pillarsToShow = data.domainPillars.slice(0, 4).map((p) => ({
    tag: p.shortLabel.toUpperCase(),
    title: p.label,
    orgs: sanitizeDeckText(p.detail),
    proof: sanitizeDeckText(p.evidence),
  }));

  const milestonesToShow = data.careerMilestones.slice(-4).map((ms) => ({
    year: ms.year,
    title: sanitizeDeckText(ms.tag),
    detail: ms.points
      .slice(0, 2)
      .map((pt) => sanitizeDeckText(pt))
      .filter(Boolean)
      .join(' · '),
  }));

  slides.push({
    kind: 'overview',
    id: 'slide-overview',
    navTitle: isEn ? 'Profile & Core Pillars' : 'Profil & Pilar Keahlian',
    eyebrow: nextChapter(isEn ? 'EXECUTIVE PROFILE' : 'RINGKASAN PROFIL'),
    title: isEn
      ? `Professional Overview & ${pillarsToShow.length} Applied Competency Pillars`
      : `Profil Profesional & ${pillarsToShow.length} Pilar Kompetensi Terapan`,
    bio: data.profile.bio,
    pillars: pillarsToShow,
    timelineTitle: isEn
      ? `CAREER & FIELD TIMELINE (${periodRange})`
      : `LINIMASA PERJALANAN (${periodRange})`,
    timeline: milestonesToShow,
  });

  // 3. DYNAMIC EXPERIENCE SLIDES (Every included role gets its own full feature slide)
  for (const exp of deckExperiences) {
    const roleTypeLabel = isEn
      ? exp.type === 'Magang'
        ? 'INTERNSHIP EXPERIENCE'
        : 'WORK EXPERIENCE'
      : exp.type === 'Magang'
      ? 'PENGALAMAN MAGANG'
      : 'PENGALAMAN KERJA';

    const eyebrowText = exp.isCurrent
      ? `${roleTypeLabel} (${isEn ? 'ACTIVE' : 'AKTIF'})`
      : `${exp.domainLabel.toUpperCase()} · ${roleTypeLabel}`;

    const photos = pickExperiencePhotos(exp);
    slides.push({
      kind: 'experience-feature',
      id: `slide-${exp.id}`,
      navTitle: `${shorten(exp.domainLabel || exp.role, 12)} · ${shorten(exp.organization, 16)}`,
      eyebrow: nextChapter(eyebrowText),
      title: exp.role,
      org: exp.organization,
      role: exp.role,
      meta: `${exp.location}  ·  ${exp.period}`,
      badge: exp.isCurrent ? (isEn ? 'ACTIVE' : 'AKTIF') : undefined,
      deliverableLabel: isEn ? 'Key Deliverable' : 'Keluaran Utama',
      deliverable: sanitizeDeckText(exp.keyDeliverable || exp.summary),
      summary: sanitizeDeckText(exp.summary),
      bullets:
        exp.responsibilities.length > 0
          ? exp.responsibilities.slice(0, 4).map(sanitizeDeckText)
          : exp.summary
          ? [sanitizeDeckText(exp.summary)]
          : [],
      appliedSkills: exp.appliedSkills.slice(0, 8),
      logoSrc: exp.logo?.src,
      photos,
    });
  }

  // 4. DYNAMIC PROJECT SLIDES
  // Check which project IDs are already represented in organizations[].programs (e.g. OMATA)
  const linkedOrgProjectIds = new Set(
    data.organizations.flatMap((org) =>
      org.programs.map((p) => p.linkedProjectId).filter(Boolean)
    )
  );

  const gevatirthaProj = data.projects.find((p) => p.id === 'proj-gevatirtha');
  const ekologiProj = data.projects.find((p) => p.id === 'proj-ekologi-vegetasi');
  const pairConservation = Boolean(gevatirthaProj && ekologiProj);

  for (const proj of data.projects) {
    // OMATA is showcased in full inside the Leadership & Organization slide if linked there
    if (linkedOrgProjectIds.has(proj.id)) continue;

    if (pairConservation && proj.id === 'proj-ekologi-vegetasi') {
      continue; // rendered paired with GEVATIRTHA
    }

    if (pairConservation && proj.id === 'proj-gevatirtha' && ekologiProj) {
      slides.push({
        kind: 'project-pair',
        id: 'slide-proj-conservation-pair',
        navTitle: isEn ? 'GEVATIRTHA & Vegetation' : 'GEVATIRTHA & Vegetasi',
        eyebrow: nextChapter(
          isEn
            ? 'FIELDWORK & ENVIRONMENTAL OUTREACH'
            : 'PROYEK LAPANGAN & PENGABDIAN LINGKUNGAN'
        ),
        title: isEn
          ? 'Environmental Outreach & Field Vegetation Survey'
          : 'Pengabdian Lingkungan & Survei Vegetasi Lapangan',
        items: [proj, ekologiProj].map((item) => ({
          title: item.title,
          context: item.courseOrContext,
          meta: `${item.location} · ${item.year}`,
          summary: item.summary,
          bullets:
            item.details.length > 0
              ? item.details.slice(0, 2)
              : item.impact
              ? [item.impact]
              : [],
          photos: pickProjectPhotos(item, 2),
        })),
      });
      continue;
    }

    const photos3 = pickProjectPhotos(proj, 3);
    const isThreePanelShowcase =
      proj.id === 'proj-ta-longsor' ||
      (proj.featured && photos3.length >= 3);

    if (isThreePanelShowcase && photos3.length >= 3) {
      slides.push({
        kind: 'project-showcase',
        id: `slide-${proj.id}`,
        navTitle: shorten(proj.shortTitle || proj.title, 24),
        eyebrow: nextChapter(
          isEn
            ? `FEATURED PROJECT · ${proj.domainLabel.toUpperCase()}`
            : `PROYEK UTAMA · ${proj.domainLabel.toUpperCase()}`
        ),
        title: proj.title,
        subtitle: `${proj.courseOrContext} · ${proj.location}`,
        meta: [proj.role, proj.appliedSkills.slice(0, 2).join(' / '), proj.year]
          .filter(Boolean)
          .join('  ·  '),
        bullets:
          proj.details.length > 0
            ? proj.details.slice(0, 3).map(sanitizeDeckText)
            : [sanitizeDeckText(proj.summary)],
        impactLabel: isEn ? 'Outcome & Impact' : 'Dampak & Keluaran',
        impact: sanitizeDeckText(proj.impact || proj.summary),
        photos: photos3.slice(0, 3),
      });
    } else {
      const photos2 = pickProjectPhotos(proj, 2);
      slides.push({
        kind: 'project-feature',
        id: `slide-${proj.id}`,
        navTitle: shorten(proj.shortTitle || proj.title, 24),
        eyebrow: nextChapter(
          isEn
            ? `PROJECT · ${proj.domainLabel.toUpperCase()}`
            : `PROYEK · ${proj.domainLabel.toUpperCase()}`
        ),
        title: proj.title,
        subtitle: [proj.role, proj.courseOrContext, proj.location]
          .filter(Boolean)
          .join('  ·  '),
        meta: [proj.appliedSkills.slice(0, 3).join('  ·  '), proj.year]
          .filter(Boolean)
          .join('  ·  '),
        summary: sanitizeDeckText(proj.summary),
        bullets:
          proj.details.length > 0
            ? proj.details.slice(0, 3).map(sanitizeDeckText)
            : [sanitizeDeckText(proj.summary)],
        appliedSkills: proj.appliedSkills.slice(0, 8),
        impactLabel: isEn ? 'Key Result' : 'Hasil Utama',
        impact: sanitizeDeckText(proj.impact || proj.summary),
        photos: photos2,
      });
    }
  }

  // 5. DYNAMIC LEADERSHIP & ORGANIZATION SLIDES
  for (const org of data.organizations) {
    // Chunk programs by 2 per slide so any added program renders cleanly
    const programs = org.programs.length > 0 ? org.programs : [];
    for (let i = 0; i < programs.length; i += 2) {
      const chunk = programs.slice(i, i + 2);
      const slidePrograms = chunk.map((prog) => {
        const linkedProj = prog.linkedProjectId
          ? data.projects.find((p) => p.id === prog.linkedProjectId)
          : undefined;

        const filteredProgPhotos = (prog.photos ?? []).filter(
          (ph) => ph.src && !isExcludedDeckPhoto(ph.src)
        );
        const rawPhotos =
          filteredProgPhotos.length > 0
            ? filteredProgPhotos.slice(0, 2).map((ph) => ({
                src: ph.src,
                caption: sanitizeDeckText(ph.caption),
                fit: ph.isDocument ? ('contain' as const) : ('cover' as const),
                focusY: ph.isDocument ? undefined : getPhotoFocusY(ph.src),
              }))
            : linkedProj
            ? pickProjectPhotos(linkedProj, 2)
            : [];

        const bullets =
          linkedProj && linkedProj.details.length > 0
            ? linkedProj.details.slice(0, 2).map(sanitizeDeckText)
            : prog.focus
            ? [sanitizeDeckText(prog.focus)]
            : [];

        return {
          name: prog.name,
          roleOrTag:
            prog.role ||
            (isEn ? 'Program Committee' : 'Kepanitiaan Program'),
          year: prog.year,
          summary: sanitizeDeckText(linkedProj?.summary || prog.focus),
          bullets,
          photos: rawPhotos,
        };
      });

      const navLabel =
        i === 0
          ? isEn
            ? `Leadership · ${shorten(chunk.map((c) => c.name.split(' ')[0]).join(' & '), 14)}`
            : `Organisasi · ${shorten(chunk.map((c) => c.name.split(' ')[0]).join(' & '), 14)}`
          : `${shorten(org.organization, 18)} (${i / 2 + 1})`;

      slides.push({
        kind: 'leadership-org',
        id: `slide-${org.id}-${i}`,
        navTitle: navLabel,
        eyebrow: nextChapter(
          isEn
            ? 'LEADERSHIP & STUDENT ORGANIZATION'
            : 'KEPEMIMPINAN & ORGANISASI'
        ),
        title: org.organization,
        orgSubtitle: `${org.institution}  ·  ${org.location}  ·  ${org.period}`,
        programs: slidePrograms,
      });
    }
  }

  // 6. DYNAMIC EDUCATION, CERTIFICATION & SKILLS MATRIX
  const sem8Course = data.coursework.find((s) => s.semester === 8)?.courses[0];
  const technicalSkills = data.skills
    .filter((s) => s.category === 'technical')
    .map((s) => s.name);
  const envSkills = data.skills
    .filter((s) => s.category === 'environmental')
    .map((s) => s.name);
  const softSkills = data.skills
    .filter((s) => s.category === 'soft')
    .map((s) => s.name);

  slides.push({
    kind: 'credentials-skills',
    id: 'slide-credentials',
    navTitle: isEn ? 'Education, OHS & Skills' : 'Pendidikan, K3 & Keahlian',
    eyebrow: nextChapter(
      isEn
        ? 'EDUCATION, CERTIFICATION & SKILLS'
        : 'PENDIDIKAN, SERTIFIKASI & KOMPETENSI'
    ),
    title: isEn
      ? 'Academic Credentials, Certification & Skill Matrix'
      : 'Kredensial Akademik, Sertifikasi K3 & Matriks Keahlian',
    education: {
      heading: isEn ? 'HIGHER EDUCATION' : 'PENDIDIKAN TINGGI',
      university: data.profile.university,
      degree: isEn
        ? `Applied Bachelor (D4) in ${data.profile.headlineRole} (${data.profile.degree})`
        : `Sarjana Terapan (D4) ${data.profile.headlineRole} (${data.profile.degree})`,
      period: data.profile.graduationPeriod,
      gpa: `${isEn ? 'GPA' : 'IPK'} ${data.profile.gpa}`,
      capstoneLabel: sem8Course
        ? `${isEn ? 'Semester 8' : 'Semester 8'} (${sem8Course.sks} ${isEn ? 'Credits' : 'SKS'}):`
        : isEn
        ? 'Final Capstone:'
        : 'Tugas Akhir:',
      capstoneText: sem8Course
        ? `${sem8Course.name}${sem8Course.focus ? ` — ${sem8Course.focus}` : ''}`
        : isEn
        ? 'Colloquium, Seminar & Final Capstone — Landslide Susceptibility Mapping (QGIS).'
        : 'Kolokium, Seminar & Proyek Akhir — Pemetaan Kerentanan Tanah Longsor (QGIS).',
      logoSrc: '/assets/aistudio/logo_ipb_nobg.png',
    },
    certifications: data.certifications.slice(0, 2).map((cert) => ({
      heading: isEn ? 'COMPETENCY CERTIFICATION' : 'SERTIFIKASI KOMPETENSI',
      title: cert.title,
      issuer: `${cert.issuer} · ${cert.location}`,
      date: cert.date,
      areas: cert.competencyAreas.slice(0, 4),
    })),
    skillsHeading: isEn
      ? `APPLIED SKILL MATRIX (${data.skills.length} COMPETENCIES)`
      : `MATRIKS KEAHLIAN TERAPAN (${data.skills.length} KOMPETENSI)`,
    skillGroups: [
      {
        title: isEn ? 'Technical & Software' : 'Teknis & Software',
        items: technicalSkills.slice(0, 8),
      },
      {
        title: isEn ? 'HSE & Environmental' : 'Lingkungan & K3/HSE',
        items: envSkills.slice(0, 8),
      },
      {
        title: 'Soft Skills',
        items: softSkills.slice(0, 8),
      },
    ],
    languagesLine: `${isEn ? 'Languages' : 'Bahasa'}: ${data.profile.languages
      .map((l) => `${l.name} (${l.level})`)
      .join('  ·  ')}`,
  });

  // 7. DYNAMIC CLOSING & COLOPHON SLIDE
  slides.push({
    kind: 'closing',
    id: 'slide-closing',
    navTitle: isEn ? 'Closing & Contact' : 'Penutup & Kontak',
    eyebrow: nextChapter(
      isEn ? 'CONTACT & COLLABORATION' : 'KONTAK & KOLABORASI'
    ),
    title: isEn ? 'Thank You' : 'Terima Kasih',
    subtitle: `${data.profile.fullName}, ${data.profile.degree}`,
    headlineRole: data.profile.headlineRole,
    university: data.profile.university,
    availability: isEn
      ? 'Open to professional opportunities and collaborations in HSE/OHS, Water & Wastewater Treatment, GIS Mapping, and Environmental Governance.'
      : 'Terbuka untuk peluang profesional dan kolaborasi di bidang HSE/K3, Pengolahan Air & Limbah, Pemetaan GIS, serta Tata Lingkungan.',
    contacts: [
      { label: 'Email', value: data.profile.email },
      {
        label: isEn ? 'Phone / WhatsApp' : 'Telepon / WhatsApp',
        value: data.profile.phone,
      },
      { label: 'LinkedIn', value: data.profile.fullName },
      { label: 'Instagram', value: data.profile.instagramHandle },
    ],
    location: `${data.profile.shortLocation}, Indonesia`,
    crestLogoSrc: '/assets/aistudio/logo_ipb_nobg.png',
    focusAreas: isEn
      ? ['HSE / OHS', 'Water Treatment', 'GIS Mapping']
      : ['HSE / K3', 'Water Treatment', 'Pemetaan GIS'],
  });

  const safeSlugName = data.profile.fullName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

  return {
    lang,
    ownerName: data.profile.fullName,
    ownerDegree: data.profile.degree,
    university: data.profile.university,
    pptxUrl:
      lang === 'en'
        ? '/assets/aistudio/Portofolio_Muhammad_Fabian_Alagnar_EN.pptx'
        : '/assets/aistudio/Portofolio_Muhammad_Fabian_Alagnar_ID.pptx',
    pptxDownloadName: `Portofolio_${safeSlugName || 'Portfolio'}_${lang.toUpperCase()}.pptx`,
    slides,
    slideTitles: slides.map((s) => s.navTitle),
  };
}

export function getPortfolioDeckContent(
  lang: Language,
  liveData?: LocalizedPortfolioData
): DynamicPortfolioDeck {
  const effective = liveData ?? getLocalizedPortfolioData(lang);
  return buildDynamicPortfolioDeck(effective, lang);
}

export { buildDynamicPortfolioDeck };
