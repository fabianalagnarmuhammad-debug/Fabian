import { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Grid,
  MapPin,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { FieldSiteCategory } from '../data/fieldSitesData';

export interface CuratedFieldPhoto {
  id: string;
  src: string;
  category: Exclude<FieldSiteCategory, 'all'>;
  categoryLabel: string;
  caption: string;
  context: string;
  location: string;
  meta: string;
  isMap?: boolean;
}

interface FieldPhotoGalleryModalProps {
  isOpen: boolean;
  initialCategory?: FieldSiteCategory;
  initialPhotoSrc?: string | null;
  onClose: () => void;
}

export function FieldPhotoGalleryModal({
  isOpen,
  initialCategory = 'all',
  initialPhotoSrc = null,
  onClose,
}: FieldPhotoGalleryModalProps) {
  const { lang, data } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<FieldSiteCategory>(initialCategory);
  const [viewMode, setViewMode] = useState<'stage' | 'grid'>('stage');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [zoomed, setZoomed] = useState<boolean>(false);

  const allPhotos = useMemo<CuratedFieldPhoto[]>(() => {
    const items: CuratedFieldPhoto[] = [];
    const seen = new Set<string>();

    const pushUnique = (photo: CuratedFieldPhoto) => {
      if (!photo.src || seen.has(photo.src)) return;
      seen.add(photo.src);
      items.push(photo);
    };

    // 1. Water Treatment Plant (PT Tirta Asasta) + Bioremediation Tofu Reactor
    const tirtaExp = data.experiences.find((e) => e.id === 'exp-tirta-asasta');
    tirtaExp?.documentationPhotos?.forEach((p, idx) => {
      pushUnique({
        id: `water-tirta-${idx}`,
        src: p.src,
        category: 'water',
        categoryLabel: lang === 'en' ? 'Water Treatment (WTP)' : 'Instalasi Air (IPA)',
        caption: p.caption,
        context: p.context,
        location: tirtaExp.organization,
        meta: `${tirtaExp.location} · ${tirtaExp.period}`,
      });
    });

    const tofuProj = data.projects.find((p) => p.id === 'proj-bioremediasi-tahu');
    tofuProj?.evidencePhotos?.forEach((p, idx) => {
      pushUnique({
        id: `water-tofu-${idx}`,
        src: p.src,
        category: 'water',
        categoryLabel: lang === 'en' ? 'Wastewater Bioremediation' : 'Bioremediasi Limbah',
        caption: p.caption,
        context: p.locationDetail,
        location: tofuProj.location,
        meta: `${p.date} · ${p.altitude}`,
      });
    });

    // 2. GIS & Landslide Field Survey + Field Ecology
    const gisProj = data.projects.find((p) => p.id === 'proj-ta-longsor');
    gisProj?.evidencePhotos?.forEach((p, idx) => {
      pushUnique({
        id: `gis-longsor-${idx}`,
        src: p.src,
        category: 'gis',
        categoryLabel: p.isMap
          ? lang === 'en'
            ? 'GIS Spatial Map'
            : 'Peta Spasial GIS'
          : lang === 'en'
            ? 'Landslide Field Survey'
            : 'Survei Lapangan Longsor',
        caption: p.caption,
        context: p.locationDetail,
        location: gisProj.location,
        meta: `${p.coords} · ${p.altitude}`,
        isMap: p.isMap,
      });
    });

    const ecoProj = data.projects.find((p) => p.id === 'proj-ekologi-vegetasi');
    ecoProj?.evidencePhotos?.forEach((p, idx) => {
      pushUnique({
        id: `gis-eco-${idx}`,
        src: p.src,
        category: 'gis',
        categoryLabel: lang === 'en' ? 'Field Ecology Survey' : 'Survei Ekologi Lapangan',
        caption: p.caption,
        context: p.locationDetail,
        location: ecoProj.location,
        meta: `${p.date} · ${p.altitude}`,
      });
    });

    // 3. Hospital & 500 kV Grid HSE
    const mayapadaExp = data.experiences.find((e) => e.id === 'exp-mayapada');
    mayapadaExp?.documentationPhotos?.forEach((p, idx) => {
      pushUnique({
        id: `hse-mayapada-${idx}`,
        src: p.src,
        category: 'hse',
        categoryLabel: lang === 'en' ? 'Hospital HSE & MFK' : 'K3 & MFK Rumah Sakit',
        caption: p.caption,
        context: p.context,
        location: mayapadaExp.organization,
        meta: `${mayapadaExp.location} · ${mayapadaExp.period}`,
      });
    });

    const plnExp = data.experiences.find((e) => e.id === 'exp-pln-bogor');
    plnExp?.documentationPhotos?.forEach((p, idx) => {
      pushUnique({
        id: `hse-pln-${idx}`,
        src: p.src,
        category: 'hse',
        categoryLabel: lang === 'en' ? '500 kV Grid HSSE' : 'HSSE Gardu Induk 500 kV',
        caption: p.caption,
        context: p.context,
        location: plnExp.organization,
        meta: `${plnExp.location} · ${plnExp.period}`,
        isMap: p.src.includes('ZONA_GITET'),
      });
    });

    // 4. Environmental Governance (DLH Bogor) & GEVATIRTHA Outreach
    const dlhExp = data.experiences.find((e) => e.id === 'exp-dlh-bogor');
    dlhExp?.documentationPhotos?.forEach((p, idx) => {
      pushUnique({
        id: `gov-dlh-${idx}`,
        src: p.src,
        category: 'governance',
        categoryLabel: lang === 'en' ? 'Environmental Governance' : 'Tata Lingkungan DLH',
        caption: p.caption,
        context: p.context,
        location: dlhExp.organization,
        meta: `${dlhExp.location} · ${dlhExp.period}`,
      });
    });

    const gevaProj = data.projects.find((p) => p.id === 'proj-gevatirtha');
    gevaProj?.evidencePhotos?.forEach((p, idx) => {
      pushUnique({
        id: `gov-geva-${idx}`,
        src: p.src,
        category: 'governance',
        categoryLabel: lang === 'en' ? 'Water Conservation Outreach' : 'Pengabdian Konservasi Air',
        caption: p.caption,
        context: p.locationDetail,
        location: gevaProj.location,
        meta: `${p.date} · ${p.altitude}`,
      });
    });

    return items;
  }, [data, lang]);

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'all') return allPhotos;
    return allPhotos.filter((p) => p.category === activeCategory);
  }, [allPhotos, activeCategory]);

  // Sync initial selection whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setActiveCategory(initialCategory);
    setZoomed(false);

    const list =
      initialCategory === 'all'
        ? allPhotos
        : allPhotos.filter((p) => p.category === initialCategory);

    if (initialPhotoSrc) {
      const idx = list.findIndex((p) => p.src === initialPhotoSrc);
      if (idx >= 0) {
        setActiveIndex(idx);
        setViewMode('stage');
        return;
      }
      // Fallback: search across all photos if initialCategory didn't contain it
      const globalIdx = allPhotos.findIndex((p) => p.src === initialPhotoSrc);
      if (globalIdx >= 0) {
        setActiveCategory('all');
        setActiveIndex(globalIdx);
        setViewMode('stage');
        return;
      }
    }
    setActiveIndex(0);
    setViewMode(initialPhotoSrc ? 'stage' : 'grid');
  }, [isOpen, initialCategory, initialPhotoSrc, allPhotos]);

  useEffect(() => {
    if (activeIndex >= filteredPhotos.length) {
      setActiveIndex(0);
    }
  }, [filteredPhotos.length, activeIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && filteredPhotos.length > 0 && viewMode === 'stage') {
        setZoomed(false);
        setActiveIndex((prev) => (prev + 1) % filteredPhotos.length);
      } else if (e.key === 'ArrowLeft' && filteredPhotos.length > 0 && viewMode === 'stage') {
        setZoomed(false);
        setActiveIndex((prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, filteredPhotos.length, viewMode]);

  if (!isOpen) return null;

  const activePhoto = filteredPhotos[activeIndex] ?? filteredPhotos[0];

  const categories: { id: FieldSiteCategory; label: string }[] = [
    {
      id: 'all',
      label: lang === 'en' ? `All (${allPhotos.length})` : `Semua (${allPhotos.length})`,
    },
    {
      id: 'water',
      label: lang === 'en' ? 'Water Treatment (WTP)' : 'Pengolahan Air (IPA)',
    },
    {
      id: 'gis',
      label: lang === 'en' ? 'GIS & Field Survey' : 'GIS & Survei Longsor',
    },
    {
      id: 'hse',
      label: lang === 'en' ? 'Hospital & Grid HSE' : 'HSE RS & Gardu 500 kV',
    },
    {
      id: 'governance',
      label: lang === 'en' ? 'Governance & Outreach' : 'Tata Lingkungan & Aksi',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-lg flex items-center justify-center p-2.5 sm:p-5 modal-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="field-gallery-title"
      onClick={onClose}
    >
      <div
        className="ios-glass-modal rounded-[22px] w-full max-w-6xl h-[92vh] flex flex-col overflow-hidden modal-dialog-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Toolbar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/60 dark:border-white/10 flex flex-col gap-3 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-sky-700 dark:text-sky-400 shrink-0">
                <Camera className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="field-gallery-title"
                  className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate"
                >
                  {lang === 'en'
                    ? 'Field Survey & Water Treatment Photo Gallery'
                    : 'Galeri Dokumentasi Survei Lapangan & Fasilitas IPA'}
                </h2>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                  {lang === 'en'
                    ? `${filteredPhotos.length} verified high-resolution site & laboratory photographs`
                    : `${filteredPhotos.length} foto dokumentasi lapangan, laboratorium & instalasi resolusi tinggi`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Toggle Contact Grid / Lightbox Stage */}
              <div className="inline-flex items-center gap-0.5 p-1 neu-well rounded-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('stage');
                    setZoomed(false);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold cursor-pointer active:scale-[0.98] ${
                    viewMode === 'stage'
                      ? 'neu-thumb text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Lightbox</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('grid');
                    setZoomed(false);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold cursor-pointer active:scale-[0.98] ${
                    viewMode === 'grid'
                      ? 'neu-thumb text-slate-950 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Grid className="w-3 h-3" aria-hidden="true" />
                  <span className="hidden sm:inline">{lang === 'en' ? 'Grid' : 'Semua'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={lang === 'en' ? 'Close photo gallery' : 'Tutup galeri foto'}
                className="w-9 h-9 rounded-[11px] neu-btn flex items-center justify-center text-slate-800 dark:text-white cursor-pointer active:scale-[0.98]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Category Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setActiveIndex(0);
                    setZoomed(false);
                  }}
                  className={`px-3 py-1.5 rounded-[10px] text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-[0.98] ${
                    active
                      ? 'neu-btn-primary text-white dark:text-slate-950'
                      : 'neu-btn text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Gallery Body */}
        {viewMode === 'grid' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setViewMode('stage');
                    setZoomed(false);
                  }}
                  className="group text-left rounded-[16px] overflow-hidden neu-tile flex flex-col cursor-pointer active:scale-[0.98]"
                >
                  <div className="relative aspect-[16/10] bg-slate-900/90 overflow-hidden">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      loading="lazy"
                      className={`w-full h-full ${
                        photo.isMap ? 'object-contain bg-white p-1.5' : 'object-cover'
                      } transition-transform duration-300 group-hover:scale-[1.04]`}
                    />
                    <span className="absolute left-2.5 top-2.5 px-2 py-0.5 rounded-[7px] bg-slate-950/70 backdrop-blur-md text-[10px] font-semibold text-sky-200">
                      {photo.categoryLabel}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-50 leading-snug line-clamp-2 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                        {photo.caption}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {photo.context}
                      </p>
                    </div>
                    <p className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 pt-2 truncate">
                      {photo.meta}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : activePhoto ? (
          <div className="flex-1 min-h-0 flex flex-col">
            {/* High-Res Cinema Lightbox Stage */}
            <div className="relative flex-1 min-h-0 bg-slate-950/95 overflow-auto flex items-center justify-center p-3 sm:p-6">
              {!activePhoto.isMap && (
                <img
                  src={activePhoto.src}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-3xl opacity-25 pointer-events-none select-none"
                />
              )}

              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                onClick={() => setZoomed((z) => !z)}
                className={`relative z-10 rounded-[12px] shadow-2xl transition-all duration-300 select-none ${
                  activePhoto.isMap ? 'bg-white p-2' : ''
                } ${
                  zoomed
                    ? 'max-w-none w-[140%] sm:w-[130%] h-auto cursor-zoom-out'
                    : 'max-h-full max-w-full object-contain cursor-zoom-in'
                }`}
              />

              {/* Prev / Next Navigation Controls */}
              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setZoomed(false);
                      setActiveIndex((prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length);
                    }}
                    aria-label={lang === 'en' ? 'Previous photo' : 'Foto sebelumnya'}
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/75 hover:bg-slate-800/90 border border-white/20 text-white backdrop-blur-md flex items-center justify-center cursor-pointer active:scale-[0.95]"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoomed(false);
                      setActiveIndex((prev) => (prev + 1) % filteredPhotos.length);
                    }}
                    aria-label={lang === 'en' ? 'Next photo' : 'Foto berikutnya'}
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/75 hover:bg-slate-800/90 border border-white/20 text-white backdrop-blur-md flex items-center justify-center cursor-pointer active:scale-[0.95]"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Floating Zoom Toggle & Counter */}
              <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-[9px] bg-slate-900/75 border border-white/15 backdrop-blur-md text-[11px] font-mono tabular-nums text-white">
                  {activeIndex + 1} / {filteredPhotos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[9px] bg-slate-900/75 hover:bg-slate-800 border border-white/15 backdrop-blur-md text-[11px] font-semibold text-white cursor-pointer active:scale-[0.98]"
                >
                  {zoomed ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Fit' : 'Pas'}</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Zoom' : 'Perbesar'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Metadata Caption Bar + Interactive Filmstrip */}
            <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200/60 dark:border-white/10 space-y-3 shrink-0">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-semibold text-sky-700 dark:text-sky-400">
                      {activePhoto.categoryLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                      <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{activePhoto.location}</span>
                    </span>
                  </div>
                  <h3 className="font-display text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white mt-0.5 leading-snug">
                    {activePhoto.caption}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {activePhoto.context}
                  </p>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                  {activePhoto.meta}
                </span>
              </div>

              {/* Scrollable Thumbnail Filmstrip */}
              {filteredPhotos.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {filteredPhotos.map((thumb, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <button
                        key={thumb.id}
                        type="button"
                        onClick={() => {
                          setActiveIndex(idx);
                          setZoomed(false);
                        }}
                        aria-label={thumb.caption}
                        className={`relative w-14 h-10 sm:w-16 sm:h-11 rounded-[8px] overflow-hidden shrink-0 cursor-pointer transition-all active:scale-[0.96] ${
                          thumb.isMap ? 'bg-white' : 'bg-slate-900'
                        } ${
                          selected
                            ? 'ring-2 ring-sky-500 dark:ring-sky-400 opacity-100 scale-[1.03]'
                            : 'opacity-55 hover:opacity-95 ring-1 ring-slate-200/70 dark:ring-white/10'
                        }`}
                      >
                        <img
                          src={thumb.src}
                          alt=""
                          loading="lazy"
                          className={`w-full h-full ${thumb.isMap ? 'object-contain p-0.5' : 'object-cover'}`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
