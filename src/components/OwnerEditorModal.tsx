import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  Briefcase,
  Camera,
  Check,
  Compass,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  EditablePortfolioPayload,
  extractEditablePayload,
  usePortfolioAuth,
} from '../context/PortfolioAuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useToast } from '../context/ToastContext';
import { Language } from '../data/localizedContent';
import {
  createProjectEntry,
  ExperienceDomain,
  INSTITUTION_LOGOS,
  ProjectDomain,
  pushProjectToPortfolioData,
  SkillCategory,
} from '../data/portfolioData';
import {
  createLocalPreviewUrl,
  processAndStoreProjectAsset,
  revokeLocalPreviewUrl,
  StoredProjectAsset,
} from '../utils/projectAssetManager';
import { generateAiImageMetadata } from '../utils/aiImageHelper';

type EditorTab =
  | 'profile'
  | 'experiences'
  | 'projects'
  | 'organizations'
  | 'certifications'
  | 'coursework'
  | 'skills'
  | 'overview';

const LOGO_PRESETS = [
  { label: 'Mayapada Hospital', value: INSTITUTION_LOGOS.mayapada },
  { label: 'PT PLN', value: INSTITUTION_LOGOS.pln },
  { label: 'Tirta Asasta Depok', value: INSTITUTION_LOGOS.tirtaAsasta },
  { label: 'DLH Kota Bogor', value: INSTITUTION_LOGOS.dlh },
  { label: 'IPB University', value: INSTITUTION_LOGOS.ipb },
];

const INPUT_CLS =
  'w-full px-3 py-2 text-xs rounded-[11px] ios-input text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none';

const LABEL_CLS =
  'block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1';

const MAX_PAYLOAD_BYTES = 860_000;

interface NewProjectFormState {
  title: string;
  domain: Exclude<ProjectDomain, 'all'>;
  year: string;
  description: string;
  imageUrl: string;
}

const INITIAL_NEW_PROJECT_FORM: NewProjectFormState = {
  title: '',
  domain: 'research-gis',
  year: String(new Date().getFullYear()),
  description: '',
  imageUrl: '',
};

