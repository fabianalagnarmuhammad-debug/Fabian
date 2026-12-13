import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore/lite';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  OWNER_EMAILS,
} from '../firebase';
import {
  CareerMilestone,
  Language,
  LocalizedPortfolioData,
  PillarNode,
} from '../data/localizedContent';
import {
  CertificationItem,
  ExperienceItem,
  OrganizationItem,
  PROFILE,
  ProjectItem,
  SkillItem,
} from '../data/portfolioData';
import { SemesterCoursework } from '../data/courseworkData';

export interface EditablePortfolioPayload {
  profile: typeof PROFILE;
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  organizations: OrganizationItem[];
  certifications: CertificationItem[];
  skills: SkillItem[];
  domainPillars: PillarNode[];
  careerMilestones: CareerMilestone[];
  coursework: SemesterCoursework[];
}

interface PortfolioAuthContextValue {
  user: User | null;
  authReady: boolean;
  isVerifiedOwner: boolean;
  authError: string | null;
  clearAuthError: () => void;
  gateOpen: boolean;
  openGate: () => void;
  closeGate: () => void;
  editorOpen: boolean;
  openEditor: () => void;
  closeEditor: () => void;
  previewAsVisitor: boolean;
  setPreviewAsVisitor: (v: boolean) => void;
  signInAsOwner: () => Promise<boolean>;
  signOutOwner: () => Promise<void>;
  cloudOverrides: Partial<Record<Language, EditablePortfolioPayload>>;
  hasCloudOverride: Record<Language, boolean>;
  isSaving: boolean;
  saveLocaleContent: (locale: Language, payload: EditablePortfolioPayload) => Promise<void>;
  resetLocaleToDefault: (locale: Language) => Promise<void>;
}

const PortfolioAuthContext = createContext<PortfolioAuthContextValue | null>(null);

function clampStr(value: unknown, max: number, fallback = ''): string {
  const s = typeof value === 'string' ? value.trim() : fallback;
  return s.length > max ? s.slice(0, max) : s;
}

function sanitizePhotoSrc(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= 130_000 ? trimmed : '';
  }
  if (/^(https?:\/\/|\/)/i.test(trimmed)) {
    return trimmed.slice(0, 1000);
  }
  return '';
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

/**
 * Sanitizes and enforces the exact structural & volumetric constraints declared
 * in firebase-blueprint.json and firestore.rules before writing to Firestore.
 */
