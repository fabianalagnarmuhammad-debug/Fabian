import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  BadgeCheck,
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CourseDocument, CourseProofSnapshot } from '../data/courseworkData';
import { Language } from '../data/localizedContent';
import { usePortfolioAuth } from '../context/PortfolioAuthContext';
import { useToast } from '../context/ToastContext';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface CourseDocumentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseName: string;
  courseCode: string;
  semesterLabel: string;
  documents: CourseDocument[];
  lang: Language;
}

interface UnifiedProofItem extends CourseProofSnapshot {
  docTitle: string;
  docCategory: string;
  docDate: string;
  docSrc: string;
}

interface LazyPdfPageProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  targetWidth: number;
  zoom: number;
  totalPages: number;
  pageLabel: string;
}

function LazyPdfPage({
  pdfDoc,
  pageNumber,
  targetWidth,
  zoom,
  totalPages,
  pageLabel,
}: LazyPdfPageProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shouldRender, setShouldRender] = useState(pageNumber <= 2);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    if (shouldRender) return;
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldRender]);

  useEffect(() => {
    if (!shouldRender) return;
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = Math.max(0.45, targetWidth / baseViewport.width);
        const cssScale = fitScale * zoom;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssViewport = page.getViewport({ scale: cssScale });
        const renderViewport = page.getViewport({ scale: cssScale * dpr });

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        renderTask = page.render({
          canvas,
          canvasContext: ctx,
          viewport: renderViewport,
        });

        await renderTask.promise;
        if (!cancelled) {
          setRendered(true);
        }
      } catch (err) {
        const errName = (err as { name?: string })?.name ?? '';
        const errMsg = (err as { message?: string })?.message ?? '';
        const isExpectedCancellation =
          cancelled ||
          errName === 'RenderingCancelledException' ||
          errMsg.includes('Transport destroyed') ||
          errMsg.includes('Worker was destroyed');
        if (!isExpectedCancellation) {
          console.error(`Failed to render course PDF page ${pageNumber}:`, err);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdfDoc, pageNumber, targetWidth, zoom, shouldRender]);

  const estimatedMinHeight = Math.round(targetWidth * 0.62 * zoom);

  return (
    <div ref={wrapperRef} className="flex flex-col items-center gap-2">
      <div
        className="relative bg-white rounded-[10px] shadow-[0_14px_34px_-10px_rgba(15,23,42,0.22)] ring-1 ring-slate-900/10 dark:ring-white/10 overflow-hidden"
        style={
          !rendered
            ? {
                minWidth: Math.min(targetWidth, 320),
                minHeight: Math.max(220, estimatedMinHeight),
              }
            : undefined
        }
      >
        {!rendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/95">
            <Loader2 className="w-5 h-5 text-sky-600 animate-spin" aria-hidden="true" />
          </div>
        )}
        <canvas ref={canvasRef} className="block" />
      </div>
      <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
        {pageLabel} {pageNumber} / {totalPages}
      </span>
    </div>
  );
}

/**
 * Renders a crisp cropped screenshot of a specific PDF page for guest visual proof.
 */
function PdfExcerptCanvas({
  pdfDoc,
  pageNumber,
  cropTopRatio = 0.65,
  renderWidth = 680,
}: {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  cropTopRatio?: number;
  renderWidth?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    const renderExcerpt = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.max(1, renderWidth / baseViewport.width);
        const fullViewport = page.getViewport({ scale });
        const croppedHeight = Math.floor(fullViewport.height * cropTopRatio);

        canvas.width = Math.floor(fullViewport.width);
        canvas.height = croppedHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({
          canvas,
          canvasContext: ctx,
          viewport: fullViewport,
        });

        await renderTask.promise;
        if (!cancelled) {
          setRendered(true);
        }
      } catch (err) {
        const errName = (err as { name?: string })?.name ?? '';
        const errMsg = (err as { message?: string })?.message ?? '';
        const isExpected =
          cancelled ||
          errName === 'RenderingCancelledException' ||
          errMsg.includes('Transport destroyed') ||
          errMsg.includes('Worker was destroyed');
        if (!isExpected) {
          console.error(`Failed to render PDF excerpt page ${pageNumber}:`, err);
        }
      }
    };

    renderExcerpt();

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdfDoc, pageNumber, cropTopRatio, renderWidth]);

  return (
    <div className="relative w-full h-full bg-white flex items-start justify-center overflow-hidden">
      {!rendered && (
        <div className="absolute inset-0 flex items-center justify-center bg-white">
          <Loader2 className="w-5 h-5 text-sky-600 animate-spin" aria-hidden="true" />
        </div>
      )}
      <canvas ref={canvasRef} className="w-full h-auto block pointer-events-none" />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/75 to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}

