import PptxGenJS from 'pptxgenjs';
import type {
  ClosingSlide,
  CoverSlide,
  CredentialsSkillsSlide,
  DeckPhoto,
  DynamicPortfolioDeck,
  ExperienceFeatureSlide,
  ExperienceSplitSlide,
  LeadershipOrgSlide,
  OverviewSlide,
  ProjectFeatureSlide,
  ProjectPairSlide,
  ProjectShowcaseSlide,
} from '../data/portfolioDeckData';
import type { Language } from '../data/localizedContent';

// Dominant Executive Deep Blue Monograph Palette (Deep Sapphire · Royal Navy · Luminous Azure)
export const BLUE_PALETTE = {
  CANVAS: '0A1D3B',
  DEEP: '061328',
  PANEL: '102B57',
  PANEL_ALT: '133468',
  BACKDROP_WORD: '193F7B',
  HAIRLINE: '1E437A',
  ACCENT_BRIGHT: '3B82F6',
  AZURE: '60A5FA',
  ICE: '93C5FD',
  WHITE: 'F8FAFC',
  PURE_WHITE: 'FFFFFF',
  BODY: 'E2E8F0',
  MUTED: '94A3B8',
  EMERALD: '34D399',
} as const;

const C = BLUE_PALETTE;
const FONT_SERIF = 'Georgia';
const FONT_SANS = 'Calibri';

export interface ResolvedPptxImage {
  path?: string;
  data?: string;
}

export type PptxImageResolver = (
  src: string,
  opts?: {
    maxDim?: number;
    preservePng?: boolean;
    cropRatio?: number;
    focusY?: number;
  }
) => Promise<ResolvedPptxImage | null>;

/**
 * Browser-safe image loader that fetches static assets or data URLs, respects
 * browser EXIF orientation via HTMLImageElement + <canvas>, supports optional
 * focal-point aspect cropping, resizes cleanly, and returns a base64 data URI.
 */
async function browserImageResolver(
  src: string,
  opts?: {
    maxDim?: number;
    preservePng?: boolean;
    cropRatio?: number;
    focusY?: number;
  }
): Promise<ResolvedPptxImage | null> {
  if (!src) return null;
  const maxDim = opts?.maxDim ?? 1280;
  const keepPng = opts?.preservePng ?? src.toLowerCase().includes('.png');

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      el.src = src;
    });

    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH) return null;

    let sx = 0;
    let sy = 0;
    let sw = natW;
    let sh = natH;

    if (opts?.cropRatio && opts.cropRatio > 0) {
      const imgRatio = natW / natH;
      const focusY = opts.focusY ?? 0.5;
      if (imgRatio > opts.cropRatio) {
        sw = natH * opts.cropRatio;
        sx = (natW - sw) / 2;
      } else {
        sh = natW / opts.cropRatio;
        sy = Math.max(0, Math.min(natH - sh, (natH - sh) * focusY));
      }
    }

    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    const targetW = Math.max(1, Math.round(sw * scale));
    const targetH = Math.max(1, Math.round(sh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (!keepPng) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

    const mime = keepPng ? 'image/png' : 'image/jpeg';
    const dataUrl = keepPng
      ? canvas.toDataURL(mime)
      : canvas.toDataURL(mime, 0.86);

    return { data: dataUrl };
  } catch {
    return null;
  }
}

async function addResolvedImage(
  slide: PptxGenJS.Slide,
  src: string | undefined,
  resolveImage: PptxImageResolver,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    sizingType?: 'contain' | 'cover';
    maxDim?: number;
    preservePng?: boolean;
    cropRatio?: number;
    focusY?: number;
  }
) {
  if (!src) return;
  const resolved = await resolveImage(src, {
    maxDim: opts.maxDim,
    preservePng: opts.preservePng,
    cropRatio: opts.cropRatio,
    focusY: opts.focusY,
  });
  if (!resolved) return;

  const imgOpts: PptxGenJS.ImageProps = {
    ...(resolved.path ? { path: resolved.path } : {}),
    ...(resolved.data ? { data: resolved.data } : {}),
    x: opts.x,
    y: opts.y,
    w: opts.w,
    h: opts.h,
    ...(opts.sizingType && !opts.cropRatio
      ? {
          sizing: {
            type: opts.sizingType,
            w: opts.w,
            h: opts.h,
          },
        }
      : {}),
  };

  slide.addImage(imgOpts);
}

async function addEditorialPhoto(
  pptx: PptxGenJS,
  slide: PptxGenJS.Slide,
  photo: DeckPhoto,
  resolveImage: PptxImageResolver,
  box: {
    x: number;
    y: number;
    w: number;
    h: number;
    figNum?: string;
    captionH?: number;
    maxDim?: number;
  }
) {
  const captionH = box.captionH ?? 0.3;
  const imgH = Math.max(0.5, box.h - captionH);

  slide.addShape(pptx.ShapeType.rect, {
    x: box.x,
    y: box.y,
    w: box.w,
    h: imgH,
    fill: { color: photo.fit === 'contain' ? C.PURE_WHITE : C.PANEL_ALT },
    line: { color: C.HAIRLINE, width: 0.75 },
  });

  const pad = photo.fit === 'contain' ? 0.08 : 0.02;
  const drawW = box.w - pad * 2;
  const drawH = imgH - pad * 2;
  const useCustomFocalCrop =
    photo.fit !== 'contain' && photo.focusY !== undefined;

  await addResolvedImage(slide, photo.src, resolveImage, {
    x: box.x + pad,
    y: box.y + pad,
    w: drawW,
    h: drawH,
    sizingType: photo.fit === 'contain' ? 'contain' : 'cover',
    maxDim: box.maxDim ?? (photo.fit === 'contain' ? 1400 : 1100),
    preservePng:
      photo.fit === 'contain' && photo.src.toLowerCase().includes('.png'),
    ...(useCustomFocalCrop
      ? { cropRatio: drawW / drawH, focusY: photo.focusY }
      : {}),
  });

  const captionRuns: PptxGenJS.TextProps[] = [];
  if (box.figNum) {
    captionRuns.push({
      text: `${box.figNum}  `,
      options: { bold: true, color: C.AZURE },
    });
  }
  captionRuns.push({
    text: photo.caption,
    options: { italic: true, color: C.MUTED },
  });

  slide.addText(captionRuns, {
    x: box.x,
    y: box.y + imgH + 0.03,
    w: box.w,
    h: captionH - 0.03,
    fontFace: FONT_SANS,
    fontSize: 8.3,
    valign: 'top',
    align: 'left',
    margin: 0,
  });
}