function sanitizeEditablePayload(payload: EditablePortfolioPayload): EditablePortfolioPayload {
  const p = payload.profile;
  const sanitizedProfile: typeof PROFILE = {
    fullName: clampStr(p.fullName, 160, PROFILE.fullName) || PROFILE.fullName,
    degree: clampStr(p.degree, 60, PROFILE.degree),
    headlineRole: clampStr(p.headlineRole, 200, PROFILE.headlineRole),
    university: clampStr(p.university, 200, PROFILE.university),
    gpa: clampStr(p.gpa, 40, PROFILE.gpa),
    graduationPeriod: clampStr(p.graduationPeriod, 60, PROFILE.graduationPeriod),
    phone: clampStr(p.phone, 60, PROFILE.phone),
    phoneHref: clampStr(p.phoneHref, 80, PROFILE.phoneHref),
    email: clampStr(p.email, 160, PROFILE.email),
    linkedinUrl: clampStr(p.linkedinUrl, 300, PROFILE.linkedinUrl),
    instagramHandle: clampStr(p.instagramHandle, 80, PROFILE.instagramHandle),
    instagramUrl: clampStr(p.instagramUrl, 300, PROFILE.instagramUrl),
    address: clampStr(p.address, 300, PROFILE.address),
    shortLocation: clampStr(p.shortLocation, 160, PROFILE.shortLocation),
    portraitUrl: clampStr(p.portraitUrl, 500, PROFILE.portraitUrl),
    cvPdfUrl: clampStr(p.cvPdfUrl, 500, PROFILE.cvPdfUrl),
    cvDownloadName: clampStr(p.cvDownloadName, 160, PROFILE.cvDownloadName),
    bio: clampStr(p.bio, 1500, PROFILE.bio),
    languages: Array.isArray(p.languages)
      ? p.languages.slice(0, 10).map((item) => ({
          name: clampStr(item.name, 80),
          level: clampStr(item.level, 80),
        }))
      : [],
  };

  return {
    profile: sanitizedProfile,
    experiences: (payload.experiences || []).slice(0, 40).map((exp) => ({
      ...exp,
      id: clampStr(exp.id, 100) || `exp-${Date.now()}`,
      organization: clampStr(exp.organization, 160),
      role: clampStr(exp.role, 160),
      domainLabel: clampStr(exp.domainLabel, 80),
      location: clampStr(exp.location, 120),
      period: clampStr(exp.period, 80),
      summary: clampStr(exp.summary, 600),
      keyDeliverable: clampStr(exp.keyDeliverable, 260),
      responsibilities: (exp.responsibilities || [])
        .map((r) => clampStr(r, 400))
        .filter(Boolean)
        .slice(0, 15),
      appliedSkills: (exp.appliedSkills || [])
        .map((s) => clampStr(s, 80))
        .filter(Boolean)
        .slice(0, 12),
      logo: {
        src: clampStr(exp.logo?.src, 500),
        ...(exp.logo?.darkSrc ? { darkSrc: clampStr(exp.logo.darkSrc, 500) } : {}),
        ...(exp.logo?.wide ? { wide: true } : {}),
      },
    })),
    projects: (payload.projects || []).slice(0, 40).map((proj) => {
      const { imageUrl, evidencePhotos, ...restProj } = proj;
      const cleanedImageUrl = sanitizePhotoSrc(imageUrl);
      const cleanedPhotos = (evidencePhotos || [])
        .slice(0, 12)
        .map((ph) => ({
          src: sanitizePhotoSrc(ph.src),
          caption: clampStr(ph.caption, 200),
          locationDetail: clampStr(ph.locationDetail, 160),
          coords: clampStr(ph.coords, 80),
          altitude: clampStr(ph.altitude, 60),
          date: clampStr(ph.date, 60),
          ...(ph.isMap ? { isMap: true } : {}),
        }))
        .filter((ph) => ph.src.length > 0);
      return {
        ...restProj,
        id: clampStr(proj.id, 100) || `proj-${Date.now()}`,
        title: clampStr(proj.title, 260),
        shortTitle: clampStr(proj.shortTitle, 140),
        courseOrContext: clampStr(proj.courseOrContext, 180),
        role: clampStr(proj.role, 120),
        domainLabel: clampStr(proj.domainLabel, 80),
        location: clampStr(proj.location, 140),
        year: clampStr(proj.year, 30),
        summary: clampStr(proj.summary, 600),
        impact: clampStr(proj.impact, 400),
        details: (proj.details || [])
          .map((d) => clampStr(d, 400))
          .filter(Boolean)
          .slice(0, 15),
        appliedSkills: (proj.appliedSkills || [])
          .map((s) => clampStr(s, 80))
          .filter(Boolean)
          .slice(0, 12),
        ...(cleanedImageUrl ? { imageUrl: cleanedImageUrl } : {}),
        ...(cleanedPhotos.length > 0 ? { evidencePhotos: cleanedPhotos } : {}),
      };
    }),
    organizations: (payload.organizations || []).slice(0, 15).map((org) => ({
      id: clampStr(org.id, 100) || `org-${Date.now()}`,
      organization: clampStr(org.organization, 180),
      institution: clampStr(org.institution, 180),
      location: clampStr(org.location, 120),
      period: clampStr(org.period, 60),
      programs: (org.programs || []).slice(0, 20).map((prog) => {
        const cleanedPhotos = (prog.photos || [])
          .slice(0, 12)
          .map((ph) => ({
            src: sanitizePhotoSrc(ph.src),
            caption: clampStr(ph.caption, 200),
            context: clampStr(ph.context, 320),
            ...(ph.isDocument ? { isDocument: true } : {}),
          }))
          .filter((ph) => ph.src.length > 0);
        return {
          name: clampStr(prog.name, 160),
          role: clampStr(prog.role, 120),
          year: clampStr(prog.year, 40),
          focus: clampStr(prog.focus, 400),
          ...(prog.linkedProjectId ? { linkedProjectId: clampStr(prog.linkedProjectId, 100) } : {}),
          ...(cleanedPhotos.length > 0 ? { photos: cleanedPhotos } : {}),
        };
      }),
    })),
    certifications: (payload.certifications || []).slice(0, 25).map((cert) => ({
      id: clampStr(cert.id, 100) || `cert-${Date.now()}`,
      title: clampStr(cert.title, 200),
      issuer: clampStr(cert.issuer, 180),
      location: clampStr(cert.location, 120),
      date: clampStr(cert.date, 60),
      schemeType: clampStr(cert.schemeType, 120),
      summary: clampStr(cert.summary, 600),
      competencyAreas: (cert.competencyAreas || [])
        .map((c) => clampStr(c, 220))
        .filter(Boolean)
        .slice(0, 15),
      relatedExperienceIds: (cert.relatedExperienceIds || [])
        .map((id) => clampStr(id, 100))
        .filter(Boolean)
        .slice(0, 20),
    })),
    skills: (payload.skills || []).slice(0, 60).map((skill) => ({
      name: clampStr(skill.name, 100),
      category: skill.category,
      categoryLabel: clampStr(skill.categoryLabel, 80),
      description: clampStr(skill.description, 320),
      relatedExperienceIds: (skill.relatedExperienceIds || [])
        .map((id) => clampStr(id, 100))
        .filter(Boolean)
        .slice(0, 20),
      relatedProjectIds: (skill.relatedProjectIds || [])
        .map((id) => clampStr(id, 100))
        .filter(Boolean)
        .slice(0, 20),
    })),
    domainPillars: (payload.domainPillars || []).slice(0, 8).map((pillar) => ({
      ...pillar,
      id: clampStr(pillar.id, 60),
      label: clampStr(pillar.label, 80),
      shortLabel: clampStr(pillar.shortLabel, 40),
      detail: clampStr(pillar.detail, 180),
      evidence: clampStr(pillar.evidence, 280),
    })),
    careerMilestones: (payload.careerMilestones || []).slice(0, 15).map((ms) => ({
      year: clampStr(ms.year, 30),
      tag: clampStr(ms.tag, 120),
      expId: clampStr(ms.expId, 100),
      points: (ms.points || [])
        .map((pt) => clampStr(pt, 220))
        .filter(Boolean)
        .slice(0, 6),
    })),
    coursework: (payload.coursework || []).slice(0, 12).map((sem) => ({
      semester: Number(sem.semester) || 1,
      termLabel: clampStr(sem.termLabel, 60),
      courses: (sem.courses || [])
        .slice(0, 20)
        .map((c, idx) => {
          const cleanedDocs = (c.documents || [])
            .slice(0, 10)
            .map((d, dIdx) => {
              const cleanedSnapshots = Array.isArray(d.proofSnapshots)
                ? d.proofSnapshots
                    .slice(0, 20)
                    .map((snap, sIdx) => {
                      const cleanedImageSrc = sanitizePhotoSrc(snap.imageSrc);
                      return {
                        id: clampStr(snap.id, 80) || `snap-${dIdx}-${sIdx}`,
                        label: clampStr(snap.label, 140),
                        caption: clampStr(snap.caption, 320),
                        pageRef: clampStr(snap.pageRef, 40),
                        ...(cleanedImageSrc ? { imageSrc: cleanedImageSrc } : {}),
                        ...(typeof snap.pdfPage === 'number' ? { pdfPage: snap.pdfPage } : {}),
                        ...(typeof snap.cropTopRatio === 'number'
                          ? { cropTopRatio: snap.cropTopRatio }
                          : {}),
                      };
                    })
                    .filter((snap) => Boolean(snap.imageSrc) || typeof snap.pdfPage === 'number')
                : [];
              return {
                id: clampStr(d.id, 100) || `doc-${sem.semester}-${idx}-${dIdx}`,
                title: clampStr(d.title, 200),
                subtitle: clampStr(d.subtitle, 180),
                category: clampStr(d.category, 100),
                date: clampStr(d.date, 40),
                pages: Number(d.pages) || 1,
                src: clampStr(d.src, 500),
                downloadName: clampStr(d.downloadName, 160) || 'document.pdf',
                summary: clampStr(d.summary, 600),
                highlights: (d.highlights || [])
                  .map((h) => clampStr(h, 360))
                  .filter(Boolean)
                  .slice(0, 8),
                ...(cleanedSnapshots.length > 0 ? { proofSnapshots: cleanedSnapshots } : {}),
              };
            })
            .filter(
              (d) =>
                d.title.length > 0 &&
                (d.src.length > 0 || (Array.isArray(d.proofSnapshots) && d.proofSnapshots.length > 0))
            );
          return {
            code: clampStr(c.code, 40) || `MK-${sem.semester}-${idx + 1}`,
            name: clampStr(c.name, 180),
            sks: Number(c.sks) || 0,
            ...(c.focus ? { focus: clampStr(c.focus, 400) } : {}),
            ...(c.linkedProjectId ? { linkedProjectId: clampStr(c.linkedProjectId, 100) } : {}),
            ...(c.linkedExperienceId
              ? { linkedExperienceId: clampStr(c.linkedExperienceId, 100) }
              : {}),
            ...(cleanedDocs.length > 0 ? { documents: cleanedDocs } : {}),
          };
        })
        .filter((c) => c.name.length > 0),
    })),
  };
}

