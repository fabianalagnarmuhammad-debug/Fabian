import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type {
  DeckPhoto,
  DynamicPortfolioDeck,
  DynamicSlide,
} from '../data/portfolioDeckData';

interface PortfolioDeckViewerProps {
  deck: DynamicPortfolioDeck;
  zoom?: number;
}

const SLIDE_W = 960;
const SLIDE_H = 540;

const FONT_SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";
const FONT_SANS = "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif";

function EditorialPhoto({
  photo,
  figNum,
  className = '',
}: {
  photo: DeckPhoto;
  figNum?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col min-h-0 ${className}`}>
      <div
        className={`relative flex-1 min-h-0 overflow-hidden border border-[#1E437A] rounded-[2px] ${
          photo.fit === 'contain' ? 'bg-white p-1.5' : 'bg-[#133468]'
        }`}
      >
        <img
          src={photo.src}
          alt={photo.caption}
          className={`w-full h-full ${
            photo.fit === 'contain' ? 'object-contain' : 'object-cover'
          }`}
          style={
            photo.fit !== 'contain' && photo.focusY !== undefined
              ? { objectPosition: `50% ${Math.round(photo.focusY * 100)}%` }
              : undefined
          }
        />
      </div>
      <p className="mt-1 text-[9.5px] leading-tight text-[#94A3B8] truncate shrink-0">
        {figNum && (
          <span className="font-semibold not-italic text-[#60A5FA] mr-1.5">
            {figNum}
          </span>
        )}
        <span className="italic">{photo.caption}</span>
      </p>
    </div>
  );
}

function EditorialBullets({
  items,
  compact = false,
}: {
  items: string[];
  dark?: boolean;
  compact?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <ul
      className={`${
        compact
          ? 'space-y-1.5 text-[10.2px] leading-[1.45]'
          : 'space-y-2 text-[10.8px] leading-[1.5]'
      } text-[#E2E8F0]`}
    >
      {items.map((text, idx) => (
        <li key={idx} className="flex items-start gap-2">
          <span className="shrink-0 font-semibold leading-[1.45] text-[#60A5FA]">
            —
          </span>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

function MonographChrome({
  deck,
  eyebrow,
  title,
  slideNum,
  total,
  children,
}: {
  deck: DynamicPortfolioDeck;
  eyebrow: string;
  title: string;
  slideNum: number;
  total: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="w-[960px] h-[540px] bg-[#0A1D3B] text-[#F8FAFC] flex flex-col relative select-none overflow-hidden"
      style={{ fontFamily: FONT_SANS }}
    >
      {/* Quiet Editorial Header */}
      <div className="px-11 pt-5 pb-3 shrink-0">
        <div className="flex items-center justify-between gap-4">
          <p className="text-[9.5px] font-semibold tracking-[0.14em] uppercase text-[#60A5FA]">
            {eyebrow}
          </p>
          <p className="text-[9.5px] text-[#93C5FD] tracking-[0.02em]">
            {deck.ownerName}, {deck.ownerDegree}
          </p>
        </div>
        <h3
          className="text-[22px] font-semibold tracking-[-0.015em] text-[#F8FAFC] leading-[1.18] mt-1 truncate"
          style={{ fontFamily: FONT_SERIF }}
        >
          {title}
        </h3>
        <div className="relative mt-2.5 h-[1px] w-full bg-[#1E437A]">
          <div className="absolute left-0 top-0 h-[2px] w-[82px] bg-[#3B82F6]" />
        </div>
      </div>

      {/* Main Content Canvas */}
      <div className="flex-1 min-h-0 px-11 pb-3 pt-1 overflow-hidden">
        {children}
      </div>

      {/* Minimalist Monograph Footer */}
      <div className="px-11 pb-3 pt-1.5 shrink-0">
        <div className="h-[1px] w-full bg-[#1E437A] mb-1.5" />
        <div className="flex items-center justify-between text-[9px] text-[#94A3B8]">
          <span className="tracking-[0.02em]">
            {deck.lang === 'en'
              ? `Portfolio · Environmental Engineering & Management · ${deck.university}`
              : `Portofolio · Teknik & Manajemen Lingkungan · ${deck.university}`}
          </span>
          <span className="font-mono font-semibold text-[#93C5FD] tabular-nums">
            {String(slideNum).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
}

function renderDynamicSlide(
  deck: DynamicPortfolioDeck,
  slide: DynamicSlide,
  slideNum: number,
  total: number
) {
  switch (slide.kind) {
    // SLIDE 1: ROYAL BLUE MONOGRAPH — GIANT OVERLAPPING PORTRAIT COVER
    case 'cover': {
      const parts = slide.name.trim().split(/\s+/);
      const firstLine = parts[0] ?? slide.name;
      const secondLine = parts.slice(1).join(' ');

      return (
        <div
          className="w-[960px] h-[540px] relative select-none overflow-hidden bg-[#0A1D3B] text-[#F8FAFC]"
          style={{ fontFamily: FONT_SANS }}
        >
          {/* Subtle Ambient Royal Blue Glow on Left Sapphire Side */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 18% 25%, rgba(59,130,246,0.22) 0%, rgba(10,29,59,0) 52%)',
            }}
          />

          {/* LAYER 1: Right Rich Royal Navy Panel */}
          <div className="absolute top-0 bottom-0 left-[414px] right-0 bg-[#102B57] overflow-hidden">
            {/* Soft Luminous Azure Halo behind Portrait */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 52% 48%, rgba(59,130,246,0.34) 0%, rgba(16,43,87,0) 64%)',
              }}
            />

            {/* Fine Architectural Inner Frame */}
            <div className="absolute top-[24px] left-[20px] right-[20px] bottom-[112px] border border-[#1E437A] pointer-events-none">
              <div className="px-4 pt-3 flex items-center justify-between">
                <span className="w-6 h-[1px] bg-[#60A5FA]/80" />
                <span className="text-[8.5px] font-semibold tracking-[0.16em] uppercase text-[#93C5FD]">
                  {slide.institutionStamp}
                </span>
              </div>
            </div>

            {/* Subtle Monumental Backdrop Word BEHIND Portrait */}
            <div
              className="absolute inset-x-0 top-[52px] text-center pointer-events-none select-none"
              style={{ fontFamily: FONT_SERIF }}
            >
              <span className="text-[76px] font-bold tracking-[0.06em] text-[#193F7B] leading-none">
                PORTFOLIO
              </span>
            </div>
          </div>

          {/* Vertical Luminous Cobalt Architectural Seam */}
          <div className="absolute top-0 bottom-0 left-[413px] w-[2.5px] bg-[#3B82F6] z-10" />

          {/* LAYER 2: FULL UNCLIPPED GRADUATION PORTRAIT RESTING FLUSH ON BOTTOM RIBBON */}
          <div className="absolute left-[371px] top-[107px] w-[566px] h-[322px] z-20 pointer-events-none">
            <img
              src={slide.portraitSrc}
              alt={slide.name}
              className="w-full h-full object-contain object-bottom drop-shadow-[0_14px_28px_rgba(6,19,40,0.48)]"
            />
          </div>

          {/* LAYER 3: Unobstructed Left Editorial Masthead & Title Stack */}
          <div className="absolute top-[24px] left-[44px] w-[344px] z-30">
            <div className="flex items-center justify-between text-[9px] tracking-[0.15em] uppercase">
              <span className="font-semibold text-[#60A5FA]">
                {slide.editionLabel}
              </span>
              <span className="font-mono text-[#93C5FD]">
                {slide.periodLabel}
              </span>
            </div>
            <div className="h-[1px] w-full bg-[#1E437A] mt-2" />

            <p className="mt-5 text-[9px] font-semibold tracking-[0.16em] uppercase text-[#60A5FA]">
              {slide.disciplineKicker}
            </p>

            <h3
              className="mt-2.5 text-[34px] font-bold tracking-[-0.02em] leading-[1.06] text-[#F8FAFC] max-w-[304px]"
              style={{ fontFamily: FONT_SERIF }}
            >
              <span className="block">{firstLine}</span>
              {secondLine && <span className="block">{secondLine},</span>}
              <span className="block italic font-medium text-[#60A5FA]">
                {slide.degree}
              </span>
            </h3>

            <div className="w-[58px] h-[2px] bg-[#3B82F6] mt-3.5" />

            <p className="mt-3 text-[10.8px] font-semibold text-[#F8FAFC] leading-snug max-w-[300px]">
              {slide.subtitle}
            </p>
            <p className="mt-2 text-[9.8px] text-[#CBD5E1] leading-[1.58] max-w-[292px] line-clamp-4">
              {slide.tagline}
            </p>
          </div>

          {/* LAYER 4: BOTTOM EXECUTIVE CREDENTIAL & CONTACT RIBBON */}
          <div className="absolute left-[44px] right-[44px] top-[429px] h-[88px] z-40 bg-[#061328] border border-[#1E437A] border-t-[2.5px] border-t-[#3B82F6] shadow-[0_14px_32px_rgba(6,19,40,0.45)] px-6 py-2 flex flex-col justify-center">
            <div className="grid grid-cols-4">
              {slide.metrics.map((m, idx) => (
                <div
                  key={m.label}
                  className={`${
                    idx > 0 ? 'border-l border-[#1E437A] pl-4' : ''
                  } pr-3`}
                >
                  <p
                    className="text-[14px] font-bold text-[#F8FAFC] leading-tight truncate"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {m.value}
                  </p>
                  <p className="text-[8.8px] text-[#93C5FD] mt-0.5 truncate">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
            <div className="h-[1px] w-full bg-[#1E437A] my-1.5" />
            <p className="text-[8.8px] text-[#94A3B8] tracking-[0.02em] truncate">
              {slide.contactLine}
            </p>
          </div>
        </div>
      );
    }

    // SLIDE 2: EXECUTIVE OVERVIEW & PILLARS
    case 'overview': {
      return (
        <MonographChrome
          deck={deck}
          eyebrow={slide.eyebrow}
          title={slide.title}
          slideNum={slideNum}
          total={total}
        >
          <div className="h-full flex flex-col justify-between gap-3">
            <div className="pb-2.5 border-b border-[#1E437A]">
              <p className="text-[11.2px] text-[#E2E8F0] leading-[1.55] max-w-[860px]">
                {slide.bio}
              </p>
            </div>

            <div
              className="grid flex-1 min-h-0"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, slide.pillars.length)}, minmax(0, 1fr))`,
              }}
            >
              {slide.pillars.map((p, i) => (
                <div
                  key={`${p.tag}-${i}`}
                  className={`flex flex-col py-1 ${
                    i > 0 ? 'border-l border-[#1E437A] pl-4' : ''
                  } ${i < slide.pillars.length - 1 ? 'pr-4' : ''}`}
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[9.5px] font-semibold text-[#60A5FA]">
                      0{i + 1}
                    </span>
                    <span className="text-[9px] font-semibold tracking-[0.12em] uppercase text-[#60A5FA] truncate">
                      {p.tag}
                    </span>
                  </div>
                  <h4
                    className="mt-1.5 text-[13.5px] font-semibold text-[#F8FAFC] leading-snug"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {p.title}
                  </h4>
                  <p className="mt-1 text-[9.5px] font-semibold text-[#93C5FD]">
                    {p.orgs}
                  </p>
                  <p className="mt-1.5 text-[10px] text-[#CBD5E1] leading-[1.5]">
                    {p.proof}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-[#061328] border border-[#1E437A] text-white px-5 py-3.5 rounded-[2px] shrink-0">
              <p className="text-[8.8px] font-semibold tracking-[0.15em] uppercase text-[#60A5FA]">
                {slide.timelineTitle}
              </p>
              <div className="relative mt-2.5">
                <div className="absolute left-0 right-0 top-[4px] h-[1px] bg-[#1E437A]" />
                <div
                  className="grid gap-4 relative"
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(1, slide.timeline.length)}, minmax(0, 1fr))`,
                  }}
                >
                  {slide.timeline.map((t, idx) => (
                    <div key={`${t.year}-${idx}`}>
                      <div className="w-[9px] h-[9px] rounded-full bg-[#60A5FA] border-2 border-[#061328]" />
                      <p
                        className="mt-1.5 text-[15px] font-bold text-[#F8FAFC] leading-none"
                        style={{ fontFamily: FONT_SERIF }}
                      >
                        {t.year}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold text-[#93C5FD] truncate">
                        {t.title}
                      </p>
                      <p className="mt-0.5 text-[9.2px] text-[#94A3B8] leading-snug line-clamp-2">
                        {t.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </MonographChrome>
      );
    }

    // DYNAMIC EXPERIENCE FEATURE SLIDE
    case 'experience-feature': {
      return (
        <MonographChrome
          deck={deck}
          eyebrow={slide.eyebrow}
          title={slide.title}
          slideNum={slideNum}
          total={total}
        >
          <div className="h-full grid grid-cols-12 gap-6">
            <div className="col-span-6 flex flex-col min-h-0">
              <div className="flex items-center gap-3">
                {slide.logoSrc && (
                  <div className="w-10 h-10 bg-white border border-[#1E437A] rounded-[2px] p-1.5 flex items-center justify-center shrink-0">
                    <img
                      src={slide.logoSrc}
                      alt={slide.org}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h4
                    className="text-[14px] font-semibold text-[#F8FAFC] leading-snug"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {slide.org}
                  </h4>
                  <p className="text-[10px] mt-0.5">
                    <span className="text-[#93C5FD]">{slide.meta}</span>
                    {slide.badge && (
                      <>
                        <span className="mx-1.5 text-[#1E437A]">·</span>
                        <span className="font-semibold tracking-[0.08em] uppercase text-[#34D399]">
                          {slide.badge}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 bg-[#102B57] border border-[#1E437A] px-3.5 py-2.5 rounded-[2px]">
                <p className="text-[8.5px] font-semibold tracking-[0.14em] uppercase text-[#60A5FA]">
                  {slide.deliverableLabel}
                </p>
                <p className="text-[10.8px] font-semibold text-[#F8FAFC] mt-0.5 leading-snug">
                  {slide.deliverable}
                </p>
              </div>

              <div className="mt-3.5">
                <EditorialBullets items={slide.bullets} />
              </div>
            </div>

            <div className="col-span-6 flex flex-col gap-3 min-h-0">
              {slide.photos.length >= 3 ? (
                <>
                  <EditorialPhoto
                    photo={slide.photos[0]}
                    figNum="Fig. 01"
                    className="flex-[1.35]"
                  />
                  <div className="grid grid-cols-2 gap-3 flex-1 min-h-0">
                    <EditorialPhoto photo={slide.photos[1]} figNum="Fig. 02" />
                    <EditorialPhoto photo={slide.photos[2]} figNum="Fig. 03" />
                  </div>
                </>
              ) : slide.photos.length === 2 ? (
                <>
                  <EditorialPhoto
                    photo={slide.photos[0]}
                    figNum="Fig. 01"
                    className="flex-1"
                  />
                  <EditorialPhoto
                    photo={slide.photos[1]}
                    figNum="Fig. 02"
                    className="flex-1"
                  />
                </>
              ) : slide.photos.length === 1 ? (
                <EditorialPhoto
                  photo={slide.photos[0]}
                  figNum="Fig. 01"
                  className="h-full"
                />
              ) : (
                <div className="h-full bg-[#061328] text-white rounded-[2px] p-6 flex flex-col justify-between border border-[#1E437A]">
                  <div>
                    <p className="text-[9px] font-semibold tracking-[0.15em] uppercase text-[#60A5FA]">
                      {deck.lang === 'en' ? 'ROLE OVERVIEW' : 'RINGKASAN PERAN'}
                    </p>
                    <p
                      className="mt-3 text-[15px] text-[#F8FAFC] leading-relaxed"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {slide.summary || slide.deliverable}
                    </p>
                  </div>
                  {slide.appliedSkills.length > 0 && (
                    <div className="pt-4 border-t border-[#1E437A]">
                      <p className="text-[9px] font-semibold tracking-[0.15em] uppercase text-[#60A5FA]">
                        {deck.lang === 'en'
                          ? 'APPLIED COMPETENCIES'
                          : 'KOMPETENSI TERAPAN'}
                      </p>
                      <p className="mt-2 text-[11px] text-[#93C5FD] leading-relaxed">
                        {slide.appliedSkills.join('  ·  ')}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </MonographChrome>
      );
    }

    // EXPERIENCE SPLIT SLIDE (Tirta Asasta + IPB Teaching Assistant)
    case 'experience-split': {
      return (
        <MonographChrome
          deck={deck}
          eyebrow={slide.eyebrow}
          title={slide.title}
          slideNum={slideNum}
          total={total}
        >
          <div className="h-full grid grid-cols-12 gap-6">
            <div className="col-span-6 flex flex-col justify-between gap-3 min-h-0">
              <div className="flex-1 min-h-0 flex flex-col">
                <div className="flex items-center gap-3">
                  {slide.primary.logoSrc && (
                    <div className="w-9 h-9 bg-white border border-[#1E437A] rounded-[2px] p-1 flex items-center justify-center shrink-0">
                      <img
                        src={slide.primary.logoSrc}
                        alt={slide.primary.org}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4
                      className="text-[13.5px] font-semibold text-[#F8FAFC] leading-snug"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {slide.primary.org}
                    </h4>
                    <p className="text-[9.8px] font-semibold text-[#60A5FA] mt-0.5">
                      {slide.primary.role} ·{' '}
                      <span className="font-normal text-[#93C5FD]">
                        {slide.primary.meta}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="h-[1px] bg-[#1E437A] my-2.5" />
                <EditorialBullets items={slide.primary.bullets} compact />
              </div>

              <div className="bg-[#061328] border border-[#1E437A] text-white px-4 py-3 rounded-[2px] shrink-0">
                <div className="flex items-center gap-2.5">
                  {slide.secondary.logoSrc && (
                    <div className="w-8 h-8 rounded-[2px] bg-white p-1 flex items-center justify-center shrink-0">
                      <img
                        src={slide.secondary.logoSrc}
                        alt={slide.secondary.org}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4
                      className="text-[12.5px] font-semibold text-[#F8FAFC] leading-tight"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {slide.secondary.org}
                    </h4>
                    <p className="text-[9.5px] font-semibold text-[#60A5FA] mt-0.5">
                      {slide.secondary.role} · {slide.secondary.meta}
                    </p>
                  </div>
                </div>
                <div className="mt-2">
                  <EditorialBullets items={slide.secondary.bullets} dark compact />
                </div>
              </div>
            </div>

            <div className="col-span-6 flex flex-col gap-3 min-h-0">
              {slide.primary.photos.length >= 3 ? (
                <>
                  <EditorialPhoto
                    photo={slide.primary.photos[0]}
                    figNum="Fig. 01"
                    className="flex-[1.25]"
                  />
                  <div className="grid grid-cols-2 gap-3 flex-1 min-h-0">
                    <EditorialPhoto
                      photo={slide.primary.photos[1]}
                      figNum="Fig. 02"
                    />
                    <EditorialPhoto
                      photo={slide.primary.photos[2]}
                      figNum="Fig. 03"
                    />
                  </div>
                </>
              ) : slide.primary.photos.length > 0 ? (
                <EditorialPhoto
                  photo={slide.primary.photos[0]}
                  figNum="Fig. 01"
                  className="h-full"
                />
              ) : null}
            </div>
          </div>
        </MonographChrome>
      );
    }

    // 3-PANEL PROJECT SHOWCASE SLIDE (Thesis GIS Landslide)
    case 'project-showcase': {
      return (
        <MonographChrome
          deck={deck}
          eyebrow={slide.eyebrow}
          title={slide.title}
          slideNum={slideNum}
          total={total}
        >
          <div className="h-full flex flex-col gap-3">
            <div className="bg-[#061328] border border-[#1E437A] text-[#F8FAFC] px-4 py-2 rounded-[2px] flex items-center justify-between gap-4 shrink-0">
              <p
                className="text-[12px] font-semibold text-[#F8FAFC] truncate"
                style={{ fontFamily: FONT_SERIF }}
              >
                {slide.subtitle}
              </p>
              <p className="text-[9.5px] font-medium text-[#60A5FA] tracking-[0.04em] shrink-0">
                {slide.meta}
              </p>
            </div>

            <div className="grid grid-cols-12 gap-3.5 flex-1 min-h-0">
              {slide.photos.slice(0, 3).map((ph, idx) => (
                <EditorialPhoto
                  key={ph.src + idx}
                  photo={ph}
                  figNum={`Fig. 0${idx + 1}`}
                  className="col-span-4 h-full"
                />
              ))}
            </div>

            <div className="pt-2.5 border-t border-[#1E437A] grid grid-cols-12 gap-4 shrink-0">
              <div className="col-span-8">
                <EditorialBullets items={slide.bullets} compact />
              </div>
              <div className="col-span-4 bg-[#102B57] border border-[#1E437A] rounded-[2px] px-3.5 py-2 flex flex-col justify-center">
                <p className="text-[8.5px] font-semibold tracking-[0.14em] uppercase text-[#60A5FA]">
                  {slide.impactLabel}
                </p>
                <p className="text-[10px] font-semibold text-[#F8FAFC] leading-snug mt-0.5">
                  {slide.impact}
                </p>
              </div>
            </div>
          </div>
        </MonographChrome>
      );
    }

    // SINGLE FEATURE PROJECT SLIDE (Bioremediation & Any Newly Added Project)
    case 'project-feature': {
      return (
        <MonographChrome
          deck={deck}
          eyebrow={slide.eyebrow}
          title={slide.title}
          slideNum={slideNum}
          total={total}
        >
          <div className="h-full grid grid-cols-12 gap-6">
            <div className="col-span-5 flex flex-col justify-between min-h-0">
              <div>
                <h4
                  className="text-[13.5px] font-semibold text-[#F8FAFC] leading-snug"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  {slide.subtitle}
                </h4>
                <p className="text-[10px] font-semibold text-[#60A5FA] mt-1">
                  {slide.meta}
                </p>
                <div className="h-[1px] bg-[#1E437A] my-3" />
                <EditorialBullets items={slide.bullets} />
              </div>

              <div className="bg-[#061328] border border-[#1E437A] text-[#F8FAFC] px-4 py-3 rounded-[2px] mt-3">
                <p className="text-[8.5px] font-semibold tracking-[0.15em] uppercase text-[#60A5FA]">
                  {slide.impactLabel}
                </p>
                <p className="text-[10.5px] text-[#E2E8F0] leading-snug mt-1">
                  {slide.impact}
                </p>
              </div>
            </div>

            <div className="col-span-7 flex flex-col gap-3 min-h-0">
              {slide.photos.length >= 2 ? (
                <>
                  <EditorialPhoto
                    photo={slide.photos[0]}
                    figNum="Fig. 01"
                    className="flex-1"
                  />
                  <EditorialPhoto
                    photo={slide.photos[1]}
                    figNum="Fig. 02"
                    className="flex-1"
                  />
                </>
              ) : slide.photos.length === 1 ? (
                <EditorialPhoto
                  photo={slide.photos[0]}
                  figNum="Fig. 01"
                  className="h-full"
                />
              ) : (
                <div className="h-full bg-[#102B57] border border-[#1E437A] rounded-[2px] p-6 flex flex-col justify-between">
                  <div>
                    <p className="text-[9px] font-semibold tracking-[0.15em] uppercase text-[#60A5FA]">
                      {deck.lang === 'en'
                        ? 'PROJECT SUMMARY'
                        : 'RINGKASAN PROYEK'}
                    </p>
                    <p
                      className="mt-3 text-[15px] text-[#F8FAFC] leading-relaxed"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {slide.summary}
                    </p>
                  </div>
                  {slide.appliedSkills.length > 0 && (
                    <div className="pt-4 border-t border-[#1E437A]">
                      <p className="text-[9px] font-semibold tracking-[0.15em] uppercase text-[#60A5FA]">
                        {deck.lang === 'en'
                          ? 'APPLIED COMPETENCIES'
                          : 'KOMPETENSI TERAPAN'}
                      </p>
                      <p className="mt-2 text-[11px] font-semibold text-[#93C5FD]">
                        {slide.appliedSkills.join('  ·  ')}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </MonographChrome>
      );
    }

    // PAIRED PROJECTS SLIDE (Conservation & Ecology)
    case 'project-pair': {
      return (
        <MonographChrome
          deck={deck}
          eyebrow={slide.eyebrow}
          title={slide.title}
          slideNum={slideNum}
          total={total}
        >
          <div className="h-full grid grid-cols-2 min-h-0">
            {slide.items.map((item, idx) => (
              <div
                key={item.title + idx}
                className={`flex flex-col min-h-0 ${
                  idx === 0 ? 'pr-5' : 'pl-5 border-l border-[#1E437A]'
                }`}
              >
                <h4
                  className="text-[14.5px] font-semibold text-[#F8FAFC] leading-snug"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  {item.title}
                </h4>
                <p className="text-[9.8px] font-semibold text-[#60A5FA] mt-0.5">
                  {item.context} ·{' '}
                  <span className="font-normal text-[#93C5FD]">{item.meta}</span>
                </p>
                <p className="text-[10.3px] text-[#E2E8F0] mt-2 leading-snug">
                  {item.summary}
                </p>
                <div className="mt-2">
                  <EditorialBullets items={item.bullets} compact />
                </div>
                {item.photos.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 flex-1 min-h-0 mt-3">
                    {item.photos.slice(0, 2).map((ph, pi) => (
                      <EditorialPhoto
                        key={ph.src + pi}
                        photo={ph}
                        figNum={`Fig. 0${idx * 2 + pi + 1}`}
                        className="h-full"
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </MonographChrome>
      );
    }

    // LEADERSHIP & ORGANIZATION SLIDE
    case 'leadership-org': {
      const twoCols = slide.programs.length >= 2;
      return (
        <MonographChrome
          deck={deck}
          eyebrow={slide.eyebrow}
          title={slide.title}
          slideNum={slideNum}
          total={total}
        >
          <div className="h-full flex flex-col gap-2.5">
            <p className="text-[10.2px] font-medium text-[#93C5FD] shrink-0">
              {slide.orgSubtitle}
            </p>
            <div
              className={`grid ${twoCols ? 'grid-cols-2' : 'grid-cols-1'} flex-1 min-h-0`}
            >
              {slide.programs.map((prog, idx) => (
                <div
                  key={prog.name + idx}
                  className={`flex flex-col min-h-0 ${
                    twoCols
                      ? idx === 0
                        ? 'pr-5'
                        : 'pl-5 border-l border-[#1E437A]'
                      : ''
                  }`}
                >
                  <h4
                    className="text-[14px] font-semibold text-[#F8FAFC] leading-snug"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {prog.name}
                  </h4>
                  <p className="text-[9.8px] font-semibold text-[#60A5FA] mt-0.5">
                    {prog.roleOrTag} ·{' '}
                    <span className="font-normal text-[#93C5FD]">
                      {prog.year}
                    </span>
                  </p>
                  <p className="text-[10.2px] text-[#E2E8F0] mt-1.5 leading-snug">
                    {prog.summary}
                  </p>
                  <div className="mt-1.5">
                    <EditorialBullets items={prog.bullets} compact />
                  </div>
                  {prog.photos.length > 0 && (
                    <div className="grid grid-cols-2 gap-2.5 flex-1 min-h-0 mt-2.5">
                      {prog.photos.slice(0, 2).map((ph, pi) => (
                        <EditorialPhoto
                          key={ph.src + pi}
                          photo={ph}
                          figNum={`Fig. 0${idx * 2 + pi + 1}`}
                          className="h-full"
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </MonographChrome>
      );
    }

    // CREDENTIALS, CERTIFICATIONS & SKILLS MATRIX
    case 'credentials-skills': {
      const primaryCert = slide.certifications[0];
      return (
        <MonographChrome
          deck={deck}
          eyebrow={slide.eyebrow}
          title={slide.title}
          slideNum={slideNum}
          total={total}
        >
          <div className="h-full flex flex-col justify-between gap-3.5">
            <div className="grid grid-cols-2 gap-5 shrink-0">
              <div className="bg-[#102B57] border border-[#1E437A] rounded-[2px] p-4 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[8.8px] font-semibold tracking-[0.14em] uppercase text-[#60A5FA]">
                      {slide.education.heading}
                    </p>
                    <h4
                      className="text-[15px] font-semibold text-[#F8FAFC] mt-0.5 leading-snug"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {slide.education.university}
                    </h4>
                    <p className="text-[10.3px] text-[#E2E8F0] mt-0.5">
                      {slide.education.degree}
                    </p>
                    <p className="text-[10.5px] font-semibold text-[#93C5FD] mt-1">
                      {slide.education.period} · {slide.education.gpa}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-white border border-[#1E437A] rounded-[2px] p-1 flex items-center justify-center shrink-0">
                    <img
                      src={slide.education.logoSrc}
                      alt={slide.education.university}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
                <div className="mt-2.5 px-3 py-2 bg-[#133468] border border-[#1E437A] rounded-[2px] text-[9.8px] text-[#E2E8F0]">
                  <span className="font-semibold text-[#93C5FD]">
                    {slide.education.capstoneLabel}
                  </span>{' '}
                  {slide.education.capstoneText}
                </div>
              </div>

              <div className="bg-[#061328] border border-[#1E437A] text-[#F8FAFC] rounded-[2px] p-4">
                {primaryCert && (
                  <>
                    <p className="text-[8.8px] font-semibold tracking-[0.14em] uppercase text-[#60A5FA]">
                      {primaryCert.heading} · {primaryCert.date}
                    </p>
                    <h4
                      className="text-[14.5px] font-semibold text-[#F8FAFC] leading-snug mt-0.5"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {primaryCert.title}
                    </h4>
                    <p className="text-[10px] text-[#93C5FD] mt-0.5">
                      {primaryCert.issuer}
                    </p>
                    <div className="mt-2.5">
                      <EditorialBullets
                        items={primaryCert.areas}
                        dark
                        compact
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col pt-2 border-t border-[#1E437A]">
              <div className="flex items-center justify-between gap-2 shrink-0">
                <p className="text-[9px] font-semibold tracking-[0.14em] uppercase text-[#60A5FA]">
                  {slide.skillsHeading}
                </p>
                <p className="text-[9.8px] font-medium text-[#93C5FD]">
                  {slide.languagesLine}
                </p>
              </div>
              <div className="grid grid-cols-3 flex-1 min-h-0 mt-2.5">
                {slide.skillGroups.map((g, idx) => (
                  <div
                    key={g.title}
                    className={`overflow-hidden ${
                      idx > 0 ? 'border-l border-[#1E437A] pl-4' : ''
                    } ${idx < 2 ? 'pr-4' : ''}`}
                  >
                    <h5
                      className="text-[12px] font-semibold text-[#F8FAFC]"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {g.title}
                    </h5>
                    <ul className="mt-1.5 space-y-0.5 text-[10px] text-[#E2E8F0] leading-[1.45]">
                      {g.items.map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <span className="text-[#60A5FA]">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </MonographChrome>
      );
    }

    // CLOSING & EXECUTIVE BLUE COLOPHON
    case 'closing': {
      return (
        <div
          className="w-[960px] h-[540px] flex relative select-none overflow-hidden bg-[#061328] text-[#F8FAFC]"
          style={{ fontFamily: FONT_SANS }}
        >
          <div className="w-[652px] h-full flex flex-col justify-between px-12 py-10 bg-[#061328]">
            <div>
              <p className="text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#60A5FA]">
                {slide.eyebrow}
              </p>
              <h3
                className="text-[46px] font-bold tracking-[-0.02em] leading-[1.05] text-[#F8FAFC] mt-3"
                style={{ fontFamily: FONT_SERIF }}
              >
                {slide.title}.
              </h3>
              <div className="w-14 h-[2px] bg-[#60A5FA] mt-4" />
              <p className="text-[12px] text-[#E2E8F0] leading-[1.65] max-w-[500px] mt-4">
                {slide.availability}
              </p>
            </div>

            <div className="border-t border-[#1E437A] pt-5 grid grid-cols-2 gap-x-8 gap-y-5">
              {slide.contacts.map((c) => (
                <div key={c.label} className="border-b border-[#1E437A]/80 pb-3">
                  <p className="text-[8.8px] font-semibold uppercase tracking-[0.15em] text-[#60A5FA]">
                    {c.label}
                  </p>
                  <p className="text-[13px] font-semibold text-[#F8FAFC] mt-1 truncate">
                    {c.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="w-[2px] h-full bg-[#3B82F6] shrink-0" />

          <div className="flex-1 h-full bg-[#102B57] text-[#F8FAFC] flex flex-col justify-between items-center text-center px-7 py-10">
            <p className="text-[8.5px] font-semibold tracking-[0.18em] uppercase text-[#60A5FA]">
              {deck.lang === 'en' ? 'PORTFOLIO · 2026' : 'PORTOFOLIO · 2026'}
            </p>

            <div className="flex flex-col items-center">
              <div className="w-[88px] h-[88px] rounded-full bg-[#0A1D3B] border border-[#60A5FA]/80 shadow-[0_0_0_5px_rgba(59,130,246,0.14)] p-2 flex items-center justify-center">
                <img
                  src={slide.crestLogoSrc}
                  alt={slide.university}
                  className="w-full h-full object-contain"
                />
              </div>

              <h4
                className="mt-5 text-[15px] font-semibold text-[#F8FAFC] leading-snug"
                style={{ fontFamily: FONT_SERIF }}
              >
                {slide.subtitle}
              </h4>
              <div className="w-8 h-[1.5px] bg-[#60A5FA] my-3" />
              <p className="text-[9.8px] text-[#E2E8F0] leading-relaxed">
                {slide.headlineRole}
              </p>
              <p className="text-[9.5px] font-semibold text-[#F8FAFC] mt-1">
                {slide.university}
              </p>
              {slide.focusAreas.length > 0 && (
                <p className="mt-4 pt-3 border-t border-[#1E437A] w-full text-[8.6px] font-semibold tracking-[0.08em] uppercase text-[#93C5FD]">
                  {slide.focusAreas.join('  ·  ')}
                </p>
              )}
            </div>

            <p className="text-[9.2px] text-[#93C5FD]">{slide.location}</p>
          </div>
        </div>
      );
    }
  }
}

export function PortfolioDeckViewer({ deck, zoom = 1 }: PortfolioDeckViewerProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(740);

  const total = deck.slides.length;
  const safeIdx = Math.min(Math.max(0, slideIdx), Math.max(0, total - 1));
  const currentSlide = deck.slides[safeIdx];

  useEffect(() => {
    const el = stageWrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.max(260, Math.min(820, el.clientWidth));
      setStageWidth(w);
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setSlideIdx((i) => (i + 1) % total);
      } else if (e.key === 'ArrowLeft') {
        setSlideIdx((i) => (i - 1 + total) % total);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total]);

  const baseScale = stageWidth / SLIDE_W;
  const effectiveScale = baseScale * zoom;
  const displayW = Math.round(SLIDE_W * effectiveScale);
  const displayH = Math.round(SLIDE_H * effectiveScale);

  const stepSlide = (delta: number) => {
    setSlideIdx((prev) => (prev + delta + total) % total);
  };

  if (!currentSlide) return null;

  return (
    <div className="flex flex-col items-center gap-4 pb-2 w-full">
      {/* Slide Control Bar */}
      <div className="w-full max-w-[820px] flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-2 py-0.5 rounded-[6px] bg-[#0B1E38] dark:bg-[#2563EB]/25 text-[11px] font-mono font-semibold tabular-nums text-[#93C5FD] shrink-0">
            {String(safeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
            {currentSlide.navTitle}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => stepSlide(-1)}
            aria-label={deck.lang === 'en' ? 'Previous slide' : 'Slide sebelumnya'}
            className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => stepSlide(1)}
            aria-label={deck.lang === 'en' ? 'Next slide' : 'Slide berikutnya'}
            className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scaled 16:9 Presentation Stage */}
      <div ref={stageWrapRef} className="w-full max-w-[820px] flex justify-center">
        <div
          className="relative rounded-[8px] overflow-hidden shadow-[0_20px_48px_-14px_rgba(6,19,40,0.45)] ring-1 ring-slate-900/20 dark:ring-white/15 bg-[#0A1D3B] shrink-0"
          style={{ width: displayW, height: displayH }}
        >
          <div
            style={{
              width: SLIDE_W,
              height: SLIDE_H,
              transform: `scale(${effectiveScale})`,
              transformOrigin: 'top left',
            }}
          >
            {renderDynamicSlide(deck, currentSlide, safeIdx + 1, total)}
          </div>
        </div>
      </div>

      {/* Clickable Dynamic Slide Filmstrip Selector */}
      <div className="w-full max-w-[820px] overflow-x-auto pb-1">
        <div className="flex items-center gap-1.5 min-w-max">
          {deck.slides.map((s, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-pressed={active}
                className={`px-2.5 py-1.5 rounded-[8px] text-[11px] font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0B1E38] text-white border border-[#2563EB]/70 shadow-sm font-semibold'
                    : 'bg-white/85 dark:bg-slate-900/75 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 hover:border-[#2563EB]/70'
                }`}
              >
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    active ? 'text-[#93C5FD]' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{s.navTitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