export function CourseDocumentsModal({
  isOpen,
  onClose,
  courseName,
  semesterLabel,
  documents,
  lang,
}: CourseDocumentsModalProps) {
  const { isVerifiedOwner, previewAsVisitor } = usePortfolioAuth();
  const isEditorMode = isVerifiedOwner && !previewAsVisitor;
  const hasPdfFiles = useMemo(() => documents.some((doc) => Boolean(doc.src)), [documents]);
  const showPdfEditorView = isEditorMode && hasPdfFiles;

  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id ?? '');
  const [loadedPdf, setLoadedPdf] = useState<{
    src: string;
    doc: pdfjsLib.PDFDocumentProxy;
    numPages: number;
  } | null>(null);
  const [isLoadingPdf, setIsLoadingPdf] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(720);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const viewerRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<Language>(lang);
  langRef.current = lang;

  const activeDoc = documents.find((d) => d.id === selectedDocId) ?? documents[0] ?? null;

  // Unified gallery & metadata combining all documents for Guest Mode
  const unifiedSnapshots = useMemo<UnifiedProofItem[]>(
    () =>
      documents.flatMap((doc) =>
        (doc.proofSnapshots ?? []).map((snap) => ({
          ...snap,
          docTitle: doc.title,
          docCategory: doc.category,
          docDate: doc.date,
          docSrc: doc.src,
        }))
      ),
    [documents]
  );

  const dateRangeLabel = useMemo(() => {
    const uniqueDates = Array.from(new Set(documents.map((d) => d.date).filter(Boolean)));
    if (uniqueDates.length <= 1) return uniqueDates[0] ?? '';
    return `${uniqueDates[uniqueDates.length - 1]} – ${uniqueDates[0]}`;
  }, [documents]);

  // In Editor Mode, load the active tab's PDF.
  // In Guest Mode, only load the PDF that backs cropped PDF excerpt snapshots (e.g. Kuesioner).
  const guestPdfExcerptSrc = useMemo(() => {
    const docWithPdfSnap = documents.find((doc) =>
      doc.proofSnapshots?.some((snap) => typeof snap.pdfPage === 'number')
    );
    return docWithPdfSnap?.src ?? null;
  }, [documents]);

  const targetPdfSrc = showPdfEditorView ? activeDoc?.src ?? null : guestPdfExcerptSrc;
  const shouldLoadPdf = Boolean(isOpen && targetPdfSrc);

  useEffect(() => {
    if (isOpen && documents.length > 0) {
      setSelectedDocId(documents[0].id);
      setZoom(1);
      setLightboxIdx(null);
    } else if (!isOpen) {
      setLoadedPdf(null);
      setLightboxIdx(null);
    }
  }, [isOpen, documents]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxIdx !== null) {
          setLightboxIdx(null);
        } else {
          onClose();
        }
      } else if (lightboxIdx !== null && unifiedSnapshots.length > 1) {
        if (e.key === 'ArrowRight') {
          setLightboxIdx((idx) => (idx === null ? null : (idx + 1) % unifiedSnapshots.length));
        } else if (e.key === 'ArrowLeft') {
          setLightboxIdx((idx) =>
            idx === null ? null : (idx - 1 + unifiedSnapshots.length) % unifiedSnapshots.length
          );
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, lightboxIdx, unifiedSnapshots.length]);

  useEffect(() => {
    if (!isOpen || !showPdfEditorView) return;
    const el = viewerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const padding = window.innerWidth < 640 ? 24 : 52;
      const available = Math.max(250, Math.min(820, el.clientWidth - padding));
      setContainerWidth(available);
    };

    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [isOpen, showPdfEditorView]);

  useEffect(() => {
    if (!shouldLoadPdf || !targetPdfSrc) {
      setLoadedPdf(null);
      setIsLoadingPdf(false);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let loadedDoc: pdfjsLib.PDFDocumentProxy | null = null;

    const loadPdf = async () => {
      setIsLoadingPdf(true);
      setLoadError(null);
      setLoadedPdf(null);

      try {
        const res = await fetch(targetPdfSrc);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const bytes = new Uint8Array(await res.arrayBuffer());
        if (cancelled) return;

        loadingTask = pdfjsLib.getDocument({ data: bytes });
        const doc = await loadingTask.promise;
        if (cancelled) {
          doc.cleanup();
          loadingTask.destroy().catch(() => {});
          return;
        }

        loadedDoc = doc;
        setLoadedPdf({
          src: targetPdfSrc,
          doc,
          numPages: doc.numPages,
        });
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load course PDF:', err);
          setLoadError(
            langRef.current === 'en'
              ? 'Unable to load preview.'
              : 'Gagal memuat pratinjau dokumen.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingPdf(false);
          if (viewerRef.current) {
            viewerRef.current.scrollTop = 0;
          }
        }
      }
    };

    loadPdf();

    return () => {
      cancelled = true;
      const docToCleanup = loadedDoc;
      const taskToDestroy = loadingTask;
      window.setTimeout(() => {
        docToCleanup?.cleanup();
        taskToDestroy?.destroy().catch(() => {});
      }, 0);
    };
  }, [shouldLoadPdf, targetPdfSrc]);

  const toast = useToast();

  const handleDownload = useCallback(() => {
    if (!activeDoc || !isEditorMode) return;
    const link = document.createElement('a');
    link.href = activeDoc.src;
    link.download = activeDoc.downloadName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadedId(activeDoc.id);
    toast.success(
      lang === 'en' ? 'Course PDF downloaded' : 'Dokumen PDF berhasil diunduh',
      activeDoc.downloadName
    );
    window.setTimeout(() => {
      setDownloadedId((curr) => (curr === activeDoc.id ? null : curr));
    }, 1800);
  }, [activeDoc, isEditorMode, toast, lang]);

  if (!isOpen || !activeDoc) return null;

  const pageLabel = lang === 'en' ? 'Page' : 'Halaman';
  const isCsrCourse = /csr|tanggung jawab sosial/i.test(courseName);
  const isInstCourse = /instrumentasi|instrumentation/i.test(courseName);
  const isEcologyCourse = /ekologi|ecology/i.test(courseName);
  const isPhysicsCourse = /fisika|physics/i.test(courseName);
  const isEnglishCourse = /bahasa inggris|english/i.test(courseName);
  const isEcoEnvCourse = /ekonomi lingkungan|environmental economics/i.test(courseName);
  const isChemCourse = /kimia dasar|environmental chemistry/i.test(courseName);
  const isSoilCourse = /ilmu tanah|soil science/i.test(courseName);
  const isMicroCourse = /mikrobiologi|microbiology/i.test(courseName);
  const isEnvSciCourse = /ilmu lingkungan|environmental science/i.test(courseName);
  const isLawCourse = /kebijakan dan hukum|environmental law/i.test(courseName);
  const overviewHeading = isCsrCourse
    ? lang === 'en'
      ? 'CSR Field Survey, Questionnaire Design & Mining Sector Study'
      : 'Survei Lapangan CSR, Instrumen Kuesioner & Kajian Sektor Minerba'
    : isEcoEnvCourse
      ? lang === 'en'
        ? 'Indoor Air Quality Study & Bogor Zoological Museum Valuation'
        : 'Kajian Kualitas Udara SMK Wikrama & Manfaat Museum Zoologi Bogor'
      : isChemCourse
        ? lang === 'en'
          ? 'Water Chemistry Labs: pH/EC/TS/TSS/TDS, Turbidity, Iron (Fe) & Nitrite–Nitrate–Ammonia'
          : 'Praktikum Parameter Air, Kekeruhan, Kadar Besi (Fe) & Nitrit–Nitrat–Amoniak'
        : isSoilCourse
          ? lang === 'en'
            ? 'Soil Sampling, Moisture, pH/EC/Lime, Al-dd, Organic C, P-Bray & Nitrate Labs'
            : 'Praktikum Sampel Tanah, Kadar Air, pH/EC/Kapur, Al-dd, C-Organik, P-Bray & Nitrat'
          : isMicroCourse
            ? lang === 'en'
              ? 'Haemocytometer Cell Count, Mold Microscopy, Proteolytic/Lipolytic & MPN Coliform Labs'
              : 'Praktikum Haemocytometer, Pengamatan Kapang, Uji Proteolitik/Lipolitik & Uji MPN'
            : isEnvSciCourse
              ? lang === 'en'
                ? 'Waste Bank Initiative, Composting & Soil Meter, Plant Bioassay, Field Water Quality, Microscopy & Titration'
                : 'Aksi Bank Sampah, Pengomposan, Respon Tanaman Uji, Kualitas Air Lapangan, Mikroskopis & Titrasi'
              : isInstCourse
        ? lang === 'en'
          ? 'Noise Monitoring (SLM), Salinity–EC Lab & Spectrophotometry Report'
          : 'Praktikum Kebisingan (SLM), Salinitas–DHL & Laporan Spektrofotometri'
        : isEcologyCourse
          ? lang === 'en'
            ? 'Succession, Vegetation Analysis, Allelopathy, Insect Diversity & Plankton Labs'
            : 'Praktikum Suksesi, Analisis Vegetasi, Alelopati, Serangga & Plankton'
          : isPhysicsCourse
            ? lang === 'en'
              ? 'Vernier Caliper Measurement & Optical Focal Length Data Processing'
              : 'Praktikum Jangka Sorong & Pengolahan Data Jarak Fokus Lensa'
            : isEnglishCourse
              ? lang === 'en'
                ? 'English Class, Self Introduction & Grammar Structure'
                : 'Perkuliahan Kelas, Self Introduction & Latihan Structure'
              : isLawCourse
                ? lang === 'en'
                  ? 'Environmental Law Case Studies, B3 Sanctions, Wildlife & PROPER'
                  : 'Kajian Sanksi Limbah B3, Perlindungan Satwa, Kasus Tumpahan Minyak & PROPER KLHK'
                : documents.length === 1 && documents[0].title
                  ? documents[0].title
                  : courseName;
  const activeLightboxSnap =
    lightboxIdx !== null ? unifiedSnapshots[lightboxIdx] ?? null : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-slate-950/60 backdrop-blur-md modal-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-docs-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full max-w-5xl rounded-[22px] neu-modal flex flex-col overflow-hidden modal-dialog-enter ${
          showPdfEditorView ? 'h-[92vh] sm:h-[90vh]' : 'max-h-[92vh]'
        }`}
      >
        {/* Top Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200/70 dark:border-white/10 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0 space-y-0.5">
            <p className="text-[11px] font-mono tabular-nums text-sky-700 dark:text-sky-400">
              {semesterLabel} ·{' '}
              {showPdfEditorView
                ? lang === 'en'
                  ? `${documents.length} PDF Documents (Editor)`
                  : `${documents.length} Dokumen PDF (Mode Editor)`
                : isInstCourse
                  ? lang === 'en'
                    ? `${documents.length} Lab Activities · ${unifiedSnapshots.length} Photos & Report`
                    : `${documents.length} Kegiatan Praktikum · ${unifiedSnapshots.length} Foto & Laporan`
                  : isEcologyCourse || isPhysicsCourse || isChemCourse || isSoilCourse || isMicroCourse || isEnvSciCourse
                    ? lang === 'en'
                      ? `${documents.length} Lab Activities · ${unifiedSnapshots.length} Documentation Items`
                      : `${documents.length} Kegiatan Praktikum · ${unifiedSnapshots.length} Dokumentasi`
                    : isEcoEnvCourse
                      ? lang === 'en'
                        ? `${documents.length} Case Studies · ${unifiedSnapshots.length} Report & Slides`
                        : `${documents.length} Kajian · ${unifiedSnapshots.length} Laporan & Slide`
                      : isEnglishCourse
                        ? lang === 'en'
                          ? `${documents.length} Activities · ${unifiedSnapshots.length} Photos & Slides`
                          : `${documents.length} Kegiatan · ${unifiedSnapshots.length} Foto & Slide`
                        : isLawCourse
                          ? lang === 'en'
                            ? `${documents.length} Case Studies · ${unifiedSnapshots.length} Presentation Slides`
                            : `${documents.length} Topik Kajian · ${unifiedSnapshots.length} Slide Presentasi`
                          : !hasPdfFiles
                            ? lang === 'en'
                              ? `${documents.length} Activities · ${unifiedSnapshots.length} Documentation Items`
                              : `${documents.length} Kegiatan · ${unifiedSnapshots.length} Dokumentasi`
                            : lang === 'en'
                              ? `${documents.length} Activities · ${unifiedSnapshots.length} Previews`
                              : `${documents.length} Kegiatan · ${unifiedSnapshots.length} Cuplikan`}
            </p>
            <h2
              id="course-docs-modal-title"
              className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 truncate"
            >
              {courseName}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showPdfEditorView ? (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[11px] neu-btn-primary text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
              >
                {downloadedId === activeDoc.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{lang === 'en' ? 'Downloaded' : 'Terunduh'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{lang === 'en' ? 'Download PDF' : 'Unduh PDF'}</span>
                  </>
                )}
              </button>
            ) : (
              <span className="hidden sm:inline-flex status-pill status-pill-emerald">
                <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {isInstCourse || isEcologyCourse || isPhysicsCourse || isChemCourse || isSoilCourse || isMicroCourse || isEnvSciCourse
                    ? lang === 'en'
                      ? 'Lab Documentation'
                      : 'Dokumentasi Praktikum'
                    : isEnglishCourse
                      ? lang === 'en'
                        ? 'Course Documentation'
                        : 'Dokumentasi Perkuliahan'
                    : isLawCourse
                      ? lang === 'en'
                        ? 'HD Slide Archive'
                        : 'Arsip Slide HD'
                      : !hasPdfFiles
                        ? lang === 'en'
                          ? 'Course Documentation'
                          : 'Dokumentasi Mata Kuliah'
                        : lang === 'en'
                          ? 'Verified Archive'
                          : 'Arsip Terverifikasi'}
                </span>
              </span>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'en' ? 'Close viewer' : 'Tutup tampilan'}
              className="p-2 rounded-[11px] neu-btn text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* BODY: Editor Mode (Full PDF Viewer when PDFs exist) vs Unified Summary & HD Slide Gallery */}
        {showPdfEditorView ? (
          <>
            {/* Document Selector Tabs (Editor Mode Only) */}
            <div className="px-3.5 sm:px-5 py-2 border-b border-slate-200/70 dark:border-white/10 bg-slate-50/60 dark:bg-slate-900/35 shrink-0">
              <div
                className="flex sm:grid sm:grid-cols-3 gap-2 overflow-x-auto no-scrollbar"
                role="tablist"
                aria-label={lang === 'en' ? 'Coursework Documents' : 'Daftar Dokumen Mata Kuliah'}
              >
                {documents.map((doc, idx) => {
                  const isSelected = doc.id === activeDoc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => {
                        if (doc.id !== activeDoc.id) {
                          setLoadedPdf(null);
                          setSelectedDocId(doc.id);
                          setZoom(1);
                        }
                      }}
                      className={`text-left px-3 py-2 rounded-[12px] transition-all cursor-pointer border shrink-0 w-[230px] sm:w-auto ${
                        isSelected
                          ? 'bg-sky-600 text-white border-sky-500 shadow-[0_8px_18px_-8px_rgba(2,132,199,0.55)]'
                          : 'ios-grouped-inset border-transparent text-slate-700 dark:text-slate-200 hover:border-sky-400/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider truncate ${
                            isSelected ? 'text-sky-100' : 'text-sky-700 dark:text-sky-400'
                          }`}
                        >
                          0{idx + 1} · {doc.category}
                        </span>
                      </div>
                      <p className="text-xs font-semibold leading-snug line-clamp-1">
                        {doc.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-4 sm:px-5 py-2.5 border-b border-slate-200/70 dark:border-white/10 shrink-0 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText
                    className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {activeDoc.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {activeDoc.subtitle} · {activeDoc.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="hidden sm:flex items-center gap-1 pl-1">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                      aria-label={lang === 'en' ? 'Zoom out' : 'Perkecil'}
                      className="p-1.5 rounded-[9px] neu-btn text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 w-10 text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                      aria-label={lang === 'en' ? 'Zoom in' : 'Perbesar'}
                      className="p-1.5 rounded-[9px] neu-btn text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    {zoom !== 1 && (
                      <button
                        type="button"
                        onClick={() => setZoom(1)}
                        aria-label={lang === 'en' ? 'Reset zoom' : 'Reset tampilan'}
                        className="p-1.5 rounded-[9px] neu-btn text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div
              ref={viewerRef}
              className="flex-1 overflow-y-auto px-3 sm:px-6 py-5 bg-slate-200/65 dark:bg-slate-950/60"
            >
              {isLoadingPdf || (loadedPdf && loadedPdf.src !== activeDoc.src) ? (
                <div className="h-full min-h-[260px] flex flex-col items-center justify-center gap-2.5 text-slate-600 dark:text-slate-300">
                  <Loader2 className="w-6 h-6 text-sky-600 dark:text-sky-400 animate-spin" />
                  <p className="text-xs font-medium">
                    {lang === 'en' ? 'Loading PDF pages...' : 'Memuat halaman PDF...'}
                  </p>
                </div>
              ) : loadError ? (
                <div className="h-full min-h-[240px] flex flex-col items-center justify-center gap-3 text-center max-w-md mx-auto">
                  <p className="text-xs text-slate-700 dark:text-slate-300">{loadError}</p>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[11px] neu-btn-primary text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? 'Download PDF' : 'Unduh PDF'}</span>
                  </button>
                </div>
              ) : loadedPdf && loadedPdf.src === activeDoc.src && loadedPdf.numPages > 0 ? (
                <div className="flex flex-col items-center gap-5">
                  {Array.from({ length: loadedPdf.numPages }, (_, i) => i + 1).map((pageNumber) => (
                    <LazyPdfPage
                      key={`${loadedPdf.src}-p-${pageNumber}`}
                      pdfDoc={loadedPdf.doc}
                      pageNumber={pageNumber}
                      targetWidth={containerWidth}
                      zoom={zoom}
                      totalPages={loadedPdf.numPages}
                      pageLabel={pageLabel}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </>
        ) : (
          /* GUEST MODE: Single Unified View Combining All 3 CSR Activities & Proof Screenshots */
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
            {/* Unified Work Overview Card */}
            <div className="p-4 rounded-[16px] neu-tile space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                    {lang === 'en'
                      ? 'Completed Coursework Scope'
                      : 'Rangkaian Pekerjaan yang Dikerjakan'}
                  </p>
                  <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 leading-snug mt-0.5">
                    {overviewHeading}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[7px] ios-grouped-inset">
                    <GraduationCap className="w-3 h-3 text-sky-700 dark:text-sky-400" />
                    Sekolah Vokasi IPB
                  </span>
                  {dateRangeLabel && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[7px] ios-grouped-inset">
                      <Calendar className="w-3 h-3 text-sky-700 dark:text-sky-400" />
                      {dateRangeLabel}
                    </span>
                  )}
                </div>
              </div>

              {/* Compact Activity Title Cards (Title Only — No Descriptions) */}
              <div
                className={`grid grid-cols-1 gap-2.5 ${
                  documents.length === 2 || documents.length === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'
                }`}
              >
                {documents.map((doc, idx) => (
                  <div
                    key={doc.id}
                    className="px-3.5 py-2.5 rounded-[13px] ios-grouped-inset flex flex-col justify-between gap-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold text-sky-700 dark:text-sky-400">
                        0{idx + 1} · {doc.date}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {doc.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Unified Slide / Preview Gallery */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Camera
                    className="w-4 h-4 text-sky-700 dark:text-sky-400"
                    aria-hidden="true"
                  />
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-50">
                    {isInstCourse
                      ? lang === 'en'
                        ? `Lab Photos & Report Documentation (${unifiedSnapshots.length})`
                        : `Dokumentasi Praktikum & Laporan (${unifiedSnapshots.length})`
                      : isEcologyCourse
                        ? lang === 'en'
                          ? `Ecology Practicum Documentation (${unifiedSnapshots.length})`
                          : `Dokumentasi Praktikum Ekologi (${unifiedSnapshots.length})`
                        : isPhysicsCourse
                          ? lang === 'en'
                            ? `Physics Practicum Documentation (${unifiedSnapshots.length})`
                            : `Dokumentasi Praktikum Fisika (${unifiedSnapshots.length})`
                          : isEcoEnvCourse
                            ? lang === 'en'
                              ? `Study Report & Presentation Slides (${unifiedSnapshots.length})`
                              : `Dokumentasi Laporan & Slide (${unifiedSnapshots.length})`
                            : isChemCourse
                              ? lang === 'en'
                                ? `Basic Chemistry Practicum Documentation (${unifiedSnapshots.length})`
                                : `Dokumentasi Praktikum Kimia Dasar (${unifiedSnapshots.length})`
                              : isSoilCourse
                                ? lang === 'en'
                                  ? `Soil Science Practicum & Data Tables (${unifiedSnapshots.length})`
                                  : `Dokumentasi Praktikum & Tabel Ilmu Tanah (${unifiedSnapshots.length})`
                                : isMicroCourse
                                  ? lang === 'en'
                                    ? `Microbiology Practicum Documentation (${unifiedSnapshots.length})`
                                    : `Dokumentasi Praktikum Mikrobiologi (${unifiedSnapshots.length})`
                                  : isEnvSciCourse
                                    ? lang === 'en'
                                      ? `Environmental Science Practicum Documentation (${unifiedSnapshots.length})`
                                      : `Dokumentasi Praktikum Ilmu Lingkungan (${unifiedSnapshots.length})`
                                    : isEnglishCourse
                                    ? lang === 'en'
                                      ? `Class Documentation & Slides (${unifiedSnapshots.length})`
                                      : `Dokumentasi Kelas & Slide Materi (${unifiedSnapshots.length})`
                                    : isLawCourse
                                      ? lang === 'en'
                                        ? `Presentation Slides (${unifiedSnapshots.length})`
                                        : `Slide Presentasi (${unifiedSnapshots.length})`
                                      : !hasPdfFiles
                                        ? lang === 'en'
                                          ? `Course Documentation (${unifiedSnapshots.length})`
                                          : `Dokumentasi Mata Kuliah (${unifiedSnapshots.length})`
                                        : lang === 'en'
                                          ? `Key Document Previews (${unifiedSnapshots.length})`
                                          : `Cuplikan Bagian Terpenting (${unifiedSnapshots.length})`}
                  </h4>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {!hasPdfFiles
                    ? lang === 'en'
                      ? 'Tap any item to view in full resolution'
                      : 'Ketuk gambar untuk melihat dalam resolusi penuh'
                    : lang === 'en'
                      ? 'Tap any preview to enlarge · Full files protected'
                      : 'Ketuk gambar untuk memperbesar · Dokumen penuh dilindungi'}
                </span>
              </div>

              <div
                className={`grid grid-cols-1 gap-3.5 ${
                  unifiedSnapshots.length === 2
                    ? 'sm:grid-cols-2'
                    : 'sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {unifiedSnapshots.map((snap, idx) => (
                  <button
                    key={snap.id}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    onContextMenu={(e) => e.preventDefault()}
                    className="group text-left rounded-[16px] neu-tile overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:ring-2 hover:ring-sky-400/40 cursor-pointer select-none"
                  >
                    <div
                      className={`relative w-full ${
                        isLawCourse
                          ? 'aspect-[16/9] bg-slate-950/95'
                          : !hasPdfFiles
                            ? 'aspect-[4/3] bg-slate-100 dark:bg-slate-950/90'
                            : 'aspect-[16/10] bg-white'
                      } border-b border-slate-200/80 dark:border-white/10 overflow-hidden`}
                    >
                      {snap.imageSrc ? (
                        <img
                          src={snap.imageSrc}
                          alt={snap.label}
                          draggable={false}
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : typeof snap.pdfPage === 'number' ? (
                        loadedPdf && loadedPdf.src === snap.docSrc ? (
                          <PdfExcerptCanvas
                            key={`${loadedPdf.src}-ex-${snap.pdfPage}`}
                            pdfDoc={loadedPdf.doc}
                            pageNumber={snap.pdfPage}
                            cropTopRatio={snap.cropTopRatio ?? 0.65}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-white">
                            <Loader2 className="w-5 h-5 text-sky-600 animate-spin" />
                          </div>
                        )
                      ) : null}

                      {/* Expand Icon */}
                      <div className="absolute top-2 right-2 p-1.5 rounded-[8px] bg-slate-950/65 text-white opacity-85 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                        <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="px-3 py-2.5 flex-1 flex items-center">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">
                        {snap.label}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Unified Lightbox Overlay Across All Slides & Previews */}
      {!showPdfEditorView && activeLightboxSnap && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 modal-backdrop-enter"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="w-full max-w-4xl max-h-[90vh] flex flex-col gap-3 select-none modal-dialog-enter">
            <div className="flex items-center justify-between gap-3 text-white">
              <div className="min-w-0">
                <p className="text-[11px] font-mono text-sky-300 truncate">
                  {activeLightboxSnap.docCategory} · {lightboxIdx + 1} / {unifiedSnapshots.length}
                </p>
                <h4 className="text-sm sm:text-base font-bold truncate">
                  {activeLightboxSnap.label}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={lang === 'en' ? 'Close enlarged preview' : 'Tutup pratinjau penuh'}
                className="p-2 rounded-[11px] bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative rounded-[16px] overflow-hidden bg-white shadow-2xl flex items-center justify-center max-h-[72vh]">
              {activeLightboxSnap.imageSrc ? (
                <img
                  src={activeLightboxSnap.imageSrc}
                  alt={activeLightboxSnap.label}
                  draggable={false}
                  className="max-w-full max-h-[72vh] object-contain"
                />
              ) : typeof activeLightboxSnap.pdfPage === 'number' &&
                loadedPdf &&
                loadedPdf.src === activeLightboxSnap.docSrc ? (
                <div className="w-full max-w-2xl max-h-[72vh] overflow-y-auto">
                  <PdfExcerptCanvas
                    key={`lb-${loadedPdf.src}-${activeLightboxSnap.pdfPage}`}
                    pdfDoc={loadedPdf.doc}
                    pageNumber={activeLightboxSnap.pdfPage}
                    cropTopRatio={activeLightboxSnap.cropTopRatio ?? 0.65}
                    renderWidth={1000}
                  />
                </div>
              ) : null}

              {unifiedSnapshots.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + unifiedSnapshots.length) % unifiedSnapshots.length
                      )
                    }
                    aria-label={lang === 'en' ? 'Previous screenshot' : 'Tangkapan layar sebelumnya'}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/70 hover:bg-slate-950/90 text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % unifiedSnapshots.length)}
                    aria-label={lang === 'en' ? 'Next screenshot' : 'Tangkapan layar berikutnya'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/70 hover:bg-slate-950/90 text-white cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