function sanitizeForFirestore(payload: EditablePortfolioPayload): EditablePortfolioPayload {
  return stripUndefinedDeep(sanitizeEditablePayload(payload));
}

export function extractEditablePayload(data: LocalizedPortfolioData): EditablePortfolioPayload {
  return {
    profile: {
      ...data.profile,
      languages: data.profile.languages.map((l) => ({ ...l })),
    },
    experiences: data.experiences.map((e) => ({
      ...e,
      responsibilities: [...e.responsibilities],
      appliedSkills: [...e.appliedSkills],
      logo: { ...e.logo },
    })),
    projects: data.projects.map((p) => ({
      ...p,
      details: [...p.details],
      appliedSkills: [...p.appliedSkills],
      ...(p.evidencePhotos
        ? { evidencePhotos: p.evidencePhotos.map((ph) => ({ ...ph })) }
        : {}),
    })),
    organizations: data.organizations.map((o) => ({
      ...o,
      programs: o.programs.map((pr) => ({
        ...pr,
        ...(pr.photos ? { photos: pr.photos.map((ph) => ({ ...ph })) } : {}),
      })),
    })),
    certifications: data.certifications.map((c) => ({
      ...c,
      competencyAreas: [...c.competencyAreas],
      relatedExperienceIds: [...c.relatedExperienceIds],
    })),
    skills: data.skills.map((s) => ({
      ...s,
      relatedExperienceIds: [...s.relatedExperienceIds],
      relatedProjectIds: [...s.relatedProjectIds],
    })),
    domainPillars: data.domainPillars.map((d) => ({ ...d })),
    careerMilestones: data.careerMilestones.map((m) => ({
      ...m,
      points: [...m.points],
    })),
    coursework: data.coursework.map((sem) => ({
      ...sem,
      courses: sem.courses.map((c) => ({
        ...c,
        ...(c.documents
          ? {
              documents: c.documents.map((d) => ({
                ...d,
                highlights: [...d.highlights],
                ...(d.proofSnapshots
                  ? { proofSnapshots: d.proofSnapshots.map((s) => ({ ...s })) }
                  : {}),
              })),
            }
          : {}),
      })),
    })),
  };
}