export function OwnerEditorModal() {
  const {
    editorOpen,
    closeEditor,
    isVerifiedOwner,
    hasCloudOverride,
    isSaving,
    saveLocaleContent,
    resetLocaleToDefault,
  } = usePortfolioAuth();
  const { lang, getEffectiveData } = useLanguage();
  const toast = useToast();

  const [editLocale, setEditLocale] = useState<Language>(lang);
  const [activeSection, setActiveSection] = useState<EditorTab>('experiences');
  const [draft, setDraft] = useState<EditablePortfolioPayload | null>(null);
  const [dirty, setDirty] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [selectedSemIndex, setSelectedSemIndex] = useState(0);
  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [newProjectForm, setNewProjectForm] = useState<NewProjectFormState>(
    INITIAL_NEW_PROJECT_FORM
  );
  const [newProjectLocalPreview, setNewProjectLocalPreview] = useState<string | null>(null);
  const [newProjectAssetMeta, setNewProjectAssetMeta] = useState<StoredProjectAsset | null>(null);
  const [isProcessingNewProjectImage, setIsProcessingNewProjectImage] = useState(false);
  const [projectImagePreviews, setProjectImagePreviews] = useState<Record<string, string>>({});
  const [projectImageMeta, setProjectImageMeta] = useState<Record<string, StoredProjectAsset>>({});
  const [processingProjectImageId, setProcessingProjectImageId] = useState<string | null>(null);
  const [expandedCourseKey, setExpandedCourseKey] = useState<string | null>(null);
  const [processingCourseImageKey, setProcessingCourseImageKey] = useState<string | null>(null);
  const [aiBusyKey, setAiBusyKey] = useState<string | null>(null);

  // Sync draft when modal opens or locale switches
  useEffect(() => {
    if (!editorOpen || !isVerifiedOwner) return;
    setEditLocale(lang);
  }, [editorOpen, isVerifiedOwner, lang]);

  useEffect(() => {
    if (!editorOpen || !isVerifiedOwner) return;
    setDraft(extractEditablePayload(getEffectiveData(editLocale)));
    setDirty(false);
    setConfirmReset(false);
    setStatusMessage(null);
  }, [editorOpen, isVerifiedOwner, editLocale, getEffectiveData]);

  useEffect(() => {
    if (!editorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEditor();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editorOpen, closeEditor]);

  useEffect(() => {
    return () => {
      revokeLocalPreviewUrl(newProjectLocalPreview);
    };
  }, [newProjectLocalPreview]);

  useEffect(() => {
    return () => {
      Object.values(projectImagePreviews).forEach((url) => revokeLocalPreviewUrl(url));
    };
  }, [projectImagePreviews]);

  if (!editorOpen || !isVerifiedOwner || !draft) return null;

  const updateDraft = (updater: (prev: EditablePortfolioPayload) => EditablePortfolioPayload) => {
    setDraft((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
    setStatusMessage(null);
  };

  const handleSave = async () => {
    if (!draft) return;
    setStatusMessage(null);
    const approxBytes = new TextEncoder().encode(JSON.stringify(draft)).length;
    if (approxBytes > MAX_PAYLOAD_BYTES) {
      const msg =
        'Total ukuran data mendekati batas penyimpanan (1 MB). Kurangi jumlah foto yang diunggah atau gunakan tautan URL gambar.';
      setStatusMessage({ type: 'error', text: msg });
      toast.warning('Ukuran data mendekati batas', msg);
      return;
    }
    try {
      await saveLocaleContent(editLocale, draft);
      setDirty(false);
      const msg = `Perubahan versi ${editLocale.toUpperCase()} berhasil disimpan dan langsung live!`;
      setStatusMessage({ type: 'success', text: msg });
      toast.success('Portofolio tersimpan', msg);
    } catch (err) {
      const msg =
        err instanceof Error
          ? `Gagal menyimpan: ${err.message}`
          : 'Gagal menyimpan perubahan ke Firestore.';
      setStatusMessage({ type: 'error', text: msg });
      toast.error('Gagal menyimpan perubahan', msg);
    }
  };

  const handleProjectPhotoUpload = async (
    projectIndex: number,
    file: File | undefined,
    replacePhotoIndex?: number
  ) => {
    if (!file) return;
    setStatusMessage(null);
    try {
      const storedAsset = await processAndStoreProjectAsset(file);
      updateDraft((d) => ({
        ...d,
        projects: d.projects.map((item, i) => {
          if (i !== projectIndex) return item;
          const existing = item.evidencePhotos ? [...item.evidencePhotos] : [];
          if (typeof replacePhotoIndex === 'number' && existing[replacePhotoIndex]) {
            existing[replacePhotoIndex] = {
              ...existing[replacePhotoIndex],
              src: storedAsset.url,
            };
          } else {
            existing.push({
              src: storedAsset.url,
              caption: item.shortTitle || 'Dokumentasi kegiatan',
              locationDetail: item.location || '',
              coords: '',
              altitude: '',
              date: item.year || '',
            });
          }
          return { ...item, evidencePhotos: existing.slice(0, 12) };
        }),
      }));
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memproses gambar.',
      });
    }
  };

  const handleNewProjectImageFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setStatusMessage(null);
    revokeLocalPreviewUrl(newProjectLocalPreview);
    const previewUrl = createLocalPreviewUrl(file);
    setNewProjectLocalPreview(previewUrl);
    setIsProcessingNewProjectImage(true);
    try {
      const storedAsset = await processAndStoreProjectAsset(file);
      setNewProjectForm((prev) => ({ ...prev, imageUrl: storedAsset.url }));
      setNewProjectAssetMeta(storedAsset);
      setStatusMessage({
        type: 'success',
        text: `Gambar "${storedAsset.fileName}" siap (${storedAsset.sizeKb} KB, ${storedAsset.width}×${storedAsset.height} px).`,
      });
    } catch (err) {
      revokeLocalPreviewUrl(previewUrl);
      setNewProjectLocalPreview(null);
      setNewProjectAssetMeta(null);
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memproses file gambar proyek.',
      });
    } finally {
      setIsProcessingNewProjectImage(false);
    }
  };

  const handleExistingProjectImageUpload = async (
    projectIndex: number,
    projectId: string,
    file: File | undefined
  ) => {
    if (!file) return;
    setStatusMessage(null);
    revokeLocalPreviewUrl(projectImagePreviews[projectId]);
    const previewUrl = createLocalPreviewUrl(file);
    setProjectImagePreviews((prev) => ({ ...prev, [projectId]: previewUrl }));
    setProcessingProjectImageId(projectId);
    try {
      const storedAsset = await processAndStoreProjectAsset(file);
      updateDraft((d) => ({
        ...d,
        projects: d.projects.map((item, i) =>
          i === projectIndex ? { ...item, imageUrl: storedAsset.url } : item
        ),
      }));
      setProjectImageMeta((prev) => ({ ...prev, [projectId]: storedAsset }));
      setStatusMessage({
        type: 'success',
        text: `Gambar proyek diperbarui (${storedAsset.sizeKb} KB). Klik "Simpan Perubahan" untuk mempublikasikan.`,
      });
    } catch (err) {
      revokeLocalPreviewUrl(previewUrl);
      setProjectImagePreviews((prev) => {
        const next = { ...prev };
        delete next[projectId];
        return next;
      });
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memproses gambar proyek.',
      });
    } finally {
      setProcessingProjectImageId(null);
    }
  };

  const handleCourseImageUpload = async (
    semIndex: number,
    courseIndex: number,
    file: File | undefined,
    replaceTarget?: { docIdx: number; snapIdx: number }
  ) => {
    if (!file) return;
    const courseKey = `${semIndex}-${courseIndex}`;
    setStatusMessage(null);
    setProcessingCourseImageKey(courseKey);
    try {
      const storedAsset = await processAndStoreProjectAsset(file);
      const baseLabel = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      updateDraft((d) => ({
        ...d,
        coursework: d.coursework.map((sem, sIdx) => {
          if (sIdx !== semIndex) return sem;
          return {
            ...sem,
            courses: sem.courses.map((course, cIdx) => {
              if (cIdx !== courseIndex) return course;
              const existingDocs = course.documents
                ? course.documents.map((doc) => ({
                    ...doc,
                    proofSnapshots: doc.proofSnapshots ? [...doc.proofSnapshots] : [],
                  }))
                : [];

              if (
                replaceTarget &&
                existingDocs[replaceTarget.docIdx]?.proofSnapshots?.[replaceTarget.snapIdx]
              ) {
                existingDocs[replaceTarget.docIdx].proofSnapshots[replaceTarget.snapIdx] = {
                  ...existingDocs[replaceTarget.docIdx].proofSnapshots[replaceTarget.snapIdx],
                  imageSrc: storedAsset.url,
                };
              } else {
                const newSnap = {
                  id: `snap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  label: baseLabel || course.name || 'Dokumentasi Mata Kuliah',
                  caption: '',
                  pageRef: '',
                  imageSrc: storedAsset.url,
                };
                const targetDocIdx = existingDocs.findIndex((doc) => !doc.src);
                if (targetDocIdx >= 0) {
                  existingDocs[targetDocIdx].proofSnapshots = [
                    ...(existingDocs[targetDocIdx].proofSnapshots ?? []),
                    newSnap,
                  ].slice(0, 20);
                } else {
                  existingDocs.push({
                    id: `doc-${sem.semester}-${courseIndex}-${Date.now()}`,
                    title: course.name || 'Dokumentasi Mata Kuliah',
                    subtitle:
                      editLocale === 'en' ? 'Course Documentation' : 'Dokumentasi Mata Kuliah',
                    category: editLocale === 'en' ? 'Documentation' : 'Dokumentasi',
                    date: sem.termLabel || '',
                    pages: 1,
                    src: '',
                    downloadName: 'document.pdf',
                    summary: course.focus || course.name || '',
                    highlights: [],
                    proofSnapshots: [newSnap],
                  });
                }
              }

              return { ...course, documents: existingDocs.slice(0, 10) };
            }),
          };
        }),
      }));
      const okMsg = `Gambar "${storedAsset.fileName}" ditambahkan (${storedAsset.sizeKb} KB). Klik "Simpan ke Live" untuk mempublikasikan.`;
      setStatusMessage({ type: 'success', text: okMsg });
      toast.success('Gambar mata kuliah siap', okMsg);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gagal memproses gambar mata kuliah.';
      setStatusMessage({ type: 'error', text: errMsg });
      toast.error('Gagal menambahkan gambar', errMsg);
    } finally {
      setProcessingCourseImageKey(null);
    }
  };

  const handleAddCourseImageUrl = (semIndex: number, courseIndex: number) => {
    updateDraft((d) => ({
      ...d,
      coursework: d.coursework.map((sem, sIdx) => {
        if (sIdx !== semIndex) return sem;
        return {
          ...sem,
          courses: sem.courses.map((course, cIdx) => {
            if (cIdx !== courseIndex) return course;
            const existingDocs = course.documents
              ? course.documents.map((doc) => ({
                  ...doc,
                  proofSnapshots: doc.proofSnapshots ? [...doc.proofSnapshots] : [],
                }))
              : [];
            const newSnap = {
              id: `snap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              label: course.name || 'Dokumentasi Mata Kuliah',
              caption: '',
              pageRef: '',
              imageSrc: '',
            };
            const targetDocIdx = existingDocs.findIndex((doc) => !doc.src);
            if (targetDocIdx >= 0) {
              existingDocs[targetDocIdx].proofSnapshots = [
                ...(existingDocs[targetDocIdx].proofSnapshots ?? []),
                newSnap,
              ].slice(0, 20);
            } else {
              existingDocs.push({
                id: `doc-${sem.semester}-${courseIndex}-${Date.now()}`,
                title: course.name || 'Dokumentasi Mata Kuliah',
                subtitle:
                  editLocale === 'en' ? 'Course Documentation' : 'Dokumentasi Mata Kuliah',
                category: editLocale === 'en' ? 'Documentation' : 'Dokumentasi',
                date: sem.termLabel || '',
                pages: 1,
                src: '',
                downloadName: 'document.pdf',
                summary: course.focus || course.name || '',
                highlights: [],
                proofSnapshots: [newSnap],
              });
            }
            return { ...course, documents: existingDocs.slice(0, 10) };
          }),
        };
      }),
    }));
  };

  const handleAiFillNewProject = async () => {
    if (!newProjectForm.imageUrl.trim()) {
      const msg = 'Unggah gambar proyek terlebih dahulu agar AI bisa membuat judul dan deskripsi otomatis.';
      setStatusMessage({ type: 'error', text: msg });
      toast.warning('Gambar belum tersedia', msg);
      return;
    }
    setStatusMessage(null);
    setAiBusyKey('new-project');
    try {
      const suggestion = await generateAiImageMetadata({
        imageSrc: newProjectForm.imageUrl,
        locale: editLocale,
        targetType: 'project-cover',
        contextTitle: newProjectForm.title,
      });
      setNewProjectForm((prev) => ({
        ...prev,
        title: suggestion.title || prev.title,
        description: suggestion.description || prev.description,
      }));
      const msg = 'Judul & deskripsi proyek berhasil diisi otomatis oleh AI. Anda tetap dapat mengeditnya.';
      setStatusMessage({ type: 'success', text: msg });
      toast.success('Diisi otomatis oleh AI', msg);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gagal mengisi otomatis dengan AI.';
      setStatusMessage({ type: 'error', text: errMsg });
      toast.error('Gagal mengisi otomatis', errMsg);
    } finally {
      setAiBusyKey(null);
    }
  };

  const handleAiFillProjectSummary = async (projectIndex: number, projId: string, imageSrc: string, contextTitle: string) => {
    if (!imageSrc.trim()) return;
    const key = `proj-cover-${projId}`;
    setStatusMessage(null);
    setAiBusyKey(key);
    try {
      const suggestion = await generateAiImageMetadata({
        imageSrc,
        locale: editLocale,
        targetType: 'project-cover',
        contextTitle,
      });
      updateDraft((d) => ({
        ...d,
        projects: d.projects.map((item, i) =>
          i === projectIndex
            ? {
                ...item,
                summary: suggestion.description || suggestion.title || item.summary,
              }
            : item
        ),
      }));
      const msg = 'Ringkasan proyek berhasil diisi otomatis oleh AI.';
      setStatusMessage({ type: 'success', text: msg });
      toast.success('Ringkasan diisi AI', msg);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gagal mengisi ringkasan otomatis.';
      setStatusMessage({ type: 'error', text: errMsg });
      toast.error('Gagal mengisi otomatis', errMsg);
    } finally {
      setAiBusyKey(null);
    }
  };

  const handleAiFillProjectPhoto = async (
    projectIndex: number,
    photoIndex: number,
    imageSrc: string,
    projectTitle: string
  ) => {
    if (!imageSrc.trim()) {
      const msg = 'Unggah gambar atau isi path aset lokal terlebih dahulu sebelum memakai AI.';
      setStatusMessage({ type: 'error', text: msg });
      toast.warning('Gambar belum tersedia', msg);
      return;
    }
    const key = `proj-photo-${projectIndex}-${photoIndex}`;
    setStatusMessage(null);
    setAiBusyKey(key);
    try {
      const suggestion = await generateAiImageMetadata({
        imageSrc,
        locale: editLocale,
        targetType: 'project-photo',
        contextTitle: projectTitle,
      });
      const captionText = suggestion.title || suggestion.description;
      updateDraft((d) => ({
        ...d,
        projects: d.projects.map((item, i) =>
          i === projectIndex && item.evidencePhotos
            ? {
                ...item,
                evidencePhotos: item.evidencePhotos.map((ph, j) =>
                  j === photoIndex ? { ...ph, caption: captionText || ph.caption } : ph
                ),
              }
            : item
        ),
      }));
      const msg = 'Keterangan foto proyek berhasil diisi otomatis oleh AI.';
      setStatusMessage({ type: 'success', text: msg });
      toast.success('Keterangan diisi AI', msg);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gagal membuat keterangan foto dengan AI.';
      setStatusMessage({ type: 'error', text: errMsg });
      toast.error('Gagal mengisi otomatis', errMsg);
    } finally {
      setAiBusyKey(null);
    }
  };

  const handleAiFillCoursePhoto = async (
    semIndex: number,
    courseIndex: number,
    docIdx: number,
    snapIdx: number,
    imageSrc: string,
    courseName: string
  ) => {
    if (!imageSrc.trim()) {
      const msg = 'Unggah foto atau isi path aset lokal terlebih dahulu sebelum memakai AI.';
      setStatusMessage({ type: 'error', text: msg });
      toast.warning('Gambar belum tersedia', msg);
      return;
    }
    const key = `course-photo-${semIndex}-${courseIndex}-${docIdx}-${snapIdx}`;
    setStatusMessage(null);
    setAiBusyKey(key);
    try {
      const suggestion = await generateAiImageMetadata({
        imageSrc,
        locale: editLocale,
        targetType: 'course-photo',
        contextTitle: courseName,
      });
      updateDraft((d) => ({
        ...d,
        coursework: d.coursework.map((sem, sIdx) => {
          if (sIdx !== semIndex) return sem;
          return {
            ...sem,
            courses: sem.courses.map((c, j) => {
              if (j !== courseIndex || !c.documents) return c;
              return {
                ...c,
                documents: c.documents.map((doc, dI) =>
                  dI === docIdx
                    ? {
                        ...doc,
                        proofSnapshots: (doc.proofSnapshots ?? []).map((s, sI) =>
                          sI === snapIdx
                            ? {
                                ...s,
                                label: suggestion.title || s.label,
                                caption: suggestion.description || s.caption,
                              }
                            : s
                        ),
                      }
                    : doc
                ),
              };
            }),
          };
        }),
      }));
      const msg = 'Judul & deskripsi gambar mata kuliah berhasil diisi otomatis oleh AI.';
      setStatusMessage({ type: 'success', text: msg });
      toast.success('Judul & deskripsi diisi AI', msg);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Gagal membuat judul/deskripsi dengan AI.';
      setStatusMessage({ type: 'error', text: errMsg });
      toast.error('Gagal mengisi otomatis', errMsg);
    } finally {
      setAiBusyKey(null);
    }
  };

  const handleAddNewProjectSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedTitle = newProjectForm.title.trim();
    const trimmedDesc = newProjectForm.description.trim();
    if (!trimmedTitle) {
      const msg = 'Judul proyek wajib diisi sebelum menambahkan proyek baru.';
      setStatusMessage({ type: 'error', text: msg });
      toast.warning('Formulir belum lengkap', msg);
      return;
    }
    if (!trimmedDesc) {
      const msg = 'Deskripsi singkat proyek wajib diisi.';
      setStatusMessage({ type: 'error', text: msg });
      toast.warning('Formulir belum lengkap', msg);
      return;
    }

    const newProject = createProjectEntry({
      title: trimmedTitle,
      domain: newProjectForm.domain,
      year: newProjectForm.year || String(new Date().getFullYear()),
      description: trimmedDesc,
      imageUrl: newProjectForm.imageUrl || undefined,
      locale: editLocale,
    });

    if (editLocale === 'id') {
      pushProjectToPortfolioData(newProject);
    }

    updateDraft((d) => ({
      ...d,
      projects: [newProject, ...d.projects],
    }));

    revokeLocalPreviewUrl(newProjectLocalPreview);
    setNewProjectLocalPreview(null);
    setNewProjectAssetMeta(null);
    setNewProjectForm(INITIAL_NEW_PROJECT_FORM);
    setShowNewProjectForm(false);
    const addedMsg = `Proyek "${newProject.shortTitle}" berhasil ditambahkan ke daftar. Klik "Simpan Perubahan" agar live.`;
    setStatusMessage({ type: 'success', text: addedMsg });
    toast.success('Proyek ditambahkan', addedMsg);
  };

  const handleReset = async () => {
    setStatusMessage(null);
    try {
      await resetLocaleToDefault(editLocale);
      setConfirmReset(false);
      setDirty(false);
      const resetMsg = `Versi ${editLocale.toUpperCase()} dikembalikan ke data bawaan.`;
      setStatusMessage({ type: 'success', text: resetMsg });
      toast.success('Data dikembalikan', resetMsg);
    } catch (err) {
      const errMsg =
        err instanceof Error
          ? `Gagal mereset: ${err.message}`
          : 'Gagal mengembalikan ke data bawaan.';
      setStatusMessage({ type: 'error', text: errMsg });
      toast.error('Gagal mereset data', errMsg);
    }
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= arr.length) return arr;
    const copy = [...arr];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    return copy;
  };

  const sectionTabs: { id: EditorTab; label: string; count?: number; icon: typeof User }[] = [
    { id: 'profile', label: 'Profil & Kontak', icon: User },
    { id: 'experiences', label: 'Riwayat Kerja', count: draft.experiences.length, icon: Briefcase },
    { id: 'projects', label: 'Proyek & Riset', count: draft.projects.length, icon: FolderKanban },
    {
      id: 'organizations',
      label: 'Organisasi',
      count: draft.organizations[0]?.programs.length ?? 0,
      icon: Users,
    },
    {
      id: 'certifications',
      label: 'Sertifikasi',
      count: draft.certifications.length,
      icon: Award,
    },
    {
      id: 'coursework',
      label: 'Mata Kuliah',
      count: draft.coursework.reduce((sum, s) => sum + s.courses.length, 0),
      icon: BookOpen,
    },
    { id: 'skills', label: 'Keahlian', count: draft.skills.length, icon: Layers },
    { id: 'overview', label: 'Peta & Linimasa', icon: Compass },
  ];

  return (
    <div
      className="fixed inset-0 z-[75] bg-slate-950/50 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 modal-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-studio-title"
    >
      <div className="w-full max-w-6xl h-[92vh] ios-glass-modal rounded-[20px] flex flex-col overflow-hidden modal-dialog-enter">
        {/* Top Studio Toolbar */}
        <div className="px-4 sm:px-5 py-3.5 bg-white/45 dark:bg-white/[0.03] border-b border-slate-200/60 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h2
                id="owner-studio-title"
                className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 leading-tight"
              >
                Studio Editor Portofolio
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {dirty
                  ? 'Ada perubahan belum disimpan'
                  : hasCloudOverride[editLocale]
                  ? `Tersinkron ke cloud (${editLocale.toUpperCase()})`
                  : `Menggunakan data bawaan (${editLocale.toUpperCase()})`}
              </p>
            </div>

            {/* Locale Selector */}
            <div
              role="group"
              aria-label="Pilih bahasa yang diedit"
              className="inline-flex items-center gap-1 p-1 rounded-[12px] neu-well"
            >
              <button
                type="button"
                onClick={() => setEditLocale('id')}
                className={`px-2.5 py-1 rounded-[9px] text-xs font-bold transition-all cursor-pointer ${
                  editLocale === 'id'
                    ? 'neu-thumb text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Indonesia (ID)
              </button>
              <button
                type="button"
                onClick={() => setEditLocale('en')}
                className={`px-2.5 py-1 rounded-[9px] text-xs font-bold transition-all cursor-pointer ${
                  editLocale === 'en'
                    ? 'neu-thumb text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                English (EN)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasCloudOverride[editLocale] && !confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[11px] neu-btn text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Default</span>
              </button>
            )}

            {confirmReset && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[11px] bg-rose-50/90 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700 text-xs">
                <span className="font-semibold text-rose-700 dark:text-rose-300">Yakin reset?</span>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isSaving}
                  className="px-2 py-0.5 rounded-[8px] bg-rose-600 text-white font-bold cursor-pointer"
                >
                  Ya
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 rounded-[8px] neu-btn text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[11px] neu-btn-primary text-white dark:text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Menyimpan...' : 'Simpan ke Live'}</span>
            </button>

            <button
              type="button"
              onClick={closeEditor}
              aria-label="Tutup studio editor"
              className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status Feedback Banner */}
        {statusMessage && (
          <div
            className={`px-5 py-2 text-xs font-semibold flex items-center justify-between gap-2 shrink-0 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-b border-emerald-200/80 dark:border-emerald-800/60'
                : 'bg-rose-50/90 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-b border-rose-200/80 dark:border-rose-800/60'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {statusMessage.type === 'success' && <Check className="w-3.5 h-3.5" />}
              {statusMessage.text}
            </span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-current opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Body: Left Section Nav + Right Editor Form */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          <aside className="md:w-56 shrink-0 bg-white/35 dark:bg-slate-950/35 border-b md:border-b-0 md:border-r border-slate-200/60 dark:border-white/10 p-2.5 overflow-x-auto md:overflow-y-auto">
            <div className="flex md:flex-col gap-1">
              {sectionTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSection(tab.id)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-[11px] text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'neu-btn-primary text-white dark:text-slate-950'
                        : 'ios-nav-item text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </span>
                    {tab.count !== undefined && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          isActive
                            ? 'text-slate-300 dark:text-slate-700'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Scrollable Editor Canvas */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50/40 dark:bg-slate-950/30">
            {/* 1. PROFILE EDITOR */}
            {activeSection === 'profile' && (
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                  Profil Utama & Kontak ({editLocale.toUpperCase()})
                </h3>
                <div className="bg-white dark:bg-[#0E1B28] border border-[#DAE6F0] dark:border-[#1D3145] rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLS}>Nama Lengkap</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.fullName}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, fullName: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Gelar</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.degree}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, degree: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Bidang / Headline Role</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.headlineRole}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, headlineRole: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Universitas / Fakultas</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.university}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, university: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>IPK / GPA</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.gpa}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, gpa: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Periode Studi</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.graduationPeriod}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, graduationPeriod: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Lokasi Singkat</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.shortLocation}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, shortLocation: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Email Publik</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.email}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, email: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Nomor Telepon (Tampilan)</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.phone}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, phone: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Tautan Telepon (tel:...)</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.phoneHref}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, phoneHref: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>URL LinkedIn</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.linkedinUrl}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, linkedinUrl: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Instagram Handle</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.instagramHandle}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, instagramHandle: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>URL Instagram</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.instagramUrl}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, instagramUrl: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>URL Foto Profil</label>
                    <input
                      className={INPUT_CLS}
                      value={draft.profile.portraitUrl}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, portraitUrl: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={LABEL_CLS}>Ringkasan Bio</label>
                    <textarea
                      rows={3}
                      className={INPUT_CLS}
                      value={draft.profile.bio}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          profile: { ...d.profile, bio: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 2. EXPERIENCES EDITOR */}
            {activeSection === 'experiences' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                    Riwayat Kerja & Magang ({draft.experiences.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => ({
                        ...d,
                        experiences: [
                          {
                            id: `exp-${Date.now()}`,
                            organization: 'Nama Perusahaan / Instansi',
                            role: 'Posisi / Jabatan Baru',
                            type: 'Pengalaman Kerja',
                            domain: 'hse',
                            domainLabel: 'HSE & K3',
                            location: 'Jakarta',
                            period: '2026 – Kini',
                            startYear: 2026,
                            isCurrent: false,
                            summary: 'Ringkasan singkat peran dan tanggung jawab.',
                            responsibilities: ['Tanggung jawab utama pertama'],
                            appliedSkills: ['K3 & HSE'],
                            keyDeliverable: 'Keluaran utama peran',
                            logo: { ...INSTITUTION_LOGOS.ipb },
                          },
                          ...d.experiences,
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-primary-accent text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Pengalaman</span>
                  </button>
                </div>

                {draft.experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="bg-white dark:bg-[#0E1B28] border border-[#DAE6F0] dark:border-[#1D3145] rounded-2xl p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5EFF7] dark:border-[#1A2D40]">
                      <span className="font-display text-sm font-bold text-sky-700 dark:text-sky-400">
                        #{idx + 1} · {exp.role || 'Tanpa Judul'} — {exp.organization}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: moveItem(d.experiences, idx, -1),
                            }))
                          }
                          disabled={idx === 0}
                          aria-label="Geser ke atas"
                          className="w-7 h-7 rounded-lg border border-[#D4E3EF] dark:border-[#1E3348] flex items-center justify-center text-[#465E72] dark:text-[#9BB4C9] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: moveItem(d.experiences, idx, 1),
                            }))
                          }
                          disabled={idx === draft.experiences.length - 1}
                          aria-label="Geser ke bawah"
                          className="w-7 h-7 rounded-lg border border-[#D4E3EF] dark:border-[#1E3348] flex items-center justify-center text-[#465E72] dark:text-[#9BB4C9] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: d.experiences.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Hapus pengalaman"
                          className="w-7 h-7 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div>
                        <label className={LABEL_CLS}>Posisi / Role</label>
                        <input
                          className={INPUT_CLS}
                          value={exp.role}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: d.experiences.map((item, i) =>
                                i === idx ? { ...item, role: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Instansi / Perusahaan</label>
                        <input
                          className={INPUT_CLS}
                          value={exp.organization}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: d.experiences.map((item, i) =>
                                i === idx ? { ...item, organization: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Periode</label>
                        <input
                          className={INPUT_CLS}
                          value={exp.period}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: d.experiences.map((item, i) =>
                                i === idx ? { ...item, period: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Lokasi</label>
                        <input
                          className={INPUT_CLS}
                          value={exp.location}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: d.experiences.map((item, i) =>
                                i === idx ? { ...item, location: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Jenis</label>
                        <select
                          className={INPUT_CLS}
                          value={exp.type}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: d.experiences.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      type: e.target.value as 'Magang' | 'Pengalaman Kerja',
                                    }
                                  : item
                              ),
                            }))
                          }
                        >
                          <option value="Magang">Magang</option>
                          <option value="Pengalaman Kerja">Pengalaman Kerja</option>
                        </select>
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Domain</label>
                        <select
                          className={INPUT_CLS}
                          value={exp.domain}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: d.experiences.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      domain: e.target.value as Exclude<ExperienceDomain, 'all'>,
                                    }
                                  : item
                              ),
                            }))
                          }
                        >
                          <option value="hse">HSE & K3</option>
                          <option value="water">Water Treatment</option>
                          <option value="environment">Tata Lingkungan</option>
                          <option value="academic">Akademik</option>
                        </select>
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Label Domain</label>
                        <input
                          className={INPUT_CLS}
                          value={exp.domainLabel}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              experiences: d.experiences.map((item, i) =>
                                i === idx ? { ...item, domainLabel: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Logo Instansi (Preset / URL)</label>
                        <div className="flex gap-1.5">
                          <input
                            className={INPUT_CLS}
                            value={exp.logo.src}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                experiences: d.experiences.map((item, i) =>
                                  i === idx
                                    ? { ...item, logo: { ...item.logo, src: e.target.value } }
                                    : item
                                ),
                              }))
                            }
                          />
                          <select
                            aria-label="Pilih preset logo"
                            className="px-2 py-2 text-[11px] rounded-xl bg-white dark:bg-[#0A1520] border border-[#CFE0EE] dark:border-[#1E3348] text-[#0C1926] dark:text-[#F0F7FC]"
                            value=""
                            onChange={(e) => {
                              const preset = LOGO_PRESETS.find((p) => p.label === e.target.value);
                              if (!preset) return;
                              updateDraft((d) => ({
                                ...d,
                                experiences: d.experiences.map((item, i) =>
                                  i === idx ? { ...item, logo: { ...preset.value } } : item
                                ),
                              }));
                            }}
                          >
                            <option value="">Preset</option>
                            {LOGO_PRESETS.map((p) => (
                              <option key={p.label} value={p.label}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex items-end pb-1.5">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0C1926] dark:text-[#ECF5FC] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={exp.isCurrent}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                experiences: d.experiences.map((item, i) =>
                                  i === idx ? { ...item, isCurrent: e.target.checked } : item
                                ),
                              }))
                            }
                            className="rounded border-sky-500 text-sky-600"
                          />
                          <span>Sedang Aktif (Current Role)</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLS}>Keluaran Utama (Key Deliverable)</label>
                      <input
                        className={INPUT_CLS}
                        value={exp.keyDeliverable}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            experiences: d.experiences.map((item, i) =>
                              i === idx ? { ...item, keyDeliverable: e.target.value } : item
                            ),
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLS}>
                        Daftar Tanggung Jawab (1 baris = 1 poin)
                      </label>
                      <textarea
                        rows={4}
                        className={INPUT_CLS}
                        value={exp.responsibilities.join('\n')}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            experiences: d.experiences.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    responsibilities: e.target.value.split('\n'),
                                  }
                                : item
                            ),
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLS}>Kompetensi Terkait (pisahkan dengan koma)</label>
                      <input
                        className={INPUT_CLS}
                        value={exp.appliedSkills.join(', ')}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            experiences: d.experiences.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    appliedSkills: e.target.value
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  }
                                : item
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 3. PROJECTS EDITOR */}
            {activeSection === 'projects' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                    Proyek & Riset ({draft.projects.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowNewProjectForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-primary-accent text-xs font-bold cursor-pointer"
                  >
                    {showNewProjectForm ? (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Tutup Form Proyek</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah Proyek Baru</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Dedicated Add New Project Form */}
                {showNewProjectForm && (
                  <form
                    onSubmit={handleAddNewProjectSubmit}
                    className="bg-[#F4F9FD] dark:bg-[#0B1724] border border-sky-200 dark:border-sky-900/70 rounded-2xl p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-sky-200/70 dark:border-sky-900/50">
                      <div>
                        <p className="font-display text-sm font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                          Tambah Entri Proyek Baru
                        </p>
                        <p className="text-[11px] text-[#536B7F] dark:text-[#8CA6BC]">
                          Isi detail proyek dan unggah gambar (opsional) untuk langsung ditampilkan bersama deskripsi.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div className="sm:col-span-2">
                        <label className={LABEL_CLS} htmlFor="new-project-title">
                          Judul Proyek *
                        </label>
                        <input
                          id="new-project-title"
                          required
                          className={INPUT_CLS}
                          placeholder="Contoh: Pemetaan Potensi Banjir DAS Ciliwung Berbasis QGIS"
                          value={newProjectForm.title}
                          onChange={(e) =>
                            setNewProjectForm((prev) => ({ ...prev, title: e.target.value }))
                          }
                        />
                      </div>

                      <div>
                        <label className={LABEL_CLS} htmlFor="new-project-domain">
                          Domain *
                        </label>
                        <select
                          id="new-project-domain"
                          className={INPUT_CLS}
                          value={newProjectForm.domain}
                          onChange={(e) =>
                            setNewProjectForm((prev) => ({
                              ...prev,
                              domain: e.target.value as Exclude<ProjectDomain, 'all'>,
                            }))
                          }
                        >
                          <option value="research-gis">Riset & GIS</option>
                          <option value="waste-treatment">Pengolahan Limbah</option>
                          <option value="conservation">Proyek Lapangan</option>
                          <option value="audit-sanitation">Audit & Sanitasi</option>
                          <option value="leadership">Organisasi & Event</option>
                        </select>
                      </div>

                      <div>
                        <label className={LABEL_CLS} htmlFor="new-project-year">
                          Tahun *
                        </label>
                        <input
                          id="new-project-year"
                          required
                          className={INPUT_CLS}
                          placeholder="2026"
                          value={newProjectForm.year}
                          onChange={(e) =>
                            setNewProjectForm((prev) => ({ ...prev, year: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300" htmlFor="new-project-description">
                          Deskripsi Proyek *
                        </label>
                        {newProjectForm.imageUrl && (
                          <button
                            type="button"
                            onClick={() => void handleAiFillNewProject()}
                            disabled={aiBusyKey === 'new-project' || isProcessingNewProjectImage}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/12 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-400/30 text-[10.5px] font-bold cursor-pointer disabled:opacity-50 transition-colors"
                          >
                            {aiBusyKey === 'new-project' ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Sparkles className="w-3 h-3" />
                            )}
                            <span>
                              {aiBusyKey === 'new-project'
                                ? 'Menganalisis gambar...'
                                : 'Isi Judul & Deskripsi (AI)'}
                            </span>
                          </button>
                        )}
                      </div>
                      <textarea
                        id="new-project-description"
                        required
                        rows={3}
                        className={INPUT_CLS}
                        placeholder="Jelaskan ruang lingkup, metode, dan hasil utama proyek secara ringkas..."
                        value={newProjectForm.description}
                        onChange={(e) =>
                          setNewProjectForm((prev) => ({ ...prev, description: e.target.value }))
                        }
                      />
                    </div>

                    {/* File-Input Image Uploader with Local Preview + Asset Management + Optional URL */}
                    <div className="space-y-2">
                      <label className={LABEL_CLS}>
                        Gambar Proyek (Upload File dengan Pratinjau atau URL — opsional)
                      </label>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl btn-primary-accent text-xs font-bold cursor-pointer shrink-0">
                          {isProcessingNewProjectImage ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isProcessingNewProjectImage ? 'Memproses...' : 'Pilih File Gambar'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              void handleNewProjectImageFileUpload(file);
                              e.target.value = '';
                            }}
                          />
                        </label>

                        <input
                          type="text"
                          className={INPUT_CLS}
                          placeholder="Atau tempel URL gambar (https://... / /assets/...)"
                          value={
                            newProjectForm.imageUrl.startsWith('data:image/')
                              ? ''
                              : newProjectForm.imageUrl
                          }
                          onChange={(e) => {
                            revokeLocalPreviewUrl(newProjectLocalPreview);
                            setNewProjectLocalPreview(null);
                            setNewProjectAssetMeta(null);
                            setNewProjectForm((prev) => ({
                              ...prev,
                              imageUrl: e.target.value,
                            }));
                          }}
                        />

                        {(newProjectLocalPreview || newProjectForm.imageUrl) && (
                          <button
                            type="button"
                            onClick={() => {
                              revokeLocalPreviewUrl(newProjectLocalPreview);
                              setNewProjectLocalPreview(null);
                              setNewProjectAssetMeta(null);
                              setNewProjectForm((prev) => ({ ...prev, imageUrl: '' }));
                            }}
                            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </div>

                      {(newProjectLocalPreview || newProjectForm.imageUrl) && (
                        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-[#0E1B28] border border-[#CFE0EE] dark:border-[#1E3348]">
                          <div className="w-20 h-14 rounded-lg overflow-hidden border border-[#D4E3EF] dark:border-[#1E3348] bg-slate-100 dark:bg-[#09121C] shrink-0">
                            <img
                              src={newProjectLocalPreview || newProjectForm.imageUrl}
                              alt="Pratinjau gambar proyek baru"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 text-[11px]">
                            <p className="font-semibold text-[#0C1926] dark:text-[#F0F7FC] flex items-center gap-1.5 truncate">
                              <ImageIcon className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                              <span className="truncate">
                                {newProjectAssetMeta
                                  ? `${newProjectAssetMeta.fileName} (Tersimpan di Asset Manager)`
                                  : 'Pratinjau Gambar Proyek'}
                              </span>
                            </p>
                            <p className="text-[#5A7286] dark:text-[#86A1B8] font-mono tabular-nums mt-0.5">
                              {newProjectAssetMeta
                                ? `${newProjectAssetMeta.width}×${newProjectAssetMeta.height} px · ${newProjectAssetMeta.sizeKb} KB`
                                : isProcessingNewProjectImage
                                  ? 'Memproses & mengompresi gambar...'
                                  : 'URL eksternal / lokal'}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-sky-200/70 dark:border-sky-900/50">
                      <button
                        type="button"
                        onClick={() => {
                          revokeLocalPreviewUrl(newProjectLocalPreview);
                          setNewProjectLocalPreview(null);
                          setNewProjectAssetMeta(null);
                          setNewProjectForm(INITIAL_NEW_PROJECT_FORM);
                          setShowNewProjectForm(false);
                        }}
                        className="px-3.5 py-2 rounded-xl border border-[#CFE0EE] dark:border-[#1E3348] text-xs font-semibold text-[#465E72] dark:text-[#96B0C6] hover:bg-white dark:hover:bg-[#0E1B28] cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={isProcessingNewProjectImage}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-primary-accent disabled:opacity-50 text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambahkan ke Daftar Proyek</span>
                      </button>
                    </div>
                  </form>
                )}

                {draft.projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="bg-white dark:bg-[#0E1B28] border border-[#DAE6F0] dark:border-[#1D3145] rounded-2xl p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5EFF7] dark:border-[#1A2D40]">
                      <span className="font-display text-sm font-bold text-sky-700 dark:text-sky-400">
                        #{idx + 1} · {proj.shortTitle || 'Proyek'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => ({
                              ...d,
                              projects: moveItem(d.projects, idx, -1),
                            }))
                          }
                          disabled={idx === 0}
                          className="w-7 h-7 rounded-lg border border-[#D4E3EF] dark:border-[#1E3348] flex items-center justify-center text-[#465E72] dark:text-[#9BB4C9] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => ({
                              ...d,
                              projects: moveItem(d.projects, idx, 1),
                            }))
                          }
                          disabled={idx === draft.projects.length - 1}
                          className="w-7 h-7 rounded-lg border border-[#D4E3EF] dark:border-[#1E3348] flex items-center justify-center text-[#465E72] dark:text-[#9BB4C9] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.filter((_, i) => i !== idx),
                            }))
                          }
                          className="w-7 h-7 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className={LABEL_CLS}>Judul Lengkap</label>
                        <input
                          className={INPUT_CLS}
                          value={proj.title}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((item, i) =>
                                i === idx ? { ...item, title: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Judul Singkat (Kartu)</label>
                        <input
                          className={INPUT_CLS}
                          value={proj.shortTitle}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((item, i) =>
                                i === idx ? { ...item, shortTitle: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Peran</label>
                        <input
                          className={INPUT_CLS}
                          value={proj.role}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((item, i) =>
                                i === idx ? { ...item, role: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Konteks / Mata Kuliah</label>
                        <input
                          className={INPUT_CLS}
                          value={proj.courseOrContext}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((item, i) =>
                                i === idx ? { ...item, courseOrContext: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Kategori Domain</label>
                        <select
                          className={INPUT_CLS}
                          value={proj.domain}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      domain: e.target.value as Exclude<ProjectDomain, 'all'>,
                                    }
                                  : item
                              ),
                            }))
                          }
                        >
                          <option value="research-gis">Riset & GIS</option>
                          <option value="waste-treatment">Limbah</option>
                          <option value="conservation">Proyek Lapangan</option>
                          <option value="audit-sanitation">Audit & Sanitasi</option>
                          <option value="leadership">Organisasi & Event</option>
                        </select>
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Label Domain</label>
                        <input
                          className={INPUT_CLS}
                          value={proj.domainLabel}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((item, i) =>
                                i === idx ? { ...item, domainLabel: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Lokasi</label>
                        <input
                          className={INPUT_CLS}
                          value={proj.location}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((item, i) =>
                                i === idx ? { ...item, location: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Tahun</label>
                        <input
                          className={INPUT_CLS}
                          value={proj.year}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((item, i) =>
                                i === idx ? { ...item, year: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLS}>Ringkasan Kartu</label>
                      <textarea
                        rows={2}
                        className={INPUT_CLS}
                        value={proj.summary}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            projects: d.projects.map((item, i) =>
                              i === idx ? { ...item, summary: e.target.value } : item
                            ),
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <label className={LABEL_CLS}>
                        Gambar Pendamping Deskripsi (imageUrl — Upload File atau URL opsional)
                      </label>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <label className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl btn-primary-accent text-[11px] font-bold cursor-pointer shrink-0">
                          {processingProjectImageId === proj.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {processingProjectImageId === proj.id
                              ? 'Memproses...'
                              : proj.imageUrl
                                ? 'Ganti Gambar'
                                : 'Upload Gambar'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              void handleExistingProjectImageUpload(idx, proj.id, file);
                              e.target.value = '';
                            }}
                          />
                        </label>

                        <input
                          className={INPUT_CLS}
                          placeholder={
                            proj.imageUrl?.startsWith('data:image/')
                              ? 'Gambar diunggah via Asset Manager (tempel URL jika ingin mengganti)'
                              : 'https://... atau /assets/...'
                          }
                          value={proj.imageUrl?.startsWith('data:image/') ? '' : (proj.imageUrl ?? '')}
                          onChange={(e) => {
                            revokeLocalPreviewUrl(projectImagePreviews[proj.id]);
                            setProjectImagePreviews((prev) => {
                              const next = { ...prev };
                              delete next[proj.id];
                              return next;
                            });
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      imageUrl: e.target.value.trim() ? e.target.value : undefined,
                                    }
                                  : item
                              ),
                            }));
                          }}
                        />

                        {(projectImagePreviews[proj.id] || proj.imageUrl) && (
                          <button
                            type="button"
                            onClick={() => {
                              revokeLocalPreviewUrl(projectImagePreviews[proj.id]);
                              setProjectImagePreviews((prev) => {
                                const next = { ...prev };
                                delete next[proj.id];
                                return next;
                              });
                              updateDraft((d) => ({
                                ...d,
                                projects: d.projects.map((item, i) =>
                                  i === idx ? { ...item, imageUrl: undefined } : item
                                ),
                              }));
                            }}
                            aria-label="Hapus gambar pendamping"
                            className="inline-flex items-center justify-center px-2.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {(projectImagePreviews[proj.id] || proj.imageUrl) && (
                        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F6FAFD] dark:bg-[#0A1520] border border-[#DCEBF7] dark:border-[#1A2F44]">
                          <div className="w-16 h-11 rounded-lg overflow-hidden border border-[#D4E3EF] dark:border-[#1E3348] bg-slate-100 dark:bg-[#09121C] shrink-0">
                            <img
                              src={projectImagePreviews[proj.id] || proj.imageUrl}
                              alt={proj.shortTitle}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 text-[11px]">
                            <p className="font-semibold text-[#0C1926] dark:text-[#F0F7FC] truncate">
                              {projectImageMeta[proj.id]
                                ? `${projectImageMeta[proj.id].fileName} (${projectImageMeta[proj.id].sizeKb} KB)`
                                : proj.imageUrl?.startsWith('data:image/')
                                  ? 'Gambar tersimpan dari unggahan perangkat'
                                  : 'Pratinjau gambar dari URL'}
                            </p>
                            <p className="text-[#5A7286] dark:text-[#86A1B8] truncate">
                              Tampil berdampingan dengan deskripsi di kartu & detail proyek.
                            </p>
                          </div>
                          {proj.imageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleAiFillProjectSummary(
                                  idx,
                                  proj.id,
                                  proj.imageUrl ?? '',
                                  proj.title
                                )
                              }
                              disabled={aiBusyKey === `proj-cover-${proj.id}`}
                              className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500/12 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-400/30 text-[10.5px] font-bold cursor-pointer disabled:opacity-50 shrink-0 transition-colors"
                            >
                              {aiBusyKey === `proj-cover-${proj.id}` ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              <span>
                                {aiBusyKey === `proj-cover-${proj.id}`
                                  ? 'Menganalisis...'
                                  : 'Isi Ringkasan AI'}
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className={LABEL_CLS}>Hasil / Dampak Utama</label>
                      <input
                        className={INPUT_CLS}
                        value={proj.impact}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            projects: d.projects.map((item, i) =>
                              i === idx ? { ...item, impact: e.target.value } : item
                            ),
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLS}>Detail Teknis (1 baris = 1 poin)</label>
                      <textarea
                        rows={3}
                        className={INPUT_CLS}
                        value={proj.details.join('\n')}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            projects: d.projects.map((item, i) =>
                              i === idx ? { ...item, details: e.target.value.split('\n') } : item
                            ),
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLS}>Keahlian Terkait (pisahkan koma)</label>
                      <input
                        className={INPUT_CLS}
                        value={proj.appliedSkills.join(', ')}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            projects: d.projects.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    appliedSkills: e.target.value
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  }
                                : item
                            ),
                          }))
                        }
                      />
                    </div>

                    {/* Evidence Photos / Activity Documentation Manager */}
                    <div className="pt-3 border-t border-[#E5EFF7] dark:border-[#1A2D40] space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#0C1926] dark:text-[#F0F7FC] inline-flex items-center gap-1.5">
                            <Camera className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                            <span>
                              Foto & Bukti Kegiatan ({proj.evidencePhotos?.length ?? 0})
                            </span>
                          </p>
                          <p className="text-[11px] text-[#5A7286] dark:text-[#86A1B8]">
                            Foto #1 otomatis tampil sebagai sampul kartu proyek. Foto dari perangkat dikompres otomatis.
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg btn-primary-accent text-[11px] font-bold cursor-pointer">
                            <Upload className="w-3 h-3" />
                            <span>Upload Foto</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                void handleProjectPhotoUpload(idx, file);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((d) => ({
                                ...d,
                                projects: d.projects.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        evidencePhotos: [
                                          ...(item.evidencePhotos ?? []),
                                          {
                                            src: '',
                                            caption: 'Dokumentasi kegiatan',
                                            locationDetail: item.location || '',
                                            coords: '',
                                            altitude: '',
                                            date: item.year || '',
                                          },
                                        ].slice(0, 12),
                                      }
                                    : item
                                ),
                              }))
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#CFE0EE] dark:border-[#1E3348] bg-[#F4F9FD] dark:bg-[#0A1520] hover:bg-sky-50 dark:hover:bg-[#13263A] text-[11px] font-semibold text-sky-700 dark:text-sky-400 cursor-pointer transition-colors"
                          >
                            <Link2 className="w-3 h-3" />
                            <span>Tambah via URL</span>
                          </button>
                        </div>
                      </div>

                      {proj.evidencePhotos && proj.evidencePhotos.length > 0 && (
                        <div className="space-y-2.5">
                          {proj.evidencePhotos.map((photo, pIdx) => {
                            const isUploadedDataUrl = photo.src.startsWith('data:image/');
                            return (
                              <div
                                key={`${proj.id}-photo-${pIdx}`}
                                className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#0A1520] border border-[#DCEBF7] dark:border-[#1A2F44] space-y-2.5"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-16 h-11 rounded-lg overflow-hidden bg-[#E6F1FA] dark:bg-[#122436] border border-[#CFE0EE] dark:border-[#1E354B] shrink-0 flex items-center justify-center">
                                      {photo.src ? (
                                        <img
                                          src={photo.src}
                                          alt={photo.caption || `Foto ${pIdx + 1}`}
                                          referrerPolicy="no-referrer"
                                          className={`w-full h-full ${
                                            photo.isMap ? 'object-contain bg-white p-0.5' : 'object-cover'
                                          }`}
                                        />
                                      ) : (
                                        <Camera className="w-4 h-4 text-[#7890A4]" />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400">
                                        Foto #{pIdx + 1}
                                        {pIdx === 0 ? ' · Sampul Kartu' : ''}
                                      </span>
                                      <p className="text-[11px] text-[#546C80] dark:text-[#8CA6BC] truncate">
                                        {photo.caption || 'Belum ada keterangan foto'}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <label
                                      title="Ganti gambar dari perangkat"
                                      className="h-7 px-2 rounded-lg border border-[#D4E3EF] dark:border-[#1E3348] bg-white dark:bg-[#0E1B28] hover:border-sky-400 inline-flex items-center gap-1 text-[10px] font-semibold text-[#3C556A] dark:text-[#9BB4C9] cursor-pointer"
                                    >
                                      <Upload className="w-3 h-3" />
                                      <span>Ganti</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          void handleProjectPhotoUpload(idx, file, pIdx);
                                          e.target.value = '';
                                        }}
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraft((d) => ({
                                          ...d,
                                          projects: d.projects.map((item, i) =>
                                            i === idx && item.evidencePhotos
                                              ? {
                                                  ...item,
                                                  evidencePhotos: moveItem(
                                                    item.evidencePhotos,
                                                    pIdx,
                                                    -1
                                                  ),
                                                }
                                              : item
                                          ),
                                        }))
                                      }
                                      disabled={pIdx === 0}
                                      className="w-7 h-7 rounded-lg border border-[#D4E3EF] dark:border-[#1E3348] flex items-center justify-center text-[#465E72] dark:text-[#9BB4C9] disabled:opacity-35 cursor-pointer"
                                    >
                                      <ArrowUp className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraft((d) => ({
                                          ...d,
                                          projects: d.projects.map((item, i) =>
                                            i === idx && item.evidencePhotos
                                              ? {
                                                  ...item,
                                                  evidencePhotos: moveItem(
                                                    item.evidencePhotos,
                                                    pIdx,
                                                    1
                                                  ),
                                                }
                                              : item
                                          ),
                                        }))
                                      }
                                      disabled={pIdx === (proj.evidencePhotos?.length ?? 0) - 1}
                                      className="w-7 h-7 rounded-lg border border-[#D4E3EF] dark:border-[#1E3348] flex items-center justify-center text-[#465E72] dark:text-[#9BB4C9] disabled:opacity-35 cursor-pointer"
                                    >
                                      <ArrowDown className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateDraft((d) => ({
                                          ...d,
                                          projects: d.projects.map((item, i) =>
                                            i === idx
                                              ? {
                                                  ...item,
                                                  evidencePhotos: (
                                                    item.evidencePhotos ?? []
                                                  ).filter((_, j) => j !== pIdx),
                                                }
                                              : item
                                          ),
                                        }))
                                      }
                                      className="w-7 h-7 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  <div className="sm:col-span-2">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                        Deskripsi Singkat / Keterangan Foto
                                      </label>
                                      {photo.src && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void handleAiFillProjectPhoto(
                                              idx,
                                              pIdx,
                                              photo.src,
                                              proj.title || proj.shortTitle
                                            )
                                          }
                                          disabled={aiBusyKey === `proj-photo-${idx}-${pIdx}`}
                                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/12 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-400/30 text-[10.5px] font-bold cursor-pointer disabled:opacity-50 transition-colors"
                                        >
                                          {aiBusyKey === `proj-photo-${idx}-${pIdx}` ? (
                                            <Loader2 className="w-3 h-3 animate-spin" />
                                          ) : (
                                            <Sparkles className="w-3 h-3" />
                                          )}
                                          <span>
                                            {aiBusyKey === `proj-photo-${idx}-${pIdx}`
                                              ? 'Mengisi...'
                                              : 'Isi Otomatis AI'}
                                          </span>
                                        </button>
                                      )}
                                    </div>
                                    <input
                                      className={INPUT_CLS}
                                      placeholder="Contoh: Survei lapangan & pengambilan sampel kualitas air"
                                      value={photo.caption}
                                      onChange={(e) =>
                                        updateDraft((d) => ({
                                          ...d,
                                          projects: d.projects.map((item, i) =>
                                            i === idx && item.evidencePhotos
                                              ? {
                                                  ...item,
                                                  evidencePhotos: item.evidencePhotos.map(
                                                    (ph, j) =>
                                                      j === pIdx
                                                        ? { ...ph, caption: e.target.value }
                                                        : ph
                                                  ),
                                                }
                                              : item
                                          ),
                                        }))
                                      }
                                    />
                                  </div>

                                  {!isUploadedDataUrl && (
                                    <div className="sm:col-span-2">
                                      <label className={LABEL_CLS}>URL Gambar</label>
                                      <input
                                        className={INPUT_CLS}
                                        placeholder="https://... atau /assets/..."
                                        value={photo.src}
                                        onChange={(e) =>
                                          updateDraft((d) => ({
                                            ...d,
                                            projects: d.projects.map((item, i) =>
                                              i === idx && item.evidencePhotos
                                                ? {
                                                    ...item,
                                                    evidencePhotos: item.evidencePhotos.map(
                                                      (ph, j) =>
                                                        j === pIdx
                                                          ? { ...ph, src: e.target.value }
                                                          : ph
                                                    ),
                                                  }
                                                : item
                                            ),
                                          }))
                                        }
                                      />
                                    </div>
                                  )}

                                  <div>
                                    <label className={LABEL_CLS}>Lokasi (opsional)</label>
                                    <input
                                      className={INPUT_CLS}
                                      placeholder="Contoh: Bogor, Jawa Barat"
                                      value={photo.locationDetail}
                                      onChange={(e) =>
                                        updateDraft((d) => ({
                                          ...d,
                                          projects: d.projects.map((item, i) =>
                                            i === idx && item.evidencePhotos
                                              ? {
                                                  ...item,
                                                  evidencePhotos: item.evidencePhotos.map(
                                                    (ph, j) =>
                                                      j === pIdx
                                                        ? { ...ph, locationDetail: e.target.value }
                                                        : ph
                                                  ),
                                                }
                                              : item
                                          ),
                                        }))
                                      }
                                    />
                                  </div>

                                  <div>
                                    <label className={LABEL_CLS}>Tanggal (opsional)</label>
                                    <input
                                      className={INPUT_CLS}
                                      placeholder="Contoh: Mei 2026"
                                      value={photo.date}
                                      onChange={(e) =>
                                        updateDraft((d) => ({
                                          ...d,
                                          projects: d.projects.map((item, i) =>
                                            i === idx && item.evidencePhotos
                                              ? {
                                                  ...item,
                                                  evidencePhotos: item.evidencePhotos.map(
                                                    (ph, j) =>
                                                      j === pIdx
                                                        ? { ...ph, date: e.target.value }
                                                        : ph
                                                  ),
                                                }
                                              : item
                                          ),
                                        }))
                                      }
                                    />
                                  </div>
                                </div>

                                <label className="inline-flex items-center gap-2 text-[11px] font-medium text-[#465E72] dark:text-[#96B0C6] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(photo.isMap)}
                                    onChange={(e) =>
                                      updateDraft((d) => ({
                                        ...d,
                                        projects: d.projects.map((item, i) =>
                                          i === idx && item.evidencePhotos
                                            ? {
                                                ...item,
                                                evidencePhotos: item.evidencePhotos.map((ph, j) =>
                                                  j === pIdx
                                                    ? { ...ph, isMap: e.target.checked }
                                                    : ph
                                                ),
                                              }
                                            : item
                                        ),
                                      }))
                                    }
                                    className="rounded border-[#CFE0EE] text-sky-600 focus:ring-sky-500"
                                  />
                                  <span>
                                    Format peta / dokumen (tampilkan utuh tanpa terpotong)
                                  </span>
                                </label>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 4. ORGANIZATIONS EDITOR */}
            {activeSection === 'organizations' && (
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                  Organisasi & Program Kerja
                </h3>
                {draft.organizations.map((org, orgIdx) => (
                  <div
                    key={org.id}
                    className="bg-white dark:bg-[#0E1B28] border border-[#DAE6F0] dark:border-[#1D3145] rounded-2xl p-4 sm:p-5 space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={LABEL_CLS}>Nama Organisasi</label>
                        <input
                          className={INPUT_CLS}
                          value={org.organization}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              organizations: d.organizations.map((o, i) =>
                                i === orgIdx ? { ...o, organization: e.target.value } : o
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Institusi</label>
                        <input
                          className={INPUT_CLS}
                          value={org.institution}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              organizations: d.organizations.map((o, i) =>
                                i === orgIdx ? { ...o, institution: e.target.value } : o
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Lokasi</label>
                        <input
                          className={INPUT_CLS}
                          value={org.location}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              organizations: d.organizations.map((o, i) =>
                                i === orgIdx ? { ...o, location: e.target.value } : o
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Periode</label>
                        <input
                          className={INPUT_CLS}
                          value={org.period}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              organizations: d.organizations.map((o, i) =>
                                i === orgIdx ? { ...o, period: e.target.value } : o
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E5EFF7] dark:border-[#1A2D40] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0C1926] dark:text-[#ECF5FC]">
                          Daftar Program ({org.programs.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => ({
                              ...d,
                              organizations: d.organizations.map((o, i) =>
                                i === orgIdx
                                  ? {
                                      ...o,
                                      programs: [
                                        ...o.programs,
                                        {
                                          name: 'Program Baru',
                                          role: 'Panitia / Koordinator',
                                          year: '2025',
                                          focus: 'Deskripsi fokus kegiatan.',
                                        },
                                      ],
                                    }
                                  : o
                              ),
                            }))
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg btn-primary-accent text-xs font-semibold cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Tambah Program</span>
                        </button>
                      </div>

                      {org.programs.map((prog, pIdx) => (
                        <div
                          key={pIdx}
                          className="p-3.5 rounded-xl bg-[#F6FAFD] dark:bg-[#0A1520] border border-[#DCEBF7] dark:border-[#1A2F44] space-y-2.5"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              className={INPUT_CLS}
                              placeholder="Nama program"
                              value={prog.name}
                              onChange={(e) =>
                                updateDraft((d) => ({
                                  ...d,
                                  organizations: d.organizations.map((o, i) =>
                                    i === orgIdx
                                      ? {
                                          ...o,
                                          programs: o.programs.map((pr, j) =>
                                            j === pIdx ? { ...pr, name: e.target.value } : pr
                                          ),
                                        }
                                      : o
                                  ),
                                }))
                              }
                            />
                            <input
                              className={INPUT_CLS}
                              placeholder="Peran"
                              value={prog.role}
                              onChange={(e) =>
                                updateDraft((d) => ({
                                  ...d,
                                  organizations: d.organizations.map((o, i) =>
                                    i === orgIdx
                                      ? {
                                          ...o,
                                          programs: o.programs.map((pr, j) =>
                                            j === pIdx ? { ...pr, role: e.target.value } : pr
                                          ),
                                        }
                                      : o
                                  ),
                                }))
                              }
                            />
                            <div className="flex gap-1.5">
                              <input
                                className={INPUT_CLS}
                                placeholder="Tahun"
                                value={prog.year}
                                onChange={(e) =>
                                  updateDraft((d) => ({
                                    ...d,
                                    organizations: d.organizations.map((o, i) =>
                                      i === orgIdx
                                        ? {
                                            ...o,
                                            programs: o.programs.map((pr, j) =>
                                              j === pIdx ? { ...pr, year: e.target.value } : pr
                                            ),
                                          }
                                        : o
                                    ),
                                  }))
                                }
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft((d) => ({
                                    ...d,
                                    organizations: d.organizations.map((o, i) =>
                                      i === orgIdx
                                        ? {
                                            ...o,
                                            programs: o.programs.filter((_, j) => j !== pIdx),
                                          }
                                        : o
                                    ),
                                  }))
                                }
                                className="w-9 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <input
                            className={INPUT_CLS}
                            placeholder="Fokus kegiatan"
                            value={prog.focus}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                organizations: d.organizations.map((o, i) =>
                                  i === orgIdx
                                    ? {
                                        ...o,
                                        programs: o.programs.map((pr, j) =>
                                          j === pIdx ? { ...pr, focus: e.target.value } : pr
                                        ),
                                      }
                                    : o
                                ),
                              }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 5. CERTIFICATIONS EDITOR */}
            {activeSection === 'certifications' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                    Sertifikasi Kompetensi ({draft.certifications.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => ({
                        ...d,
                        certifications: [
                          ...d.certifications,
                          {
                            id: `cert-${Date.now()}`,
                            title: 'Sertifikasi Baru',
                            issuer: 'Lembaga Penerbit',
                            location: 'Indonesia',
                            date: '2026',
                            schemeType: 'Sertifikasi Kompetensi',
                            summary: 'Ringkasan sertifikasi.',
                            competencyAreas: ['Unit kompetensi 1'],
                            relatedExperienceIds: [],
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-primary-accent text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Sertifikasi</span>
                  </button>
                </div>

                {draft.certifications.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="bg-white dark:bg-[#0E1B28] border border-[#DAE6F0] dark:border-[#1D3145] rounded-2xl p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-[#E5EFF7] dark:border-[#1A2D40]">
                      <span className="font-display text-sm font-bold text-sky-700 dark:text-sky-400">
                        #{idx + 1} · {cert.title}
                      </span>
                      {draft.certifications.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => ({
                              ...d,
                              certifications: d.certifications.filter((_, i) => i !== idx),
                            }))
                          }
                          className="w-7 h-7 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={LABEL_CLS}>Judul Sertifikasi</label>
                        <input
                          className={INPUT_CLS}
                          value={cert.title}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              certifications: d.certifications.map((c, i) =>
                                i === idx ? { ...c, title: e.target.value } : c
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Skema / Jenis</label>
                        <input
                          className={INPUT_CLS}
                          value={cert.schemeType}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              certifications: d.certifications.map((c, i) =>
                                i === idx ? { ...c, schemeType: e.target.value } : c
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Penerbit</label>
                        <input
                          className={INPUT_CLS}
                          value={cert.issuer}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              certifications: d.certifications.map((c, i) =>
                                i === idx ? { ...c, issuer: e.target.value } : c
                              ),
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Tanggal & Lokasi</label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            className={INPUT_CLS}
                            value={cert.date}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                certifications: d.certifications.map((c, i) =>
                                  i === idx ? { ...c, date: e.target.value } : c
                                ),
                              }))
                            }
                          />
                          <input
                            className={INPUT_CLS}
                            value={cert.location}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                certifications: d.certifications.map((c, i) =>
                                  i === idx ? { ...c, location: e.target.value } : c
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLS}>Ringkasan</label>
                      <textarea
                        rows={2}
                        className={INPUT_CLS}
                        value={cert.summary}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            certifications: d.certifications.map((c, i) =>
                              i === idx ? { ...c, summary: e.target.value } : c
                            ),
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLS}>Unit Kompetensi (1 baris = 1 unit)</label>
                      <textarea
                        rows={4}
                        className={INPUT_CLS}
                        value={cert.competencyAreas.join('\n')}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            certifications: d.certifications.map((c, i) =>
                              i === idx
                                ? { ...c, competencyAreas: e.target.value.split('\n') }
                                : c
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 6. COURSEWORK EDITOR */}
            {activeSection === 'coursework' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                    Daftar Mata Kuliah per Semester
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {draft.coursework.map((sem, sIdx) => (
                      <button
                        key={sem.semester}
                        type="button"
                        onClick={() => setSelectedSemIndex(sIdx)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          selectedSemIndex === sIdx
                            ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-[#06131F]'
                            : 'bg-white dark:bg-[#0E1B28] border border-[#D4E3EF] dark:border-[#1E3348] text-[#465E72] dark:text-[#9BB4C9]'
                        }`}
                      >
                        Sem {sem.semester}
                      </button>
                    ))}
                  </div>
                </div>

                {draft.coursework[selectedSemIndex] && (
                  <div className="bg-white dark:bg-[#0E1B28] border border-[#DAE6F0] dark:border-[#1D3145] rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5EFF7] dark:border-[#1A2D40]">
                      <div>
                        <p className="text-sm font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                          Semester {draft.coursework[selectedSemIndex].semester}
                        </p>
                        <p className="text-[11px] text-[#546C80] dark:text-[#8CA6BC]">
                          {draft.coursework[selectedSemIndex].termLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => ({
                            ...d,
                            coursework: d.coursework.map((sem, sIdx) =>
                              sIdx === selectedSemIndex
                                ? {
                                    ...sem,
                                    courses: [
                                      ...sem.courses,
                                      {
                                        code: `MK-${sem.semester}-${Date.now()}`,
                                        name: 'Mata Kuliah Baru',
                                        sks: 0,
                                      },
                                    ],
                                  }
                                : sem
                            ),
                          }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-accent text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah MK</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {draft.coursework[selectedSemIndex].courses.map((course, cIdx) => {
                        const courseKey = `${selectedSemIndex}-${cIdx}`;
                        const isExpanded = expandedCourseKey === courseKey;
                        const isProcessingImg = processingCourseImageKey === courseKey;
                        const flatSnapshots = (course.documents ?? []).flatMap((doc, docIdx) =>
                          (doc.proofSnapshots ?? []).map((snap, snapIdx) => ({
                            docIdx,
                            snapIdx,
                            docTitle: doc.title,
                            snap,
                          }))
                        );
                        return (
                          <div
                            key={`${course.code}-${cIdx}`}
                            className="rounded-xl border border-[#DCEBF7] dark:border-[#1A2F44] bg-[#F8FBFE] dark:bg-[#0A1520] p-2.5 space-y-2.5"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                className={INPUT_CLS}
                                value={course.name}
                                onChange={(e) =>
                                  updateDraft((d) => ({
                                    ...d,
                                    coursework: d.coursework.map((sem, sIdx) =>
                                      sIdx === selectedSemIndex
                                        ? {
                                            ...sem,
                                            courses: sem.courses.map((c, j) =>
                                              j === cIdx ? { ...c, name: e.target.value } : c
                                            ),
                                          }
                                        : sem
                                    ),
                                  }))
                                }
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedCourseKey(isExpanded ? null : courseKey)
                                }
                                className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-xl border text-[11px] font-semibold shrink-0 cursor-pointer transition-colors ${
                                  isExpanded
                                    ? 'bg-sky-600 text-white border-sky-600'
                                    : 'border-[#CFE0EE] dark:border-[#1E3348] bg-white dark:bg-[#0E1B28] text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-[#13263A]'
                                }`}
                              >
                                <ImageIcon className="w-3.5 h-3.5" />
                                <span>Gambar ({flatSnapshots.length})</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft((d) => ({
                                    ...d,
                                    coursework: d.coursework.map((sem, sIdx) =>
                                      sIdx === selectedSemIndex
                                        ? {
                                            ...sem,
                                            courses: sem.courses.filter((_, j) => j !== cIdx),
                                          }
                                        : sem
                                    ),
                                  }))
                                }
                                aria-label="Hapus mata kuliah"
                                className="w-8 h-8 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {isExpanded && (
                              <div className="pt-2.5 border-t border-[#DCEBF7] dark:border-[#1A2F44] space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-[11px] text-[#546C80] dark:text-[#8CA6BC]">
                                    Unggah foto JPG/PNG/WebP (dikompres otomatis) atau tempel tautan URL gambar.
                                  </p>
                                  <div className="flex items-center gap-1.5">
                                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg btn-primary-accent text-[11px] font-bold cursor-pointer">
                                      {isProcessingImg ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Upload className="w-3 h-3" />
                                      )}
                                      <span>{isProcessingImg ? 'Memproses...' : 'Upload Foto'}</span>
                                      <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/*"
                                        className="hidden"
                                        disabled={isProcessingImg}
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          void handleCourseImageUpload(selectedSemIndex, cIdx, file);
                                          e.target.value = '';
                                        }}
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAddCourseImageUrl(selectedSemIndex, cIdx)
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#CFE0EE] dark:border-[#1E3348] bg-white dark:bg-[#0E1B28] hover:bg-sky-50 dark:hover:bg-[#13263A] text-[11px] font-semibold text-sky-700 dark:text-sky-400 cursor-pointer"
                                    >
                                      <Link2 className="w-3 h-3" />
                                      <span>Tambah via URL</span>
                                    </button>
                                  </div>
                                </div>

                                {flatSnapshots.length === 0 ? (
                                  <p className="text-[11px] italic text-[#6C8499] dark:text-[#7D97AE]">
                                    Belum ada gambar dokumentasi untuk mata kuliah ini.
                                  </p>
                                ) : (
                                  <div className="space-y-2">
                                    {flatSnapshots.map(({ docIdx, snapIdx, snap }, itemIdx) => {
                                      const isDataUrl = Boolean(
                                        snap.imageSrc?.startsWith('data:image/')
                                      );
                                      return (
                                        <div
                                          key={`${snap.id}-${docIdx}-${snapIdx}`}
                                          className="p-2.5 rounded-xl bg-white dark:bg-[#0E1B28] border border-[#DCEBF7] dark:border-[#1D3145] space-y-2"
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                              <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#E6F1FA] dark:bg-[#122436] border border-[#CFE0EE] dark:border-[#1E354B] shrink-0 flex items-center justify-center">
                                                {snap.imageSrc ? (
                                                  <img
                                                    src={snap.imageSrc}
                                                    alt={snap.label || `Gambar ${itemIdx + 1}`}
                                                    referrerPolicy="no-referrer"
                                                    className="w-full h-full object-cover"
                                                  />
                                                ) : (
                                                  <Camera className="w-4 h-4 text-[#7890A4]" />
                                                )}
                                              </div>
                                              <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400 truncate">
                                                Gambar #{itemIdx + 1}
                                                {isDataUrl ? ' · Unggahan perangkat' : ''}
                                              </span>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                              <label className="h-7 px-2 rounded-lg border border-[#D4E3EF] dark:border-[#1E3348] bg-[#F8FBFE] dark:bg-[#0A1520] hover:border-sky-400 inline-flex items-center gap-1 text-[10px] font-semibold text-[#3C556A] dark:text-[#9BB4C9] cursor-pointer">
                                                <Upload className="w-3 h-3" />
                                                <span>Ganti</span>
                                                <input
                                                  type="file"
                                                  accept="image/jpeg,image/png,image/webp,image/*"
                                                  className="hidden"
                                                  onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    void handleCourseImageUpload(
                                                      selectedSemIndex,
                                                      cIdx,
                                                      file,
                                                      { docIdx, snapIdx }
                                                    );
                                                    e.target.value = '';
                                                  }}
                                                />
                                              </label>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  updateDraft((d) => ({
                                                    ...d,
                                                    coursework: d.coursework.map((sem, sIdx) => {
                                                      if (sIdx !== selectedSemIndex) return sem;
                                                      return {
                                                        ...sem,
                                                        courses: sem.courses.map((c, j) => {
                                                          if (j !== cIdx || !c.documents) return c;
                                                          const nextDocs = c.documents
                                                            .map((doc, dI) =>
                                                              dI === docIdx
                                                                ? {
                                                                    ...doc,
                                                                    proofSnapshots: (
                                                                      doc.proofSnapshots ?? []
                                                                    ).filter(
                                                                      (_, sI) => sI !== snapIdx
                                                                    ),
                                                                  }
                                                                : doc
                                                            )
                                                            .filter(
                                                              (doc) =>
                                                                Boolean(doc.src) ||
                                                                (doc.proofSnapshots?.length ?? 0) >
                                                                  0
                                                            );
                                                          return {
                                                            ...c,
                                                            documents:
                                                              nextDocs.length > 0
                                                                ? nextDocs
                                                                : undefined,
                                                          };
                                                        }),
                                                      };
                                                    }),
                                                  }))
                                                }
                                                aria-label="Hapus gambar mata kuliah"
                                                className="w-7 h-7 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                                              >
                                                <Trash2 className="w-3 h-3" />
                                              </button>
                                            </div>
                                          </div>

                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            <div className={isDataUrl ? 'sm:col-span-2' : ''}>
                                              <div className="flex items-center justify-between gap-2 mb-1">
                                                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                  Judul / Keterangan Gambar
                                                </label>
                                                {snap.imageSrc && (
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      void handleAiFillCoursePhoto(
                                                        selectedSemIndex,
                                                        cIdx,
                                                        docIdx,
                                                        snapIdx,
                                                        snap.imageSrc ?? '',
                                                        course.name
                                                      )
                                                    }
                                                    disabled={
                                                      aiBusyKey ===
                                                      `course-photo-${selectedSemIndex}-${cIdx}-${docIdx}-${snapIdx}`
                                                    }
                                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/12 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-400/30 text-[10.5px] font-bold cursor-pointer disabled:opacity-50 transition-colors"
                                                  >
                                                    {aiBusyKey ===
                                                    `course-photo-${selectedSemIndex}-${cIdx}-${docIdx}-${snapIdx}` ? (
                                                      <Loader2 className="w-3 h-3 animate-spin" />
                                                    ) : (
                                                      <Sparkles className="w-3 h-3" />
                                                    )}
                                                    <span>
                                                      {aiBusyKey ===
                                                      `course-photo-${selectedSemIndex}-${cIdx}-${docIdx}-${snapIdx}`
                                                        ? 'Mengisi...'
                                                        : 'Isi Otomatis AI'}
                                                    </span>
                                                  </button>
                                                )}
                                              </div>
                                              <input
                                                className={INPUT_CLS}
                                                placeholder="Contoh: Praktikum Analisis Kualitas Air"
                                                value={snap.label}
                                                onChange={(e) =>
                                                  updateDraft((d) => ({
                                                    ...d,
                                                    coursework: d.coursework.map((sem, sIdx) => {
                                                      if (sIdx !== selectedSemIndex) return sem;
                                                      return {
                                                        ...sem,
                                                        courses: sem.courses.map((c, j) => {
                                                          if (j !== cIdx || !c.documents) return c;
                                                          return {
                                                            ...c,
                                                            documents: c.documents.map((doc, dI) =>
                                                              dI === docIdx
                                                                ? {
                                                                    ...doc,
                                                                    proofSnapshots: (
                                                                      doc.proofSnapshots ?? []
                                                                    ).map((s, sI) =>
                                                                      sI === snapIdx
                                                                        ? {
                                                                            ...s,
                                                                            label: e.target.value,
                                                                          }
                                                                        : s
                                                                    ),
                                                                  }
                                                                : doc
                                                            ),
                                                          };
                                                        }),
                                                      };
                                                    }),
                                                  }))
                                                }
                                              />
                                            </div>
                                            {!isDataUrl && (
                                              <div>
                                                <label className={LABEL_CLS}>URL Gambar</label>
                                                <input
                                                  className={INPUT_CLS}
                                                  placeholder="https://... atau /assets/..."
                                                  value={snap.imageSrc ?? ''}
                                                  onChange={(e) =>
                                                    updateDraft((d) => ({
                                                      ...d,
                                                      coursework: d.coursework.map((sem, sIdx) => {
                                                        if (sIdx !== selectedSemIndex) return sem;
                                                        return {
                                                          ...sem,
                                                          courses: sem.courses.map((c, j) => {
                                                            if (j !== cIdx || !c.documents)
                                                              return c;
                                                            return {
                                                              ...c,
                                                              documents: c.documents.map(
                                                                (doc, dI) =>
                                                                  dI === docIdx
                                                                    ? {
                                                                        ...doc,
                                                                        proofSnapshots: (
                                                                          doc.proofSnapshots ?? []
                                                                        ).map((s, sI) =>
                                                                          sI === snapIdx
                                                                            ? {
                                                                                ...s,
                                                                                imageSrc:
                                                                                  e.target.value,
                                                                              }
                                                                            : s
                                                                        ),
                                                                      }
                                                                    : doc
                                                              ),
                                                            };
                                                          }),
                                                        };
                                                      }),
                                                    }))
                                                  }
                                                />
                                              </div>
                                            )}
                                            <div className="sm:col-span-2">
                                              <label className={LABEL_CLS}>
                                                Deskripsi Singkat (opsional)
                                              </label>
                                              <input
                                                className={INPUT_CLS}
                                                placeholder="Deskripsi singkat isi gambar atau kegiatan praktikum..."
                                                value={snap.caption}
                                                onChange={(e) =>
                                                  updateDraft((d) => ({
                                                    ...d,
                                                    coursework: d.coursework.map((sem, sIdx) => {
                                                      if (sIdx !== selectedSemIndex) return sem;
                                                      return {
                                                        ...sem,
                                                        courses: sem.courses.map((c, j) => {
                                                          if (j !== cIdx || !c.documents) return c;
                                                          return {
                                                            ...c,
                                                            documents: c.documents.map((doc, dI) =>
                                                              dI === docIdx
                                                                ? {
                                                                    ...doc,
                                                                    proofSnapshots: (
                                                                      doc.proofSnapshots ?? []
                                                                    ).map((s, sI) =>
                                                                      sI === snapIdx
                                                                        ? {
                                                                            ...s,
                                                                            caption: e.target.value,
                                                                          }
                                                                        : s
                                                                    ),
                                                                  }
                                                                : doc
                                                            ),
                                                          };
                                                        }),
                                                      };
                                                    }),
                                                  }))
                                                }
                                              />
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 7. SKILLS EDITOR */}
            {activeSection === 'skills' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                    Matriks Keahlian ({draft.skills.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => ({
                        ...d,
                        skills: [
                          {
                            name: 'Keahlian Baru',
                            category: 'technical',
                            categoryLabel:
                              editLocale === 'en' ? 'Software & Tools' : 'Software & Teknis',
                            description: 'Deskripsi penerapan keahlian.',
                            relatedExperienceIds: [],
                            relatedProjectIds: [],
                          },
                          ...d.skills,
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl btn-primary-accent text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Keahlian</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {draft.skills.map((skill, idx) => (
                    <div
                      key={`${skill.name}-${idx}`}
                      className="bg-white dark:bg-[#0E1B28] border border-[#DAE6F0] dark:border-[#1D3145] rounded-2xl p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          className={`${INPUT_CLS} font-bold`}
                          value={skill.name}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              skills: d.skills.map((s, i) =>
                                i === idx ? { ...s, name: e.target.value } : s
                              ),
                            }))
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((d) => ({
                              ...d,
                              skills: d.skills.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Hapus keahlian"
                          className="w-8 h-8 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          className={INPUT_CLS}
                          value={skill.category}
                          onChange={(e) => {
                            const cat = e.target.value as SkillCategory;
                            const labelMap: Record<SkillCategory, string> =
                              editLocale === 'en'
                                ? {
                                    technical: 'Software & Tools',
                                    environmental: 'Environmental Engineering',
                                    soft: 'Soft Skill',
                                  }
                                : {
                                    technical: 'Software & Teknis',
                                    environmental: 'Teknik Lingkungan',
                                    soft: 'Soft Skill',
                                  };
                            updateDraft((d) => ({
                              ...d,
                              skills: d.skills.map((s, i) =>
                                i === idx
                                  ? { ...s, category: cat, categoryLabel: labelMap[cat] }
                                  : s
                              ),
                            }));
                          }}
                        >
                          <option value="technical">Software</option>
                          <option value="environmental">Lingkungan</option>
                          <option value="soft">Soft Skill</option>
                        </select>
                        <input
                          className={INPUT_CLS}
                          value={skill.categoryLabel}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              skills: d.skills.map((s, i) =>
                                i === idx ? { ...s, categoryLabel: e.target.value } : s
                              ),
                            }))
                          }
                        />
                      </div>
                      <textarea
                        rows={2}
                        className={INPUT_CLS}
                        value={skill.description}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            skills: d.skills.map((s, i) =>
                              i === idx ? { ...s, description: e.target.value } : s
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. OVERVIEW TIMELINE & PILLARS EDITOR */}
            {activeSection === 'overview' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                      Linimasa Singkat (Overview)
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          careerMilestones: [
                            ...d.careerMilestones,
                            {
                              year: '2027',
                              tag: 'Instansi Baru',
                              points: ['Pencapaian utama tahun ini'],
                              expId: d.experiences[0]?.id ?? 'exp-mayapada',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl btn-primary-accent text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Tahun</span>
                    </button>
                  </div>

                  {draft.careerMilestones.map((ms, idx) => (
                    <div
                      key={`${ms.year}-${idx}`}
                      className="bg-white dark:bg-[#0E1B28] border border-[#DAE6F0] dark:border-[#1D3145] rounded-2xl p-4 space-y-2.5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          className={INPUT_CLS}
                          placeholder="Tahun"
                          value={ms.year}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              careerMilestones: d.careerMilestones.map((m, i) =>
                                i === idx ? { ...m, year: e.target.value } : m
                              ),
                            }))
                          }
                        />
                        <input
                          className={INPUT_CLS}
                          placeholder="Tag / Instansi"
                          value={ms.tag}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              careerMilestones: d.careerMilestones.map((m, i) =>
                                i === idx ? { ...m, tag: e.target.value } : m
                              ),
                            }))
                          }
                        />
                        <div className="flex gap-1.5">
                          <select
                            className={INPUT_CLS}
                            value={ms.expId}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                careerMilestones: d.careerMilestones.map((m, i) =>
                                  i === idx ? { ...m, expId: e.target.value } : m
                                ),
                              }))
                            }
                          >
                            {draft.experiences.map((e) => (
                              <option key={e.id} value={e.id}>
                                {e.organization}
                              </option>
                            ))}
                          </select>
                          {draft.careerMilestones.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((d) => ({
                                  ...d,
                                  careerMilestones: d.careerMilestones.filter((_, i) => i !== idx),
                                }))
                              }
                              className="w-9 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        className={INPUT_CLS}
                        placeholder="Poin-poin linimasa (1 baris = 1 poin)"
                        value={ms.points.join('\n')}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            careerMilestones: d.careerMilestones.map((m, i) =>
                              i === idx ? { ...m, points: e.target.value.split('\n') } : m
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h3 className="font-display text-base font-bold text-[#0C1926] dark:text-[#F0F7FC]">
                    Peta Bidang Keahlian (4 Node)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {draft.domainPillars.map((pillar, idx) => (
                      <div
                        key={pillar.id}
                        className="bg-white dark:bg-[#0E1B28] border border-[#DAE6F0] dark:border-[#1D3145] rounded-2xl p-4 space-y-2"
                      >
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            className={INPUT_CLS}
                            value={pillar.label}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                domainPillars: d.domainPillars.map((p, i) =>
                                  i === idx ? { ...p, label: e.target.value } : p
                                ),
                              }))
                            }
                          />
                          <input
                            className={INPUT_CLS}
                            value={pillar.shortLabel}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                domainPillars: d.domainPillars.map((p, i) =>
                                  i === idx ? { ...p, shortLabel: e.target.value } : p
                                ),
                              }))
                            }
                          />
                        </div>
                        <input
                          className={INPUT_CLS}
                          value={pillar.detail}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              domainPillars: d.domainPillars.map((p, i) =>
                                i === idx ? { ...p, detail: e.target.value } : p
                              ),
                            }))
                          }
                        />
                        <textarea
                          rows={2}
                          className={INPUT_CLS}
                          value={pillar.evidence}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              domainPillars: d.domainPillars.map((p, i) =>
                                i === idx ? { ...p, evidence: e.target.value } : p
                              ),
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