function addMonographHeaderFooter(
  pptx: PptxGenJS,
  slide: PptxGenJS.Slide,
  deck: DynamicPortfolioDeck,
  chapterLabel: string,
  title: string,
  slideNum: number,
  totalSlides: number
) {
  slide.background = { color: C.CANVAS };

  slide.addText(chapterLabel, {
    x: 0.65,
    y: 0.3,
    w: 8.5,
    h: 0.22,
    fontFace: FONT_SANS,
    fontSize: 8.8,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.2,
    margin: 0,
  });

  slide.addText(`${deck.ownerName}, ${deck.ownerDegree}`, {
    x: 9.2,
    y: 0.3,
    w: 3.48,
    h: 0.22,
    fontFace: FONT_SANS,
    fontSize: 8.5,
    color: C.ICE,
    align: 'right',
    margin: 0,
  });

  slide.addText(title, {
    x: 0.65,
    y: 0.54,
    w: 11.9,
    h: 0.46,
    fontFace: FONT_SERIF,
    fontSize: 20.5,
    bold: true,
    color: C.WHITE,
    margin: 0,
  });

  slide.addShape(pptx.ShapeType.line, {
    x: 0.65,
    y: 1.08,
    w: 12.03,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.85 },
  });

  slide.addShape(pptx.ShapeType.line, {
    x: 0.65,
    y: 1.08,
    w: 1.15,
    h: 0,
    line: { color: C.ACCENT_BRIGHT, width: 2.0 },
  });

  // Minimalist Footer
  slide.addShape(pptx.ShapeType.line, {
    x: 0.65,
    y: 7.04,
    w: 12.03,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.7 },
  });

  slide.addText(
    deck.lang === 'en'
      ? `Portfolio · Environmental Engineering & Management · ${deck.university}`
      : `Portofolio · Teknik & Manajemen Lingkungan · ${deck.university}`,
    {
      x: 0.65,
      y: 7.1,
      w: 9.6,
      h: 0.24,
      fontFace: FONT_SANS,
      fontSize: 8.2,
      color: C.MUTED,
      margin: 0,
    }
  );

  slide.addText(
    `${String(slideNum).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    {
      x: 11.3,
      y: 7.1,
      w: 1.38,
      h: 0.24,
      fontFace: FONT_SANS,
      fontSize: 8.5,
      bold: true,
      color: C.ICE,
      align: 'right',
      margin: 0,
    }
  );
}

function addEditorialBullets(
  slide: PptxGenJS.Slide,
  bullets: string[],
  box: {
    x: number;
    y: number;
    w: number;
    h: number;
    fontSize?: number;
    dark?: boolean;
  }
) {
  if (bullets.length === 0) return;
  const runs = bullets.map((text) => ({
    text,
    options: {
      bullet: { code: '2014', color: C.AZURE },
      paraSpaceAfter: 5.5,
      breakLine: true,
    },
  }));

  slide.addText(runs, {
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    fontFace: FONT_SANS,
    fontSize: box.fontSize ?? 10.1,
    color: C.BODY,
    valign: 'top',
    margin: 0,
    lineSpacingMultiple: 1.22,
  });
}

// =========================================================================
// SLIDE RENDERERS
// =========================================================================

async function renderCoverSlide(
  pptx: PptxGenJS,
  s: CoverSlide,
  resolveImage: PptxImageResolver
) {
  const slide = pptx.addSlide();
  slide.background = { color: C.CANVAS };

  // LAYER 1: Asymmetric Dominant Blue Split Canvas — Right Rich Royal Navy Panel
  slide.addShape(pptx.ShapeType.rect, {
    x: 5.75,
    y: 0,
    w: 7.583,
    h: 7.5,
    fill: { color: C.PANEL },
    line: { color: C.PANEL, width: 0 },
  });

  // Architectural inner frame inside Royal Navy panel
  slide.addShape(pptx.ShapeType.rect, {
    x: 6.02,
    y: 0.34,
    w: 7.0,
    h: 5.62,
    fill: { color: C.PANEL },
    line: { color: C.HAIRLINE, width: 0.9 },
  });

  // Vertical Luminous Cobalt architectural seam
  slide.addShape(pptx.ShapeType.rect, {
    x: 5.74,
    y: 0,
    w: 0.035,
    h: 7.5,
    fill: { color: C.ACCENT_BRIGHT },
    line: { color: C.ACCENT_BRIGHT, width: 0 },
  });

  // Quiet top-right institutional stamp inside Royal Navy frame
  slide.addText(s.institutionStamp, {
    x: 7.4,
    y: 0.48,
    w: 5.38,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 8,
    bold: true,
    color: C.ICE,
    charSpacing: 1.6,
    align: 'right',
    margin: 0,
  });

  // Subtle monumental editorial backdrop word BEHIND portrait for layered depth
  slide.addText('PORTFOLIO', {
    x: 6.05,
    y: 0.84,
    w: 6.95,
    h: 1.1,
    fontFace: FONT_SERIF,
    fontSize: 64,
    bold: true,
    color: C.BACKDROP_WORD,
    align: 'center',
    margin: 0,
  });

  // LAYER 2: FULL UNCLIPPED GRADUATION PORTRAIT RESTING FLUSH ON BOTTOM RIBBON
  await addResolvedImage(slide, s.portraitSrc, resolveImage, {
    x: 5.15,
    y: 1.49,
    w: 7.86,
    h: 4.47,
    sizingType: 'contain',
    maxDim: 1600,
    preservePng: true,
  });

  // LAYER 3: Unobstructed Left Editorial Masthead & Title Stack on Deep Sapphire
  slide.addText(s.editionLabel.toUpperCase(), {
    x: 0.62,
    y: 0.36,
    w: 3.05,
    h: 0.22,
    fontFace: FONT_SANS,
    fontSize: 8.4,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.6,
    margin: 0,
  });
  slide.addText(s.periodLabel, {
    x: 3.55,
    y: 0.36,
    w: 1.85,
    h: 0.22,
    fontFace: FONT_SANS,
    fontSize: 8.4,
    color: C.ICE,
    align: 'right',
    margin: 0,
  });
  slide.addShape(pptx.ShapeType.line, {
    x: 0.62,
    y: 0.66,
    w: 4.78,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.8 },
  });

  // Discipline kicker
  slide.addText(s.disciplineKicker, {
    x: 0.62,
    y: 0.96,
    w: 4.2,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 8.6,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.5,
    margin: 0,
  });

  // Monumental 3-line Editorial Serif Name
  const parts = s.name.trim().split(/\s+/);
  const line1 = parts[0] ?? s.name;
  const line2 = parts.slice(1).join(' ');
  const nameRuns: PptxGenJS.TextProps[] = [
    { text: `${line1}\n`, options: { bold: true, color: C.WHITE } },
    ...(line2
      ? [{ text: `${line2},\n`, options: { bold: true, color: C.WHITE } }]
      : []),
    {
      text: s.degree,
      options: { italic: true, bold: false, color: C.AZURE },
    },
  ];
  slide.addText(nameRuns, {
    x: 0.62,
    y: 1.24,
    w: 4.18,
    h: 1.84,
    fontFace: FONT_SERIF,
    fontSize: 31.5,
    valign: 'top',
    lineSpacingMultiple: 1.04,
    margin: 0,
  });

  // Luminous Azure accent rule
  slide.addShape(pptx.ShapeType.line, {
    x: 0.62,
    y: 3.2,
    w: 0.82,
    h: 0,
    line: { color: C.ACCENT_BRIGHT, width: 2.2 },
  });

  // Subtitle & Tagline
  slide.addText(s.subtitle, {
    x: 0.62,
    y: 3.38,
    w: 4.12,
    h: 0.56,
    fontFace: FONT_SANS,
    fontSize: 10.4,
    bold: true,
    color: C.WHITE,
    valign: 'top',
    lineSpacingMultiple: 1.22,
    margin: 0,
  });

  slide.addText(s.tagline, {
    x: 0.62,
    y: 4.0,
    w: 4.02,
    h: 1.45,
    fontFace: FONT_SANS,
    fontSize: 9.5,
    color: C.BODY,
    valign: 'top',
    lineSpacingMultiple: 1.32,
    margin: 0,
  });

  // LAYER 4: OVERLAPPING BOTTOM EXECUTIVE CREDENTIAL & CONTACT RIBBON
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.62,
    y: 5.96,
    w: 12.09,
    h: 1.22,
    fill: { color: C.DEEP },
    line: { color: C.HAIRLINE, width: 0.8 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.62,
    y: 5.96,
    w: 12.09,
    h: 0.038,
    fill: { color: C.ACCENT_BRIGHT },
    line: { color: C.ACCENT_BRIGHT, width: 0 },
  });

  const colW = 11.6 / Math.max(1, s.metrics.length);
  s.metrics.forEach((m, idx) => {
    const mx = 0.88 + idx * colW;
    if (idx > 0) {
      slide.addShape(pptx.ShapeType.line, {
        x: mx - 0.14,
        y: 6.14,
        w: 0,
        h: 0.52,
        line: { color: C.HAIRLINE, width: 0.8 },
      });
    }
    slide.addText(m.value, {
      x: mx,
      y: 6.1,
      w: colW - 0.25,
      h: 0.3,
      fontFace: FONT_SERIF,
      fontSize: 13.5,
      bold: true,
      color: C.WHITE,
      margin: 0,
    });
    slide.addText(m.label, {
      x: mx,
      y: 6.42,
      w: colW - 0.25,
      h: 0.24,
      fontFace: FONT_SANS,
      fontSize: 8.4,
      color: C.ICE,
      margin: 0,
    });
  });

  // Subtle hairline & live contact strip inside ribbon bottom
  slide.addShape(pptx.ShapeType.line, {
    x: 0.88,
    y: 6.76,
    w: 11.57,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.65 },
  });
  slide.addText(s.contactLine, {
    x: 0.88,
    y: 6.83,
    w: 11.57,
    h: 0.26,
    fontFace: FONT_SANS,
    fontSize: 8.4,
    color: C.MUTED,
    margin: 0,
  });
}

function renderOverviewSlide(
  pptx: PptxGenJS,
  deck: DynamicPortfolioDeck,
  s: OverviewSlide,
  slideNum: number,
  totalSlides: number
) {
  const slide = pptx.addSlide();
  addMonographHeaderFooter(pptx, slide, deck, s.eyebrow, s.title, slideNum, totalSlides);

  // Lead editorial bio
  slide.addText(s.bio, {
    x: 0.65,
    y: 1.24,
    w: 12.03,
    h: 0.72,
    fontFace: FONT_SANS,
    fontSize: 10.6,
    color: C.BODY,
    valign: 'top',
    lineSpacingMultiple: 1.28,
    margin: 0,
  });
  slide.addShape(pptx.ShapeType.line, {
    x: 0.65,
    y: 2.04,
    w: 12.03,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.75 },
  });

  // Hairline-divided columns for pillars
  const count = Math.max(1, s.pillars.length);
  const colW = 12.03 / count;
  s.pillars.forEach((p, idx) => {
    const px = 0.65 + idx * colW;
    if (idx > 0) {
      slide.addShape(pptx.ShapeType.line, {
        x: px - 0.14,
        y: 2.2,
        w: 0,
        h: 2.7,
        line: { color: C.HAIRLINE, width: 0.75 },
      });
    }
    slide.addText(`0${idx + 1}  ${p.tag}`, {
      x: px + (idx > 0 ? 0.06 : 0),
      y: 2.22,
      w: colW - 0.3,
      h: 0.24,
      fontFace: FONT_SANS,
      fontSize: 8.6,
      bold: true,
      color: C.AZURE,
      charSpacing: 1.1,
      margin: 0,
    });
    slide.addText(p.title, {
      x: px + (idx > 0 ? 0.06 : 0),
      y: 2.52,
      w: colW - 0.3,
      h: 0.48,
      fontFace: FONT_SERIF,
      fontSize: 12.6,
      bold: true,
      color: C.WHITE,
      valign: 'top',
      margin: 0,
    });
    slide.addText(p.orgs, {
      x: px + (idx > 0 ? 0.06 : 0),
      y: 3.04,
      w: colW - 0.3,
      h: 0.4,
      fontFace: FONT_SANS,
      fontSize: 9,
      bold: true,
      color: C.ICE,
      valign: 'top',
      margin: 0,
    });
    slide.addText(p.proof, {
      x: px + (idx > 0 ? 0.06 : 0),
      y: 3.48,
      w: colW - 0.3,
      h: 1.4,
      fontFace: FONT_SANS,
      fontSize: 9.3,
      color: C.BODY,
      valign: 'top',
      lineSpacingMultiple: 1.25,
      margin: 0,
    });
  });

  // Deep Midnight Blue Timeline Band
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.65,
    y: 5.12,
    w: 12.03,
    h: 1.74,
    fill: { color: C.DEEP },
    line: { color: C.HAIRLINE, width: 0.85 },
  });
  slide.addText(s.timelineTitle, {
    x: 0.92,
    y: 5.26,
    w: 11.4,
    h: 0.22,
    fontFace: FONT_SANS,
    fontSize: 8.5,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.4,
    margin: 0,
  });
  slide.addShape(pptx.ShapeType.line, {
    x: 0.92,
    y: 5.64,
    w: 11.45,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.9 },
  });

  const tCount = Math.max(1, s.timeline.length);
  const tW = 11.45 / tCount;
  s.timeline.forEach((t, idx) => {
    const tx = 0.92 + idx * tW;
    slide.addShape(pptx.ShapeType.ellipse, {
      x: tx,
      y: 5.58,
      w: 0.12,
      h: 0.12,
      fill: { color: C.AZURE },
      line: { color: C.DEEP, width: 1.2 },
    });
    slide.addText(t.year, {
      x: tx,
      y: 5.76,
      w: tW - 0.25,
      h: 0.28,
      fontFace: FONT_SERIF,
      fontSize: 13.5,
      bold: true,
      color: C.WHITE,
      margin: 0,
    });
    slide.addText(t.title, {
      x: tx,
      y: 6.06,
      w: tW - 0.25,
      h: 0.24,
      fontFace: FONT_SANS,
      fontSize: 9.2,
      bold: true,
      color: C.ICE,
      margin: 0,
    });
    slide.addText(t.detail, {
      x: tx,
      y: 6.3,
      w: tW - 0.25,
      h: 0.44,
      fontFace: FONT_SANS,
      fontSize: 8.6,
      color: C.MUTED,
      valign: 'top',
      margin: 0,
    });
  });
}

async function renderExperienceFeatureSlide(
  pptx: PptxGenJS,
  deck: DynamicPortfolioDeck,
  s: ExperienceFeatureSlide,
  slideNum: number,
  totalSlides: number,
  resolveImage: PptxImageResolver
) {
  const slide = pptx.addSlide();
  addMonographHeaderFooter(pptx, slide, deck, s.eyebrow, s.title, slideNum, totalSlides);

  // Left Editorial Narrative Column
  const hasLogo = Boolean(s.logoSrc);
  if (hasLogo) {
    slide.addShape(pptx.ShapeType.rect, {
      x: 0.65,
      y: 1.32,
      w: 0.58,
      h: 0.58,
      fill: { color: C.PURE_WHITE },
      line: { color: C.HAIRLINE, width: 0.75 },
    });
    await addResolvedImage(slide, s.logoSrc, resolveImage, {
      x: 0.71,
      y: 1.38,
      w: 0.46,
      h: 0.46,
      sizingType: 'contain',
      maxDim: 320,
      preservePng: true,
    });
  }

  const orgX = hasLogo ? 1.38 : 0.65;
  const orgW = hasLogo ? 5.05 : 5.78;
  slide.addText(s.org, {
    x: orgX,
    y: 1.3,
    w: orgW,
    h: 0.34,
    fontFace: FONT_SERIF,
    fontSize: 13.5,
    bold: true,
    color: C.WHITE,
    margin: 0,
  });

  const metaRuns: PptxGenJS.TextProps[] = [
    { text: s.meta, options: { color: C.ICE } },
  ];
  if (s.badge) {
    metaRuns.push({ text: '  ·  ', options: { color: C.HAIRLINE } });
    metaRuns.push({
      text: s.badge,
      options: { bold: true, color: C.EMERALD },
    });
  }
  slide.addText(metaRuns, {
    x: orgX,
    y: 1.66,
    w: orgW,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 9.4,
    margin: 0,
  });

  // Rich Royal Navy Deliverable Strip
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.65,
    y: 2.1,
    w: 5.75,
    h: 0.78,
    fill: { color: C.PANEL },
    line: { color: C.HAIRLINE, width: 0.8 },
  });
  slide.addText(s.deliverableLabel.toUpperCase(), {
    x: 0.85,
    y: 2.18,
    w: 5.35,
    h: 0.2,
    fontFace: FONT_SANS,
    fontSize: 8,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.2,
    margin: 0,
  });
  slide.addText(s.deliverable, {
    x: 0.85,
    y: 2.38,
    w: 5.35,
    h: 0.44,
    fontFace: FONT_SANS,
    fontSize: 9.8,
    bold: true,
    color: C.WHITE,
    valign: 'top',
    margin: 0,
  });

  addEditorialBullets(slide, s.bullets, {
    x: 0.65,
    y: 3.12,
    w: 5.75,
    h: 3.75,
    fontSize: 10.1,
  });

  // Right Column: 1-3 Editorial Photos OR Structured Executive Summary Card
  if (s.photos.length >= 3) {
    await addEditorialPhoto(pptx, slide, s.photos[0], resolveImage, {
      x: 6.72,
      y: 1.32,
      w: 5.96,
      h: 3.05,
      figNum: 'Fig. 01',
    });
    await addEditorialPhoto(pptx, slide, s.photos[1], resolveImage, {
      x: 6.72,
      y: 4.54,
      w: 2.86,
      h: 2.3,
      figNum: 'Fig. 02',
    });
    await addEditorialPhoto(pptx, slide, s.photos[2], resolveImage, {
      x: 9.82,
      y: 4.54,
      w: 2.86,
      h: 2.3,
      figNum: 'Fig. 03',
    });
  } else if (s.photos.length === 2) {
    await addEditorialPhoto(pptx, slide, s.photos[0], resolveImage, {
      x: 6.72,
      y: 1.32,
      w: 5.96,
      h: 2.66,
      figNum: 'Fig. 01',
    });
    await addEditorialPhoto(pptx, slide, s.photos[1], resolveImage, {
      x: 6.72,
      y: 4.18,
      w: 5.96,
      h: 2.66,
      figNum: 'Fig. 02',
    });
  } else if (s.photos.length === 1) {
    await addEditorialPhoto(pptx, slide, s.photos[0], resolveImage, {
      x: 6.72,
      y: 1.32,
      w: 5.96,
      h: 5.48,
      figNum: 'Fig. 01',
    });
  } else {
    slide.addShape(pptx.ShapeType.rect, {
      x: 6.72,
      y: 1.32,
      w: 5.96,
      h: 5.48,
      fill: { color: C.DEEP },
      line: { color: C.HAIRLINE, width: 0.85 },
    });
    slide.addText(
      deck.lang === 'en' ? 'ROLE OVERVIEW' : 'RINGKASAN PERAN',
      {
        x: 7.05,
        y: 1.66,
        w: 5.3,
        h: 0.24,
        fontFace: FONT_SANS,
        fontSize: 8.6,
        bold: true,
        color: C.AZURE,
        charSpacing: 1.4,
        margin: 0,
      }
    );
    slide.addText(s.summary || s.deliverable, {
      x: 7.05,
      y: 2.02,
      w: 5.3,
      h: 2.2,
      fontFace: FONT_SERIF,
      fontSize: 13.5,
      color: C.WHITE,
      valign: 'top',
      lineSpacingMultiple: 1.35,
      margin: 0,
    });
    if (s.appliedSkills.length > 0) {
      slide.addShape(pptx.ShapeType.line, {
        x: 7.05,
        y: 4.46,
        w: 5.3,
        h: 0,
        line: { color: C.HAIRLINE, width: 0.8 },
      });
      slide.addText(
        deck.lang === 'en' ? 'APPLIED COMPETENCIES' : 'KOMPETENSI TERAPAN',
        {
          x: 7.05,
          y: 4.66,
          w: 5.3,
          h: 0.24,
          fontFace: FONT_SANS,
          fontSize: 8.6,
          bold: true,
          color: C.AZURE,
          charSpacing: 1.4,
          margin: 0,
        }
      );
      slide.addText(s.appliedSkills.join('  ·  '), {
        x: 7.05,
        y: 5.02,
        w: 5.3,
        h: 1.4,
        fontFace: FONT_SANS,
        fontSize: 10.5,
        color: C.ICE,
        valign: 'top',
        lineSpacingMultiple: 1.4,
        margin: 0,
      });
    }
  }
}

async function renderExperienceSplitSlide(
  pptx: PptxGenJS,
  deck: DynamicPortfolioDeck,
  s: ExperienceSplitSlide,
  slideNum: number,
  totalSlides: number,
  resolveImage: PptxImageResolver
) {
  const slide = pptx.addSlide();
  addMonographHeaderFooter(pptx, slide, deck, s.eyebrow, s.title, slideNum, totalSlides);

  // Top-left Primary Experience
  if (s.primary.logoSrc) {
    slide.addShape(pptx.ShapeType.rect, {
      x: 0.65,
      y: 1.3,
      w: 0.54,
      h: 0.54,
      fill: { color: C.PURE_WHITE },
      line: { color: C.HAIRLINE, width: 0.75 },
    });
    await addResolvedImage(slide, s.primary.logoSrc, resolveImage, {
      x: 0.7,
      y: 1.35,
      w: 0.44,
      h: 0.44,
      sizingType: 'contain',
      maxDim: 300,
      preservePng: true,
    });
  }

  slide.addText(s.primary.org, {
    x: 1.32,
    y: 1.28,
    w: 5.1,
    h: 0.3,
    fontFace: FONT_SERIF,
    fontSize: 13.2,
    bold: true,
    color: C.WHITE,
    margin: 0,
  });
  slide.addText(`${s.primary.role} · ${s.primary.meta}`, {
    x: 1.32,
    y: 1.58,
    w: 5.1,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 9,
    bold: true,
    color: C.AZURE,
    margin: 0,
  });
  slide.addShape(pptx.ShapeType.line, {
    x: 0.65,
    y: 1.96,
    w: 5.75,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.75 },
  });

  addEditorialBullets(slide, s.primary.bullets, {
    x: 0.65,
    y: 2.08,
    w: 5.75,
    h: 2.55,
    fontSize: 9.6,
  });

  // Bottom-left Secondary Midnight Blue Card (IPB Teaching Assistant)
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.65,
    y: 4.82,
    w: 5.75,
    h: 2.02,
    fill: { color: C.DEEP },
    line: { color: C.HAIRLINE, width: 0.85 },
  });
  if (s.secondary.logoSrc) {
    slide.addShape(pptx.ShapeType.rect, {
      x: 0.85,
      y: 5.02,
      w: 0.48,
      h: 0.48,
      fill: { color: C.PURE_WHITE },
      line: { color: C.PURE_WHITE, width: 0 },
    });
    await addResolvedImage(slide, s.secondary.logoSrc, resolveImage, {
      x: 0.89,
      y: 5.06,
      w: 0.4,
      h: 0.4,
      sizingType: 'contain',
      maxDim: 260,
      preservePng: true,
    });
  }
  slide.addText(s.secondary.org, {
    x: 1.46,
    y: 5.0,
    w: 4.75,
    h: 0.28,
    fontFace: FONT_SERIF,
    fontSize: 12,
    bold: true,
    color: C.WHITE,
    margin: 0,
  });
  slide.addText(`${s.secondary.role} · ${s.secondary.meta}`, {
    x: 1.46,
    y: 5.28,
    w: 4.75,
    h: 0.22,
    fontFace: FONT_SANS,
    fontSize: 8.8,
    bold: true,
    color: C.AZURE,
    margin: 0,
  });
  addEditorialBullets(slide, s.secondary.bullets, {
    x: 0.85,
    y: 5.62,
    w: 5.35,
    h: 1.12,
    fontSize: 9.2,
    dark: true,
  });

  // Right Photo Grid
  if (s.primary.photos.length >= 3) {
    await addEditorialPhoto(pptx, slide, s.primary.photos[0], resolveImage, {
      x: 6.72,
      y: 1.3,
      w: 5.96,
      h: 2.95,
      figNum: 'Fig. 01',
    });
    await addEditorialPhoto(pptx, slide, s.primary.photos[1], resolveImage, {
      x: 6.72,
      y: 4.44,
      w: 2.86,
      h: 2.4,
      figNum: 'Fig. 02',
    });
    await addEditorialPhoto(pptx, slide, s.primary.photos[2], resolveImage, {
      x: 9.82,
      y: 4.44,
      w: 2.86,
      h: 2.4,
      figNum: 'Fig. 03',
    });
  } else if (s.primary.photos.length > 0) {
    await addEditorialPhoto(pptx, slide, s.primary.photos[0], resolveImage, {
      x: 6.72,
      y: 1.3,
      w: 5.96,
      h: 5.54,
      figNum: 'Fig. 01',
    });
  }
}

async function renderProjectShowcaseSlide(
  pptx: PptxGenJS,
  deck: DynamicPortfolioDeck,
  s: ProjectShowcaseSlide,
  slideNum: number,
  totalSlides: number,
  resolveImage: PptxImageResolver
) {
  const slide = pptx.addSlide();
  addMonographHeaderFooter(pptx, slide, deck, s.eyebrow, s.title, slideNum, totalSlides);

  // Top Deep Blue Strip
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.65,
    y: 1.26,
    w: 12.03,
    h: 0.56,
    fill: { color: C.DEEP },
    line: { color: C.HAIRLINE, width: 0.75 },
  });
  slide.addText(s.subtitle, {
    x: 0.88,
    y: 1.34,
    w: 7.4,
    h: 0.36,
    fontFace: FONT_SERIF,
    fontSize: 11.4,
    bold: true,
    color: C.WHITE,
    valign: 'middle',
    margin: 0,
  });
  slide.addText(s.meta, {
    x: 8.3,
    y: 1.34,
    w: 4.15,
    h: 0.36,
    fontFace: FONT_SANS,
    fontSize: 8.8,
    bold: true,
    color: C.AZURE,
    align: 'right',
    valign: 'middle',
    margin: 0,
  });

  // 3-Column Cartography & Field Gallery
  const pW = 3.84;
  for (let i = 0; i < Math.min(3, s.photos.length); i++) {
    await addEditorialPhoto(pptx, slide, s.photos[i], resolveImage, {
      x: 0.65 + i * (pW + 0.255),
      y: 2.0,
      w: pW,
      h: 3.16,
      figNum: `Fig. 0${i + 1}`,
    });
  }

  // Bottom Findings + Outcome
  slide.addShape(pptx.ShapeType.line, {
    x: 0.65,
    y: 5.3,
    w: 12.03,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.75 },
  });

  addEditorialBullets(slide, s.bullets, {
    x: 0.65,
    y: 5.44,
    w: 7.85,
    h: 1.45,
    fontSize: 9.4,
  });

  slide.addShape(pptx.ShapeType.rect, {
    x: 8.75,
    y: 5.44,
    w: 3.93,
    h: 1.38,
    fill: { color: C.PANEL },
    line: { color: C.HAIRLINE, width: 0.8 },
  });
  slide.addText(s.impactLabel.toUpperCase(), {
    x: 8.95,
    y: 5.56,
    w: 3.53,
    h: 0.22,
    fontFace: FONT_SANS,
    fontSize: 8,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.2,
    margin: 0,
  });
  slide.addText(s.impact, {
    x: 8.95,
    y: 5.82,
    w: 3.53,
    h: 0.9,
    fontFace: FONT_SANS,
    fontSize: 9.4,
    bold: true,
    color: C.WHITE,
    valign: 'top',
    margin: 0,
  });
}

async function renderProjectFeatureSlide(
  pptx: PptxGenJS,
  deck: DynamicPortfolioDeck,
  s: ProjectFeatureSlide,
  slideNum: number,
  totalSlides: number,
  resolveImage: PptxImageResolver
) {
  const slide = pptx.addSlide();
  addMonographHeaderFooter(pptx, slide, deck, s.eyebrow, s.title, slideNum, totalSlides);

  // Left 5-col Editorial Column
  slide.addText(s.subtitle, {
    x: 0.65,
    y: 1.3,
    w: 4.95,
    h: 0.42,
    fontFace: FONT_SERIF,
    fontSize: 12.6,
    bold: true,
    color: C.WHITE,
    valign: 'top',
    margin: 0,
  });
  slide.addText(s.meta, {
    x: 0.65,
    y: 1.78,
    w: 4.95,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 9.2,
    bold: true,
    color: C.AZURE,
    margin: 0,
  });
  slide.addShape(pptx.ShapeType.line, {
    x: 0.65,
    y: 2.12,
    w: 4.95,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.75 },
  });

  addEditorialBullets(slide, s.bullets, {
    x: 0.65,
    y: 2.28,
    w: 4.95,
    h: 3.0,
    fontSize: 10,
  });

  // Midnight Blue Result Block
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.65,
    y: 5.44,
    w: 4.95,
    h: 1.38,
    fill: { color: C.DEEP },
    line: { color: C.HAIRLINE, width: 0.85 },
  });
  slide.addText(s.impactLabel.toUpperCase(), {
    x: 0.88,
    y: 5.58,
    w: 4.5,
    h: 0.22,
    fontFace: FONT_SANS,
    fontSize: 8.2,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.3,
    margin: 0,
  });
  slide.addText(s.impact, {
    x: 0.88,
    y: 5.86,
    w: 4.5,
    h: 0.84,
    fontFace: FONT_SANS,
    fontSize: 9.8,
    color: C.WHITE,
    valign: 'top',
    margin: 0,
  });

  // Right 7-col Stacked Photos OR Structured Summary Panel
  if (s.photos.length >= 2) {
    await addEditorialPhoto(pptx, slide, s.photos[0], resolveImage, {
      x: 5.95,
      y: 1.3,
      w: 6.73,
      h: 2.66,
      figNum: 'Fig. 01',
    });
    await addEditorialPhoto(pptx, slide, s.photos[1], resolveImage, {
      x: 5.95,
      y: 4.16,
      w: 6.73,
      h: 2.66,
      figNum: 'Fig. 02',
    });
  } else if (s.photos.length === 1) {
    await addEditorialPhoto(pptx, slide, s.photos[0], resolveImage, {
      x: 5.95,
      y: 1.3,
      w: 6.73,
      h: 5.52,
      figNum: 'Fig. 01',
    });
  } else {
    slide.addShape(pptx.ShapeType.rect, {
      x: 5.95,
      y: 1.3,
      w: 6.73,
      h: 5.52,
      fill: { color: C.PANEL },
      line: { color: C.HAIRLINE, width: 0.85 },
    });
    slide.addText(
      deck.lang === 'en' ? 'PROJECT SUMMARY' : 'RINGKASAN PROYEK',
      {
        x: 6.3,
        y: 1.66,
        w: 6.0,
        h: 0.24,
        fontFace: FONT_SANS,
        fontSize: 8.6,
        bold: true,
        color: C.AZURE,
        charSpacing: 1.4,
        margin: 0,
      }
    );
    slide.addText(s.summary, {
      x: 6.3,
      y: 2.04,
      w: 6.0,
      h: 2.4,
      fontFace: FONT_SERIF,
      fontSize: 13.5,
      color: C.WHITE,
      valign: 'top',
      lineSpacingMultiple: 1.35,
      margin: 0,
    });
    if (s.appliedSkills.length > 0) {
      slide.addText(s.appliedSkills.join('  ·  '), {
        x: 6.3,
        y: 4.8,
        w: 6.0,
        h: 1.2,
        fontFace: FONT_SANS,
        fontSize: 10.2,
        bold: true,
        color: C.ICE,
        margin: 0,
      });
    }
  }
}

async function renderProjectPairSlide(
  pptx: PptxGenJS,
  deck: DynamicPortfolioDeck,
  s: ProjectPairSlide,
  slideNum: number,
  totalSlides: number,
  resolveImage: PptxImageResolver
) {
  const slide = pptx.addSlide();
  addMonographHeaderFooter(pptx, slide, deck, s.eyebrow, s.title, slideNum, totalSlides);

  slide.addShape(pptx.ShapeType.line, {
    x: 6.66,
    y: 1.32,
    w: 0,
    h: 5.48,
    line: { color: C.HAIRLINE, width: 0.85 },
  });

  for (let idx = 0; idx < s.items.length; idx++) {
    const item = s.items[idx];
    const baseX = idx === 0 ? 0.65 : 6.96;
    const colW = 5.72;

    slide.addText(item.title, {
      x: baseX,
      y: 1.3,
      w: colW,
      h: 0.36,
      fontFace: FONT_SERIF,
      fontSize: 13.6,
      bold: true,
      color: C.WHITE,
      margin: 0,
    });
    slide.addText(`${item.context} · ${item.meta}`, {
      x: baseX,
      y: 1.66,
      w: colW,
      h: 0.24,
      fontFace: FONT_SANS,
      fontSize: 9,
      bold: true,
      color: C.AZURE,
      margin: 0,
    });
    slide.addText(item.summary, {
      x: baseX,
      y: 1.98,
      w: colW,
      h: 0.56,
      fontFace: FONT_SANS,
      fontSize: 9.6,
      color: C.BODY,
      valign: 'top',
      margin: 0,
    });
    addEditorialBullets(slide, item.bullets, {
      x: baseX,
      y: 2.6,
      w: colW,
      h: 1.4,
      fontSize: 9.3,
    });

    const pW = (colW - 0.22) / 2;
    for (let pi = 0; pi < Math.min(2, item.photos.length); pi++) {
      await addEditorialPhoto(pptx, slide, item.photos[pi], resolveImage, {
        x: baseX + pi * (pW + 0.22),
        y: 4.18,
        w: pW,
        h: 2.62,
        figNum: `Fig. 0${idx * 2 + pi + 1}`,
      });
    }
  }
}

async function renderLeadershipOrgSlide(
  pptx: PptxGenJS,
  deck: DynamicPortfolioDeck,
  s: LeadershipOrgSlide,
  slideNum: number,
  totalSlides: number,
  resolveImage: PptxImageResolver
) {
  const slide = pptx.addSlide();
  addMonographHeaderFooter(pptx, slide, deck, s.eyebrow, s.title, slideNum, totalSlides);

  slide.addText(s.orgSubtitle, {
    x: 0.65,
    y: 1.24,
    w: 12.03,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 9.6,
    color: C.ICE,
    margin: 0,
  });

  const twoCols = s.programs.length >= 2;
  if (twoCols) {
    slide.addShape(pptx.ShapeType.line, {
      x: 6.66,
      y: 1.62,
      w: 0,
      h: 5.2,
      line: { color: C.HAIRLINE, width: 0.85 },
    });
  }

  for (let idx = 0; idx < s.programs.length; idx++) {
    const prog = s.programs[idx];
    const baseX = twoCols ? (idx === 0 ? 0.65 : 6.96) : 0.65;
    const colW = twoCols ? 5.72 : 12.03;

    slide.addText(prog.name, {
      x: baseX,
      y: 1.6,
      w: colW,
      h: 0.36,
      fontFace: FONT_SERIF,
      fontSize: 13.4,
      bold: true,
      color: C.WHITE,
      margin: 0,
    });
    slide.addText(`${prog.roleOrTag} · ${prog.year}`, {
      x: baseX,
      y: 1.96,
      w: colW,
      h: 0.24,
      fontFace: FONT_SANS,
      fontSize: 9,
      bold: true,
      color: C.AZURE,
      margin: 0,
    });
    slide.addText(prog.summary, {
      x: baseX,
      y: 2.26,
      w: colW,
      h: 0.64,
      fontFace: FONT_SANS,
      fontSize: 9.5,
      color: C.BODY,
      valign: 'top',
      margin: 0,
    });
    addEditorialBullets(slide, prog.bullets, {
      x: baseX,
      y: 2.94,
      w: colW,
      h: 1.15,
      fontSize: 9.2,
    });

    const pW = (colW - 0.22) / 2;
    for (let pi = 0; pi < Math.min(2, prog.photos.length); pi++) {
      await addEditorialPhoto(pptx, slide, prog.photos[pi], resolveImage, {
        x: baseX + pi * (pW + 0.22),
        y: 4.24,
        w: pW,
        h: 2.58,
        figNum: `Fig. 0${idx * 2 + pi + 1}`,
      });
    }
  }
}

async function renderCredentialsSkillsSlide(
  pptx: PptxGenJS,
  deck: DynamicPortfolioDeck,
  s: CredentialsSkillsSlide,
  slideNum: number,
  totalSlides: number,
  resolveImage: PptxImageResolver
) {
  const slide = pptx.addSlide();
  addMonographHeaderFooter(pptx, slide, deck, s.eyebrow, s.title, slideNum, totalSlides);

  // Left Top: Rich Royal Navy Education Card
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.65,
    y: 1.3,
    w: 5.85,
    h: 2.52,
    fill: { color: C.PANEL },
    line: { color: C.HAIRLINE, width: 0.85 },
  });
  slide.addText(s.education.heading, {
    x: 0.88,
    y: 1.44,
    w: 4.3,
    h: 0.2,
    fontFace: FONT_SANS,
    fontSize: 8.2,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.2,
    margin: 0,
  });
  slide.addText(s.education.university, {
    x: 0.88,
    y: 1.66,
    w: 4.5,
    h: 0.34,
    fontFace: FONT_SERIF,
    fontSize: 13.8,
    bold: true,
    color: C.WHITE,
    margin: 0,
  });
  slide.addText(s.education.degree, {
    x: 0.88,
    y: 2.02,
    w: 4.5,
    h: 0.36,
    fontFace: FONT_SANS,
    fontSize: 9.6,
    color: C.BODY,
    margin: 0,
  });
  slide.addText(`${s.education.period} · ${s.education.gpa}`, {
    x: 0.88,
    y: 2.42,
    w: 4.5,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 9.8,
    bold: true,
    color: C.ICE,
    margin: 0,
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 5.52,
    y: 1.44,
    w: 0.78,
    h: 0.78,
    fill: { color: C.PURE_WHITE },
    line: { color: C.HAIRLINE, width: 0.6 },
  });
  await addResolvedImage(slide, s.education.logoSrc, resolveImage, {
    x: 5.58,
    y: 1.5,
    w: 0.66,
    h: 0.66,
    sizingType: 'contain',
    maxDim: 300,
    preservePng: true,
  });

  // Capstone strip inside Education Card
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.88,
    y: 2.82,
    w: 5.4,
    h: 0.84,
    fill: { color: C.PANEL_ALT },
    line: { color: C.HAIRLINE, width: 0.65 },
  });
  slide.addText(
    [
      { text: `${s.education.capstoneLabel} `, options: { bold: true, color: C.ICE } },
      { text: s.education.capstoneText, options: { color: C.BODY } },
    ],
    {
      x: 1.02,
      y: 2.9,
      w: 5.12,
      h: 0.7,
      fontFace: FONT_SANS,
      fontSize: 8.8,
      valign: 'top',
      margin: 0,
    }
  );

  // Right Top: Deep Midnight Blue Certification Card
  const cert = s.certifications[0];
  slide.addShape(pptx.ShapeType.rect, {
    x: 6.82,
    y: 1.3,
    w: 5.86,
    h: 2.52,
    fill: { color: C.DEEP },
    line: { color: C.HAIRLINE, width: 0.85 },
  });
  if (cert) {
    slide.addText(`${cert.heading} · ${cert.date}`, {
      x: 7.08,
      y: 1.44,
      w: 5.34,
      h: 0.22,
      fontFace: FONT_SANS,
      fontSize: 8.2,
      bold: true,
      color: C.AZURE,
      charSpacing: 1.2,
      margin: 0,
    });
    slide.addText(cert.title, {
      x: 7.08,
      y: 1.68,
      w: 5.34,
      h: 0.44,
      fontFace: FONT_SERIF,
      fontSize: 13.4,
      bold: true,
      color: C.WHITE,
      margin: 0,
    });
    slide.addText(cert.issuer, {
      x: 7.08,
      y: 2.14,
      w: 5.34,
      h: 0.24,
      fontFace: FONT_SANS,
      fontSize: 9.2,
      color: C.ICE,
      margin: 0,
    });
    addEditorialBullets(slide, cert.areas, {
      x: 7.08,
      y: 2.46,
      w: 5.34,
      h: 1.26,
      fontSize: 8.9,
      dark: true,
    });
  }

  // Bottom Unboxed Hairline-Divided Skills Matrix
  slide.addShape(pptx.ShapeType.line, {
    x: 0.65,
    y: 4.1,
    w: 12.03,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.8 },
  });
  slide.addText(s.skillsHeading, {
    x: 0.65,
    y: 4.22,
    w: 6.4,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 8.6,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.2,
    margin: 0,
  });
  slide.addText(s.languagesLine, {
    x: 7.1,
    y: 4.22,
    w: 5.58,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 9,
    bold: true,
    color: C.ICE,
    align: 'right',
    margin: 0,
  });

  const gW = 12.03 / 3;
  s.skillGroups.forEach((g, idx) => {
    const gx = 0.65 + idx * gW;
    if (idx > 0) {
      slide.addShape(pptx.ShapeType.line, {
        x: gx - 0.14,
        y: 4.6,
        w: 0,
        h: 2.18,
        line: { color: C.HAIRLINE, width: 0.75 },
      });
    }
    slide.addText(g.title, {
      x: gx + (idx > 0 ? 0.06 : 0),
      y: 4.58,
      w: gW - 0.3,
      h: 0.28,
      fontFace: FONT_SERIF,
      fontSize: 11.5,
      bold: true,
      color: C.WHITE,
      margin: 0,
    });
    slide.addText(
      g.items.map((item) => ({
        text: `·  ${item}`,
        options: { breakLine: true, paraSpaceAfter: 2.5 },
      })),
      {
        x: gx + (idx > 0 ? 0.06 : 0),
        y: 4.92,
        w: gW - 0.3,
        h: 1.92,
        fontFace: FONT_SANS,
        fontSize: 9.2,
        color: C.BODY,
        valign: 'top',
        margin: 0,
      }
    );
  });
}

async function renderClosingSlide(
  pptx: PptxGenJS,
  s: ClosingSlide,
  lang: Language,
  resolveImage: PptxImageResolver
) {
  const slide = pptx.addSlide();
  slide.background = { color: C.DEEP };

  // Right 32% Rich Royal Navy Monograph Colophon Panel (Dominant Blue — zero white)
  slide.addShape(pptx.ShapeType.rect, {
    x: 9.05,
    y: 0,
    w: 4.283,
    h: 7.5,
    fill: { color: C.PANEL },
    line: { color: C.PANEL, width: 0 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 9.04,
    y: 0,
    w: 0.035,
    h: 7.5,
    fill: { color: C.ACCENT_BRIGHT },
    line: { color: C.ACCENT_BRIGHT, width: 0 },
  });

  // Left 68% Closing Headline & Hairline Contact Directory
  slide.addText(s.eyebrow, {
    x: 0.85,
    y: 0.9,
    w: 7.5,
    h: 0.26,
    fontFace: FONT_SANS,
    fontSize: 9,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.5,
    margin: 0,
  });
  slide.addText(`${s.title}.`, {
    x: 0.85,
    y: 1.24,
    w: 7.5,
    h: 0.96,
    fontFace: FONT_SERIF,
    fontSize: 44,
    bold: true,
    color: C.WHITE,
    margin: 0,
  });
  slide.addShape(pptx.ShapeType.line, {
    x: 0.85,
    y: 2.34,
    w: 0.9,
    h: 0,
    line: { color: C.AZURE, width: 1.8 },
  });
  slide.addText(s.availability, {
    x: 0.85,
    y: 2.58,
    w: 7.2,
    h: 0.9,
    fontFace: FONT_SANS,
    fontSize: 11.4,
    color: C.BODY,
    lineSpacingMultiple: 1.38,
    margin: 0,
  });

  slide.addShape(pptx.ShapeType.line, {
    x: 0.85,
    y: 4.12,
    w: 7.5,
    h: 0,
    line: { color: C.HAIRLINE, width: 0.8 },
  });

  s.contacts.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = 0.85 + col * 3.92;
    const cy = 4.38 + row * 1.12;
    slide.addText(c.label.toUpperCase(), {
      x: cx,
      y: cy,
      w: 3.6,
      h: 0.22,
      fontFace: FONT_SANS,
      fontSize: 8.2,
      bold: true,
      color: C.AZURE,
      charSpacing: 1.3,
      margin: 0,
    });
    slide.addText(c.value, {
      x: cx,
      y: cy + 0.26,
      w: 3.6,
      h: 0.34,
      fontFace: FONT_SANS,
      fontSize: 12.2,
      bold: true,
      color: C.WHITE,
      margin: 0,
    });
    slide.addShape(pptx.ShapeType.line, {
      x: cx,
      y: cy + 0.72,
      w: 3.45,
      h: 0,
      line: { color: C.HAIRLINE, width: 0.65 },
    });
  });

  // Right Royal Navy Colophon Content
  slide.addText(lang === 'en' ? 'PORTFOLIO · 2026' : 'PORTOFOLIO · 2026', {
    x: 9.45,
    y: 0.9,
    w: 3.5,
    h: 0.24,
    fontFace: FONT_SANS,
    fontSize: 8.2,
    bold: true,
    color: C.AZURE,
    charSpacing: 1.6,
    align: 'center',
    margin: 0,
  });

  // Circular IPB University Crest Medallion (replaces monogram box)
  slide.addShape(pptx.ShapeType.ellipse, {
    x: 10.5,
    y: 2.1,
    w: 1.38,
    h: 1.38,
    fill: { color: C.PANEL_ALT },
    line: { color: C.HAIRLINE, width: 0.85 },
  });
  slide.addShape(pptx.ShapeType.ellipse, {
    x: 10.58,
    y: 2.18,
    w: 1.22,
    h: 1.22,
    fill: { color: C.CANVAS },
    line: { color: C.AZURE, width: 1.2 },
  });
  await addResolvedImage(slide, s.crestLogoSrc, resolveImage, {
    x: 10.72,
    y: 2.32,
    w: 0.94,
    h: 0.94,
    sizingType: 'contain',
    maxDim: 400,
    preservePng: true,
  });

  slide.addText(s.subtitle, {
    x: 9.45,
    y: 3.74,
    w: 3.5,
    h: 0.52,
    fontFace: FONT_SERIF,
    fontSize: 13.5,
    bold: true,
    color: C.WHITE,
    align: 'center',
    margin: 0,
  });
  slide.addShape(pptx.ShapeType.line, {
    x: 10.76,
    y: 4.38,
    w: 0.86,
    h: 0,
    line: { color: C.AZURE, width: 1.2 },
  });
  slide.addText(s.headlineRole, {
    x: 9.45,
    y: 4.54,
    w: 3.5,
    h: 0.34,
    fontFace: FONT_SANS,
    fontSize: 9.4,
    color: C.BODY,
    align: 'center',
    margin: 0,
  });
  slide.addText(s.university, {
    x: 9.45,
    y: 4.86,
    w: 3.5,
    h: 0.3,
    fontFace: FONT_SANS,
    fontSize: 9.4,
    bold: true,
    color: C.WHITE,
    align: 'center',
    margin: 0,
  });
  if (s.focusAreas.length > 0) {
    slide.addShape(pptx.ShapeType.line, {
      x: 9.65,
      y: 5.34,
      w: 3.1,
      h: 0,
      line: { color: C.HAIRLINE, width: 0.75 },
    });
    slide.addText(s.focusAreas.join('  ·  ').toUpperCase(), {
      x: 9.45,
      y: 5.46,
      w: 3.5,
      h: 0.36,
      fontFace: FONT_SANS,
      fontSize: 7.8,
      bold: true,
      color: C.ICE,
      charSpacing: 0.8,
      align: 'center',
      margin: 0,
    });
  }
  slide.addText(s.location, {
    x: 9.45,
    y: 6.42,
    w: 3.5,
    h: 0.28,
    fontFace: FONT_SANS,
    fontSize: 9,
    color: C.ICE,
    align: 'center',
    margin: 0,
  });
}

/**
 * Shared slide deck renderer used by BOTH the live browser PPTX export
 * and the Node static build script so both are 100% visually identical.
 */
export async function renderDynamicDeckToPptx(
  pptx: PptxGenJS,
  deck: DynamicPortfolioDeck,
  resolveImage: PptxImageResolver
): Promise<void> {
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = `${deck.ownerName}, ${deck.ownerDegree}`;
  pptx.company = deck.university;
  pptx.title =
    deck.lang === 'en'
      ? `Professional Portfolio - ${deck.ownerName}, ${deck.ownerDegree}`
      : `Portofolio Profesional - ${deck.ownerName}, ${deck.ownerDegree}`;
  pptx.subject = 'Environmental Engineering, HSE/OHS, Water Treatment & GIS';

  const totalSlides = deck.slides.length;

  for (let idx = 0; idx < totalSlides; idx++) {
    const slideData = deck.slides[idx];
    const slideNum = idx + 1;

    switch (slideData.kind) {
      case 'cover':
        await renderCoverSlide(pptx, slideData, resolveImage);
        break;
      case 'overview':
        renderOverviewSlide(pptx, deck, slideData, slideNum, totalSlides);
        break;
      case 'experience-feature':
        await renderExperienceFeatureSlide(
          pptx,
          deck,
          slideData,
          slideNum,
          totalSlides,
          resolveImage
        );
        break;
      case 'experience-split':
        await renderExperienceSplitSlide(
          pptx,
          deck,
          slideData,
          slideNum,
          totalSlides,
          resolveImage
        );
        break;
      case 'project-showcase':
        await renderProjectShowcaseSlide(
          pptx,
          deck,
          slideData,
          slideNum,
          totalSlides,
          resolveImage
        );
        break;
      case 'project-feature':
        await renderProjectFeatureSlide(
          pptx,
          deck,
          slideData,
          slideNum,
          totalSlides,
          resolveImage
        );
        break;
      case 'project-pair':
        await renderProjectPairSlide(
          pptx,
          deck,
          slideData,
          slideNum,
          totalSlides,
          resolveImage
        );
        break;
      case 'leadership-org':
        await renderLeadershipOrgSlide(
          pptx,
          deck,
          slideData,
          slideNum,
          totalSlides,
          resolveImage
        );
        break;
      case 'credentials-skills':
        await renderCredentialsSkillsSlide(
          pptx,
          deck,
          slideData,
          slideNum,
          totalSlides,
          resolveImage
        );
        break;
      case 'closing':
        await renderClosingSlide(pptx, slideData, deck.lang, resolveImage);
        break;
    }
  }
}

/**
 * Generates a real, live-synced PowerPoint (.pptx) Blob directly in the browser
 * reflecting every current edit, experience, project, certification, and skill.
 */
export async function generatePortfolioPptxBlob(
  deck: DynamicPortfolioDeck
): Promise<Blob> {
  const pptx = new PptxGenJS();
  await renderDynamicDeckToPptx(pptx, deck, browserImageResolver);
  const output = await pptx.write({ outputType: 'blob' });
  return output as Blob;
}