function isOwnerUser(u: User | null): boolean {
  if (!u || !u.email) return false;
  const normalized = u.email.toLowerCase();
  return (
    u.emailVerified === true &&
    OWNER_EMAILS.some((email) => email.toLowerCase() === normalized)
  );
}

export function PortfolioAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [previewAsVisitor, setPreviewAsVisitor] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [cloudOverrides, setCloudOverrides] = useState<
    Partial<Record<Language, EditablePortfolioPayload>>
  >({});
  const [hasCloudOverride, setHasCloudOverride] = useState<Record<Language, boolean>>({
    id: false,
    en: false,
  });

  const isVerifiedOwner = isOwnerUser(user);

  // Monitor Firebase Auth state and immediately reject any non-owner sign-in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (nextUser && !isOwnerUser(nextUser)) {
        // Immediately revoke unauthorized session — non-owners can never stay authenticated
        signOut(auth).catch(() => {});
        setUser(null);
        setAuthError('Akses ditolak. Akun Google ini bukan pemilik portofolio.');
        setEditorOpen(false);
      } else {
        setUser(nextUser);
        if (nextUser && isOwnerUser(nextUser)) {
          setAuthError(null);
          setGateOpen(false);
        } else {
          setEditorOpen(false);
          setPreviewAsVisitor(false);
        }
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Load public localized portfolio documents ('id' and 'en') from Firestore once on boot
  useEffect(() => {
    let active = true;
    const locales: Language[] = ['id', 'en'];

    async function loadPublicOverrides() {
      await Promise.all(
        locales.map(async (locale) => {
          const path = `portfolio_content/${locale}`;
          const ref = doc(db, 'portfolio_content', locale);
          try {
            const snapshot = await getDoc(ref);
            if (!active) return;
            if (snapshot.exists()) {
              const raw = snapshot.data();
              setCloudOverrides((prev) => ({
                ...prev,
                [locale]: {
                  profile: raw.profile,
                  experiences: raw.experiences,
                  projects: raw.projects,
                  organizations: raw.organizations,
                  certifications: raw.certifications,
                  skills: raw.skills,
                  domainPillars: raw.domainPillars,
                  careerMilestones: raw.careerMilestones,
                  coursework: raw.coursework,
                },
              }));
              setHasCloudOverride((prev) => ({ ...prev, [locale]: true }));
            } else {
              setCloudOverrides((prev) => {
                const next = { ...prev };
                delete next[locale];
                return next;
              });
              setHasCloudOverride((prev) => ({ ...prev, [locale]: false }));
            }
          } catch (error) {
            if (!active) return;
            const code = (error as { code?: string })?.code ?? '';
            if (code === 'permission-denied') {
              try {
                handleFirestoreError(error, OperationType.GET, path);
              } catch {
                // Keep bundled default content intact if rules deny access
              }
            }
            // For offline/transient network states, gracefully fall back to bundled default content
          }
        })
      );
    }

    loadPublicOverrides();

    return () => {
      active = false;
    };
  }, []);

  // Invisible owner entry points:
  // 1) Secret URL hash `#studio` (immediately stripped from URL bar to leave zero trace)
  // 2) Secret keyboard shortcut `Ctrl + Shift + E` / `Cmd + Shift + E`
  useEffect(() => {
    const checkHashTrigger = () => {
      if (window.location.hash === '#studio') {
        try {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}`
          );
        } catch {
          // ignore history restrictions
        }
        if (isOwnerUser(auth.currentUser)) {
          setPreviewAsVisitor(false);
          setEditorOpen(true);
        } else {
          setGateOpen(true);
        }
      }
    };

    const handleSecretShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (isOwnerUser(auth.currentUser)) {
          setPreviewAsVisitor(false);
          setEditorOpen((prev) => !prev);
        } else {
          setGateOpen(true);
        }
      }
    };

    checkHashTrigger();
    window.addEventListener('hashchange', checkHashTrigger);
    window.addEventListener('keydown', handleSecretShortcut);
    return () => {
      window.removeEventListener('hashchange', checkHashTrigger);
      window.removeEventListener('keydown', handleSecretShortcut);
    };
  }, []);

  const signInAsOwner = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!isOwnerUser(result.user)) {
        await signOut(auth);
        setAuthError('Akses ditolak. Hanya email pemilik terverifikasi yang dapat masuk.');
        return false;
      }
      setGateOpen(false);
      setPreviewAsVisitor(false);
      setEditorOpen(true);
      return true;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return false;
      }
      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Domain "${window.location.hostname}" belum terdaftar di Authorized Domains pada Firebase Authentication.`
        );
        return false;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError('Popup login Google diblokir browser. Izinkan popup untuk situs ini lalu coba lagi.');
        return false;
      }
      setAuthError(
        `Login Google gagal (${code || 'error tidak diketahui'}). Pastikan popup diizinkan dan domain sudah terdaftar di Firebase.`
      );
      return false;
    }
  }, []);

  const signOutOwner = useCallback(async () => {
    setEditorOpen(false);
    setGateOpen(false);
    setPreviewAsVisitor(false);
    await signOut(auth);
  }, []);

  const saveLocaleContent = useCallback(
    async (locale: Language, payload: EditablePortfolioPayload) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !isOwnerUser(currentUser)) {
        throw new Error('Unauthorized: only the verified portfolio owner can save changes.');
      }

      const path = `portfolio_content/${locale}`;
      const ref = doc(db, 'portfolio_content', locale);
      const sanitized = sanitizeForFirestore(payload);

      setIsSaving(true);
      let isUpdate = hasCloudOverride[locale];
      try {
        const existingSnap = await getDoc(ref);
        isUpdate = existingSnap.exists();
        if (isUpdate) {
          await updateDoc(ref, {
            ...sanitized,
            updatedByUid: currentUser.uid,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            locale,
            ...sanitized,
            updatedByUid: currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setCloudOverrides((prev) => ({ ...prev, [locale]: sanitized }));
        setHasCloudOverride((prev) => ({ ...prev, [locale]: true }));
      } catch (error) {
        handleFirestoreError(
          error,
          isUpdate ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      } finally {
        setIsSaving(false);
      }
    },
    [hasCloudOverride]
  );

  const resetLocaleToDefault = useCallback(async (locale: Language) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !isOwnerUser(currentUser)) {
      throw new Error('Unauthorized: only the verified portfolio owner can reset content.');
    }

    const path = `portfolio_content/${locale}`;
    const ref = doc(db, 'portfolio_content', locale);

    setIsSaving(true);
    try {
      await deleteDoc(ref);
      setCloudOverrides((prev) => {
        const next = { ...prev };
        delete next[locale];
        return next;
      });
      setHasCloudOverride((prev) => ({ ...prev, [locale]: false }));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    } finally {
      setIsSaving(false);
    }
  }, []);

  const value = useMemo<PortfolioAuthContextValue>(
    () => ({
      user,
      authReady,
      isVerifiedOwner,
      authError,
      clearAuthError: () => setAuthError(null),
      gateOpen,
      openGate: () => setGateOpen(true),
      closeGate: () => {
        setGateOpen(false);
        setAuthError(null);
      },
      editorOpen,
      openEditor: () => {
        if (isVerifiedOwner) {
          setPreviewAsVisitor(false);
          setEditorOpen(true);
        }
      },
      closeEditor: () => setEditorOpen(false),
      previewAsVisitor,
      setPreviewAsVisitor,
      signInAsOwner,
      signOutOwner,
      cloudOverrides,
      hasCloudOverride,
      isSaving,
      saveLocaleContent,
      resetLocaleToDefault,
    }),
    [
      user,
      authReady,
      isVerifiedOwner,
      authError,
      gateOpen,
      editorOpen,
      previewAsVisitor,
      signInAsOwner,
      signOutOwner,
      cloudOverrides,
      hasCloudOverride,
      isSaving,
      saveLocaleContent,
      resetLocaleToDefault,
    ]
  );

  return (
    <PortfolioAuthContext.Provider value={value}>{children}</PortfolioAuthContext.Provider>
  );
}

export function usePortfolioAuth(): PortfolioAuthContextValue {
  const ctx = useContext(PortfolioAuthContext);
  if (!ctx) {
    throw new Error('usePortfolioAuth must be used within a PortfolioAuthProvider');
  }
  return ctx;
}
