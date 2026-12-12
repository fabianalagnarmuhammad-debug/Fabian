import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Mail,
  Phone,
  Presentation,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePortfolioAuth } from '../context/PortfolioAuthContext';
import { useToast } from '../context/ToastContext';
import { type Language } from '../data/localizedContent';
import { buildDynamicPortfolioDeck } from '../data/portfolioDeckData';
import { buildAtsCvPdfBytes } from '../utils/generateAtsCvPdf';
import { generatePortfolioPptxBlob } from '../utils/generatePortfolioPptx';
import { generatePortfolioPdfBlob } from '../utils/generatePortfolioPdf';
import { PortfolioDeckViewer } from './PortfolioDeckViewer';
import { Tooltip } from './Tooltip';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type DocumentTab = 'cv' | 'portfolio';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PdfPageCanvasProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy;
  pageNumber: number;
  targetWidth: number;
  zoom: number;
  totalPages: number;
  pageLabel: string;
}

function PdfPageCanvas({
  pdfDoc,
  pageNumber,
  targetWidth,
  zoom,
  totalPages,
  pageLabel,
}: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = Math.max(0.5, targetWidth / baseViewport.width);
        const cssScale = fitScale * zoom;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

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
        if ((err as { name?: string })?.name !== 'RenderingCancelledException') {
          console.error(`Failed to render CV PDF page ${pageNumber}:`, err);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdfDoc, pageNumber, targetWidth, zoom]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative bg-white rounded-[10px] shadow-[0_14px_34px_-10px_rgba(15,23,42,0.24)] ring-1 ring-slate-900/10 dark:ring-white/10 overflow-hidden">
        {!rendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/90 min-h-[360px]">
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

export function CvModal({ isOpen, onClose }: CvModalProps) {
  const { lang, data, getEffectiveData, t } = useLanguage();
  const { isVerifiedOwner, previewAsVisitor } = usePortfolioAuth();
  const toast = useToast();
  const isEditorMode = isVerifiedOwner && !previewAsVisitor;
  const profile = data.profile;

  const [docTab, setDocTab] = useState<DocumentTab>('cv');
  const [cvLang, setCvLang] = useState<Language>(lang);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [isLoadingPdf, setIsLoadingPdf] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(740);
  const [downloadingTarget, setDownloadingTarget] = useState<null | 'pdf' | 'pptx'>(null);
  const [doneTarget, setDoneTarget] = useState<null | 'pdf' | 'pptx'>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const viewerRef = useRef<HTMLDivElement>(null);
  const cachedPdfBlobRef = useRef<{ key: string; blob: Blob } | null>(null);
  const cachedPortfolioPdfBlobRef = useRef<{ key: string; blob: Blob } | null>(null);
  const cachedPptxBlobRef = useRef<{ key: string; blob: Blob } | null>(null);

  // Sync document language with active site language whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setCvLang(lang);
      setZoom(1);
    }
  }, [isOpen, lang]);

  // Always read live effective data (including Firestore Owner Editor overrides) for both ID & EN
  const activeCvData = useMemo(
    () => getEffectiveData(cvLang),
    [getEffectiveData, cvLang]
  );

  // Fingerprint every live change so any edit or new experience/project refreshes both CV & Portfolio
  const dataFingerprint = useMemo(
    () => `${cvLang}::${JSON.stringify(activeCvData)}`,
    [cvLang, activeCvData]
  );

  const activeDeck = useMemo(
    () => buildDynamicPortfolioDeck(activeCvData, cvLang),
    [activeCvData, cvLang]
  );

  const safeOwnerSlug = activeCvData.profile.fullName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

  const activePdfDownloadName = `CV_ATS_${safeOwnerSlug || 'Portfolio'}_${cvLang.toUpperCase()}.pdf`;
  const activePortfolioPdfDownloadName = `Portofolio_${safeOwnerSlug || 'Portfolio'}_${cvLang.toUpperCase()}.pdf`;

  const activeStaticPdfUrl =
    cvLang === 'en'
      ? '/assets/aistudio/CV_ATS_Muhammad_Fabian_Alagnar_EN.pdf'
      : '/assets/aistudio/CV_ATS_Muhammad_Fabian_Alagnar_ID.pdf';

  const activeTitle =
    docTab === 'cv'
      ? activePdfDownloadName
      : isEditorMode
      ? activeDeck.pptxDownloadName.replace(/\.pptx$/i, '.pptx / .pdf')
      : activePortfolioPdfDownloadName;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const el = viewerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const padding = window.innerWidth < 640 ? 28 : 56;
      const available = Math.max(260, Math.min(820, el.clientWidth - padding));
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
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || docTab !== 'cv') return;

    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let activeDoc: pdfjsLib.PDFDocumentProxy | null = null;

    const loadPdf = async () => {
      setIsLoadingPdf(true);
      setLoadError(null);
      setPdfDoc(null);
      setNumPages(0);

      try {
        let pdfBytes: Uint8Array;
        try {
          pdfBytes = buildAtsCvPdfBytes(activeCvData, cvLang);
        } catch {
          const res = await fetch(activeStaticPdfUrl);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          pdfBytes = new Uint8Array(await res.arrayBuffer());
        }
        if (cancelled) return;

        const blobCopy = new Uint8Array(pdfBytes);
        cachedPdfBlobRef.current = {
          key: dataFingerprint,
          blob: new Blob([blobCopy], { type: 'application/pdf' }),
        };

        loadingTask = pdfjsLib.getDocument({
          data: pdfBytes,
        });
        const doc = await loadingTask.promise;
        if (cancelled) {
          await loadingTask.destroy();
          return;
        }
        activeDoc = doc;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to load CV PDF:', err);
          setLoadError(
            lang === 'en'
              ? 'Could not render the CV preview. You can still download the PDF directly below.'
              : 'Pratinjau CV gagal dimuat. Anda tetap dapat mengunduh file PDF secara langsung.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingPdf(false);
        }
      }
    };

    loadPdf();

    return () => {
      cancelled = true;
      activeDoc?.cleanup();
      loadingTask?.destroy();
    };
  }, [isOpen, docTab, activeCvData, cvLang, dataFingerprint, activeStaticPdfUrl, reloadToken, lang]);

  const triggerBlobDownload = useCallback((blob: Blob, filename: string) => {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  }, []);

  const handleDownloadPdf = useCallback(async () => {
    if (downloadingTarget) return;
    setDownloadingTarget('pdf');

    if (docTab === 'portfolio') {
      try {
        let blob: Blob;
        if (
          cachedPortfolioPdfBlobRef.current &&
          cachedPortfolioPdfBlobRef.current.key === dataFingerprint
        ) {
          blob = cachedPortfolioPdfBlobRef.current.blob;
        } else {
          blob = await generatePortfolioPdfBlob(activeDeck);
          cachedPortfolioPdfBlobRef.current = { key: dataFingerprint, blob };
        }
        triggerBlobDownload(blob, activePortfolioPdfDownloadName);
        setDoneTarget('pdf');
        toast.success(
          lang === 'en' ? 'Portfolio PDF downloaded' : 'Portofolio PDF berhasil diunduh',
          activePortfolioPdfDownloadName
        );
        window.setTimeout(() => setDoneTarget(null), 2200);
      } catch (err) {
        console.error('Portfolio PDF export failed:', err);
        toast.error(
          lang === 'en' ? 'Failed to export Portfolio PDF' : 'Gagal mengekspor Portofolio PDF'
        );
      } finally {
        setDownloadingTarget(null);
      }
      return;
    }

    // CV (ATS PDF) download synced 100% with live state
    try {
      let blob: Blob;
      if (
        cachedPdfBlobRef.current &&
        cachedPdfBlobRef.current.key === dataFingerprint
      ) {
        blob = cachedPdfBlobRef.current.blob;
      } else {
        const bytes = buildAtsCvPdfBytes(activeCvData, cvLang);
        blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
        cachedPdfBlobRef.current = { key: dataFingerprint, blob };
      }
      triggerBlobDownload(blob, activePdfDownloadName);
      setDoneTarget('pdf');
      toast.success(
        lang === 'en' ? 'ATS CV PDF downloaded' : 'CV ATS PDF berhasil diunduh',
        activePdfDownloadName
      );
      window.setTimeout(() => setDoneTarget(null), 2200);
    } catch {
      const link = document.createElement('a');
      link.href = activeStaticPdfUrl;
      link.download = activePdfDownloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.warning(
        lang === 'en' ? 'Downloaded standard CV copy' : 'Mengunduh salinan CV standar',
        activePdfDownloadName
      );
    } finally {
      setDownloadingTarget(null);
    }
  }, [
    downloadingTarget,
    docTab,
    dataFingerprint,
    activeDeck,
    activePortfolioPdfDownloadName,
    cvLang,
    activeCvData,
    activePdfDownloadName,
    activeStaticPdfUrl,
    triggerBlobDownload,
    toast,
    lang,
  ]);

  const handleDownloadPptx = useCallback(async () => {
    // Only permitted in Editor Mode (verified owner not previewing as guest)
    if (!isEditorMode || downloadingTarget) return;
    setDownloadingTarget('pptx');

    try {
      let blob: Blob;
      if (
        cachedPptxBlobRef.current &&
        cachedPptxBlobRef.current.key === dataFingerprint
      ) {
        blob = cachedPptxBlobRef.current.blob;
      } else {
        blob = await generatePortfolioPptxBlob(activeDeck);
        cachedPptxBlobRef.current = { key: dataFingerprint, blob };
      }
      triggerBlobDownload(blob, activeDeck.pptxDownloadName);
      setDoneTarget('pptx');
      toast.success(
        lang === 'en' ? 'PowerPoint (.pptx) downloaded' : 'Presentasi PPT berhasil diunduh',
        activeDeck.pptxDownloadName
      );
      window.setTimeout(() => setDoneTarget(null), 2200);
    } catch (err) {
      console.error('Live PPTX export fallback triggered:', err);
      try {
        const res = await fetch(activeDeck.pptxUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const fallbackBlob = await res.blob();
        triggerBlobDownload(fallbackBlob, activeDeck.pptxDownloadName);
        toast.warning(
          lang === 'en' ? 'Downloaded archived PPTX copy' : 'Mengunduh salinan PPTX arsip'
        );
      } catch {
        const link = document.createElement('a');
        link.href = activeDeck.pptxUrl;
        link.download = activeDeck.pptxDownloadName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.warning(
          lang === 'en' ? 'Downloaded fallback PPTX file' : 'Mengunduh file PPTX cadangan'
        );
      }
    } finally {
      setDownloadingTarget(null);
    }
  }, [isEditorMode, downloadingTarget, dataFingerprint, activeDeck, triggerBlobDownload, toast, lang]);

  if (!isOpen) return null;

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(
        field === 'email' ? t.cvModal.emailCopied : t.cvModal.phoneCopied,
        value
      );
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error(lang === 'en' ? 'Clipboard access blocked' : 'Gagal menyalin ke clipboard');
    }
  };

  const adjustZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.round((prev + delta) * 100) / 100;
      return Math.min(1.5, Math.max(0.75, next));
    });
  };

  const pdfButtonLabel =
    doneTarget === 'pdf'
      ? lang === 'en'
        ? 'Downloaded'
        : 'Terunduh'
      : lang === 'en'
      ? 'Download PDF'
      : 'Unduh PDF';

  const pptxButtonLabel =
    doneTarget === 'pptx'
      ? lang === 'en'
        ? 'Downloaded'
        : 'Terunduh'
      : lang === 'en'
      ? 'Download PPT'
      : 'Unduh PPT';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-6 modal-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      onClick={onClose}
    >
      <div
        className="ios-glass-modal rounded-[20px] w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden modal-dialog-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Toolbar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/60 dark:border-white/10 flex flex-col gap-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Document Type Switcher: CV (ATS) vs Portofolio (PPT) */}
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="inline-flex items-center gap-1 p-1 rounded-[12px] neu-well shrink-0"
                role="tablist"
                aria-label={lang === 'en' ? 'Document Type' : 'Jenis Dokumen'}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={docTab === 'cv'}
                  onClick={() => {
                    setDocTab('cv');
                    setZoom(1);
                    setDoneTarget(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    docTab === 'cv'
                      ? 'neu-thumb text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>{lang === 'en' ? 'CV (ATS)' : 'CV (ATS)'}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={docTab === 'portfolio'}
                  onClick={() => {
                    setDocTab('portfolio');
                    setZoom(1);
                    setDoneTarget(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    docTab === 'portfolio'
                      ? 'neu-thumb text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <Presentation className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>
                    {isEditorMode
                      ? lang === 'en'
                        ? 'Portfolio (PPT / PDF)'
                        : 'Portofolio (PPT / PDF)'
                      : lang === 'en'
                      ? 'Portfolio'
                      : 'Portofolio'}
                  </span>
                </button>
              </div>

              <div className="hidden md:block min-w-0">
                <h2
                  id="cv-modal-title"
                  className="font-display text-sm font-bold tracking-[-0.015em] text-slate-900 dark:text-slate-50 truncate"
                >
                  {activeTitle}
                </h2>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                  {docTab === 'cv'
                    ? lang === 'en'
                      ? `ATS Format · ${numPages || 2} pages (PDF)`
                      : `Format ATS · ${numPages || 2} halaman (PDF)`
                    : isEditorMode
                    ? lang === 'en'
                      ? `16:9 Presentation · ${activeDeck.slideTitles.length} slides (PDF & PPT)`
                      : `Presentasi 16:9 · ${activeDeck.slideTitles.length} slide (PDF & PPT)`
                    : lang === 'en'
                    ? `16:9 Portfolio · ${activeDeck.slideTitles.length} pages (PDF)`
                    : `Portofolio 16:9 · ${activeDeck.slideTitles.length} halaman (PDF)`}
                </p>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              {/* Document Language Toggle (ID / EN) */}
              <div
                className="inline-flex items-center gap-0.5 p-1 rounded-[11px] neu-well"
                role="group"
                aria-label={lang === 'en' ? 'Document Language' : 'Bahasa Dokumen'}
              >
                {(['id', 'en'] as const).map((code) => {
                  const active = cvLang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCvLang(code)}
                      aria-pressed={active}
                      className={`px-2 py-1 rounded-[8px] text-[11px] font-mono font-bold uppercase transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>

              {/* Zoom Controls */}
              {(docTab === 'portfolio' || pdfDoc) && (
                <div className="hidden sm:inline-flex items-center gap-0.5 p-1 rounded-[11px] neu-well">
                  <Tooltip content={lang === 'en' ? 'Zoom out' : 'Perkecil'} side="bottom">
                    <button
                      type="button"
                      onClick={() => adjustZoom(-0.25)}
                      disabled={zoom <= 0.75}
                      aria-label={lang === 'en' ? 'Zoom out' : 'Perkecil'}
                      className="w-7 h-7 rounded-[8px] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                  <Tooltip
                    content={lang === 'en' ? 'Reset zoom to 100%' : 'Kembalikan ke 100%'}
                    side="bottom"
                  >
                    <button
                      type="button"
                      onClick={() => setZoom(1)}
                      className="px-2 py-1 text-[11px] font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 cursor-pointer"
                    >
                      {Math.round(zoom * 100)}%
                    </button>
                  </Tooltip>
                  <Tooltip content={lang === 'en' ? 'Zoom in' : 'Perbesar'} side="bottom">
                    <button
                      type="button"
                      onClick={() => adjustZoom(0.25)}
                      disabled={zoom >= 1.5}
                      aria-label={lang === 'en' ? 'Zoom in' : 'Perbesar'}
                      className="w-7 h-7 rounded-[8px] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-white/10 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                </div>
              )}

              {/* Download PDF Button (Always available in both Guest Mode & Editor Mode) */}
              <Tooltip
                content={
                  docTab === 'portfolio'
                    ? lang === 'en'
                      ? 'Save Portfolio slides as 16:9 PDF file'
                      : 'Simpan slide Portofolio dalam format PDF 16:9'
                    : lang === 'en'
                    ? 'Save ATS CV as PDF file'
                    : 'Simpan dokumen CV ATS dalam format PDF'
                }
                side="bottom"
              >
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingTarget !== null}
                  className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs font-semibold rounded-[12px] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 ${
                    docTab === 'portfolio' && isEditorMode
                      ? 'neu-btn text-slate-800 dark:text-slate-100'
                      : 'text-white dark:text-slate-950 neu-btn-primary'
                  }`}
                >
                  {downloadingTarget === 'pdf' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : doneTarget === 'pdf' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{pdfButtonLabel}</span>
                </button>
              </Tooltip>

              {/* Download PPT Button (Editor Mode ONLY — hidden for guests & visitor preview) */}
              {isEditorMode && docTab === 'portfolio' && (
                <Tooltip
                  content={
                    lang === 'en'
                      ? 'Save editable Portfolio presentation as PowerPoint (.pptx)'
                      : 'Simpan presentasi Portofolio dalam format PowerPoint (.pptx)'
                  }
                  side="bottom"
                >
                  <button
                    type="button"
                    onClick={handleDownloadPptx}
                    disabled={downloadingTarget !== null}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-950 neu-btn-primary rounded-[12px] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70"
                  >
                    {downloadingTarget === 'pptx' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : doneTarget === 'pptx' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Presentation className="w-3.5 h-3.5" />
                    )}
                    <span>{pptxButtonLabel}</span>
                  </button>
                </Tooltip>
              )}

              <Tooltip content={t.cvModal.close} shortcut="Esc" side="bottom">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.cvModal.close}
                  className="w-9 h-9 rounded-[12px] neu-btn flex items-center justify-center text-slate-800 dark:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          </div>

          {/* Mobile compact filename subtitle */}
          <div className="md:hidden flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
              {activeTitle}
            </span>
            <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400 shrink-0">
              {docTab === 'cv'
                ? `${numPages || 2} ${lang === 'en' ? 'pg' : 'hal'}`
                : `${activeDeck.slideTitles.length} ${lang === 'en' ? 'pg' : 'hal'}`}
            </span>
          </div>
        </div>

        {/* Main Document Stage (CV PDF Preview OR Portfolio Slide Preview) */}
        <div
          ref={viewerRef}
          className="flex-1 bg-[#E6EFF7] dark:bg-[#08111B] min-h-0 overflow-auto p-3.5 sm:p-6"
        >
          {docTab === 'portfolio' ? (
            <PortfolioDeckViewer deck={activeDeck} zoom={zoom} />
          ) : isLoadingPdf ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center gap-3 text-slate-600 dark:text-slate-300">
              <Loader2 className="w-6 h-6 text-sky-600 dark:text-sky-400 animate-spin" />
              <p className="text-xs font-medium">
                {lang === 'en' ? 'Rendering ATS CV preview...' : 'Memuat pratinjau CV ATS...'}
              </p>
            </div>
          ) : loadError ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center gap-3.5 text-center px-4">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 max-w-md">
                {loadError}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setReloadToken((n) => n + 1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[11px] neu-btn text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Retry Preview' : 'Muat Ulang Pratinjau'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[11px] neu-btn-primary text-xs font-semibold text-white dark:text-slate-950 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.cvModal.downloadPdf}</span>
                </button>
              </div>
            </div>
          ) : pdfDoc && numPages > 0 ? (
            <div className="flex flex-col items-center gap-6 pb-2">
              {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
                <PdfPageCanvas
                  key={`${cvLang}-${activePdfDownloadName}-${pageNum}`}
                  pdfDoc={pdfDoc}
                  pageNumber={pageNum}
                  targetWidth={containerWidth}
                  zoom={zoom}
                  totalPages={numPages}
                  pageLabel={cvLang === 'en' ? 'Page' : 'Halaman'}
                />
              ))}
            </div>
          ) : null}
        </div>

        {/* Bottom Contact Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-slate-200/60 dark:border-white/10 bg-white/40 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <Tooltip
              content={copiedField === 'email' ? t.cvModal.emailCopied : t.nav.copyEmailTitle}
              side="top"
            >
              <button
                type="button"
                onClick={() => handleCopy(profile.email, 'email')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 -mx-2.5 rounded-[9px] ios-nav-item font-medium text-[#0C1926] dark:text-[#ECF5FC] hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>{profile.email}</span>
                {copiedField === 'email' ? (
                  <Check className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#758EA3]" />
                )}
              </button>
            </Tooltip>

            <Tooltip
              content={
                copiedField === 'phone'
                  ? t.cvModal.phoneCopied
                  : lang === 'en'
                  ? 'Copy phone number'
                  : 'Salin nomor telepon'
              }
              side="top"
            >
              <button
                type="button"
                onClick={() => handleCopy('08158851734', 'phone')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 -mx-2.5 rounded-[9px] ios-nav-item font-mono tabular-nums font-medium text-[#0C1926] dark:text-[#ECF5FC] hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>{profile.phone}</span>
                {copiedField === 'phone' ? (
                  <Check className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#758EA3]" />
                )}
              </button>
            </Tooltip>
          </div>

          <span className="text-[#546C80] dark:text-[#8CA6BC]">
            {copiedField === 'email'
              ? t.cvModal.emailCopied
              : copiedField === 'phone'
              ? t.cvModal.phoneCopied
              : profile.shortLocation}
          </span>
        </div>
      </div>
    </div>
  );
}
