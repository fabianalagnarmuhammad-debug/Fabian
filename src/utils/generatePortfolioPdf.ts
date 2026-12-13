import { jsPDF } from 'jspdf';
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

type RGB = [number, number, number];

// Dominant Executive Deep Blue Monograph Palette (identical to PPTX & Slide Viewer)
const RGB_C = {
  CANVAS: [10, 29, 59] as RGB,
  DEEP: [6, 19, 40] as RGB,
  PANEL: [16, 43, 87] as RGB,
  PANEL_ALT: [19, 52, 104] as RGB,
  BACKDROP_WORD: [25, 63, 123] as RGB,
  HAIRLINE: [30, 67, 122] as RGB,
  ACCENT_BRIGHT: [59, 130, 246] as RGB,
  AZURE: [96, 165, 250] as RGB,
  ICE: [147, 197, 253] as RGB,
  WHITE: [248, 250, 252] as RGB,
  PURE_WHITE: [255, 255, 255] as RGB,
  BODY: [226, 232, 240] as RGB,
  MUTED: [148, 163, 184] as RGB,
  EMERALD: [52, 211, 153] as RGB,
};

function cleanPdfText(input: string): string {
  return input
    .replace(/\u2026/g, '...')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, ' ')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, '-')
    .replace(/\u00B7/g, '·')
    .trim();
}

interface PreparedPdfImage {
  dataUrl: string;
  format: 'PNG' | 'JPEG';
  wIn: number;
  hIn: number;
}

/**
 * Loads an image in the browser, crops ('cover') or fits ('contain') cleanly onto
 * an offscreen canvas with crisp retina resolution, preserving PNG transparency when needed.
 */
async function preparePdfImage(
  src: string | undefined,
  boxWIn: number,
  boxHIn: number,
  opts?: { fit?: 'cover' | 'contain'; preservePng?: boolean; dpi?: number; focusY?: number }
): Promise<PreparedPdfImage | null> {
  if (!src) return null;
  const fit = opts?.fit ?? 'cover';
  const dpi = opts?.dpi ?? 150;
  const preservePng = opts?.preservePng ?? false;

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

    if (fit === 'cover') {
      const targetW = Math.max(2, Math.round(boxWIn * dpi));
      const targetH = Math.max(2, Math.round(boxHIn * dpi));
      const boxRatio = targetW / targetH;
      const imgRatio = natW / natH;

      let sx = 0;
      let sy = 0;
      let sw = natW;
      let sh = natH;
      if (imgRatio > boxRatio) {
        sw = natH * boxRatio;
        sx = (natW - sw) / 2;
      } else {
        sh = natW / boxRatio;
        const focusY = opts?.focusY ?? 0.5;
        sy = Math.max(0, Math.min(natH - sh, (natH - sh) * focusY));
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

      return {
        dataUrl: canvas.toDataURL('image/jpeg', 0.88),
        format: 'JPEG',
        wIn: boxWIn,
        hIn: boxHIn,
      };
    }

    // Contain mode: compute exact aspect-fitted box in inches
    const imgRatio = natW / natH;
    const boxRatio = boxWIn / boxHIn;
    let drawWIn = boxWIn;
    let drawHIn = boxHIn;
    if (imgRatio > boxRatio) {
      drawHIn = boxWIn / imgRatio;
    } else {
      drawWIn = boxHIn * imgRatio;
    }

    const maxPx = Math.max(2, Math.round(Math.max(drawWIn, drawHIn) * dpi));
    const scale = Math.min(1, maxPx / Math.max(natW, natH));
    const targetW = Math.max(2, Math.round(natW * scale));
    const targetH = Math.max(2, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (!preservePng) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    return {
      dataUrl: preservePng
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', 0.9),
      format: preservePng ? 'PNG' : 'JPEG',
      wIn: drawWIn,
      hIn: drawHIn,
    };
  } catch {
    return null;
  }
}

async function drawContainedImage(
  doc: jsPDF,
  src: string | undefined,
  box: {
    x: number;
    y: number;
    w: number;
    h: number;
    preservePng?: boolean;
    alignBottom?: boolean;
    dpi?: number;
  }
) {
  const prep = await preparePdfImage(src, box.w, box.h, {
    fit: 'contain',
    preservePng: box.preservePng ?? true,
    dpi: box.dpi ?? 160,
  });
  if (!prep) return;
  const dx = box.x + (box.w - prep.wIn) / 2;
  const dy = box.alignBottom
    ? box.y + (box.h - prep.hIn)
    : box.y + (box.h - prep.hIn) / 2;
  doc.addImage(prep.dataUrl, prep.format, dx, dy, prep.wIn, prep.hIn);
}

function drawFillRect(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: RGB,
  stroke?: { color: RGB; widthPt?: number }
) {
  doc.setFillColor(...fill);
  if (stroke) {
    doc.setDrawColor(...stroke.color);
    doc.setLineWidth((stroke.widthPt ?? 0.75) / 72);
    doc.rect(x, y, w, h, 'FD');
  } else {
    doc.rect(x, y, w, h, 'F');
  }
}

function drawStrokeRect(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  color: RGB,
  widthPt = 0.8
) {
  doc.setDrawColor(...color);
  doc.setLineWidth(widthPt / 72);
  doc.rect(x, y, w, h, 'S');
}

function drawLine(
  doc: jsPDF,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: RGB,
  widthPt = 0.8
) {
  doc.setDrawColor(...color);
  doc.setLineWidth(widthPt / 72);
  doc.line(x1, y1, x2, y2);
}

function drawWrappedText(
  doc: jsPDF,
  text: string,
  opts: {
    x: number;
    y: number;
    w: number;
    font?: 'times' | 'helvetica';
    style?: 'normal' | 'bold' | 'italic';
    sizePt: number;
    color: RGB;
    lineHeightFactor?: number;
    maxLines?: number;
    align?: 'left' | 'center' | 'right';
  }
): number {
  const font = opts.font ?? 'helvetica';
  const style = opts.style ?? 'normal';
  const lh = (opts.sizePt / 72) * (opts.lineHeightFactor ?? 1.28);

  doc.setFont(font, style);
  doc.setFontSize(opts.sizePt);
  doc.setTextColor(...opts.color);

  const lines: string[] = doc.splitTextToSize(cleanPdfText(text), opts.w);
  const clipped = opts.maxLines ? lines.slice(0, opts.maxLines) : lines;
  const baselineOffset = (opts.sizePt / 72) * 0.78;

  let curY = opts.y;
  for (const line of clipped) {
    const drawX =
      opts.align === 'right'
        ? opts.x + opts.w
        : opts.align === 'center'
        ? opts.x + opts.w / 2
        : opts.x;
    doc.text(line, drawX, curY + baselineOffset, { align: opts.align ?? 'left' });
    curY += lh;
  }
  return curY;
}

function drawBullets(
  doc: jsPDF,
  items: string[],
  opts: {
    x: number;
    y: number;
    w: number;
    maxY: number;
    sizePt?: number;
    dark?: boolean;
  }
) {
  const sizePt = opts.sizePt ?? 9.8;
  const lh = (sizePt / 72) * 1.26;
  const paraGap = 0.085;
  const indent = 0.2;
  const textColor = RGB_C.BODY;
  const dashColor = RGB_C.AZURE;

  let curY = opts.y;
  const baselineOffset = (sizePt / 72) * 0.78;

  for (const item of items) {
    if (curY + lh > opts.maxY) break;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(sizePt);
    doc.setTextColor(...dashColor);
    doc.text('-', opts.x + 0.02, curY + baselineOffset);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(sizePt);
    doc.setTextColor(...textColor);

    const lines: string[] = doc.splitTextToSize(cleanPdfText(item), opts.w - indent);
    for (const line of lines) {
      if (curY + lh > opts.maxY) break;
      doc.text(line, opts.x + indent, curY + baselineOffset);
      curY += lh;
    }
    curY += paraGap;
  }
}

async function drawEditorialPhotoPdf(
  doc: jsPDF,
  photo: DeckPhoto,
  box: {
    x: number;
    y: number;
    w: number;
    h: number;
    figNum?: string;
    captionH?: number;
  }
) {
  const captionH = box.captionH ?? 0.28;
  const imgH = Math.max(0.5, box.h - captionH);

  drawFillRect(
    doc,
    box.x,
    box.y,
    box.w,
    imgH,
    photo.fit === 'contain' ? RGB_C.PURE_WHITE : RGB_C.PANEL_ALT,
    { color: RGB_C.HAIRLINE, widthPt: 0.75 }
  );

  const pad = photo.fit === 'contain' ? 0.07 : 0.015;
  const innerW = box.w - pad * 2;
  const innerH = imgH - pad * 2;

  if (photo.fit === 'contain') {
    await drawContainedImage(doc, photo.src, {
      x: box.x + pad,
      y: box.y + pad,
      w: innerW,
      h: innerH,
      preservePng: photo.src.toLowerCase().includes('.png'),
    });
  } else {
    const prep = await preparePdfImage(photo.src, innerW, innerH, {
      fit: 'cover',
      dpi: 150,
      focusY: photo.focusY,
    });
    if (prep) {
      doc.addImage(prep.dataUrl, prep.format, box.x + pad, box.y + pad, innerW, innerH);
    }
  }

  // Editorial figure caption
  const capY = box.y + imgH + 0.14;
  let offsetX = box.x;
  if (box.figNum) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...RGB_C.AZURE);
    doc.text(box.figNum, offsetX, capY);
    offsetX += doc.getTextWidth(box.figNum) + 0.09;
  }

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.2);
  doc.setTextColor(...RGB_C.MUTED);
  const availW = Math.max(0.5, box.x + box.w - offsetX);
  const capLines: string[] = doc.splitTextToSize(cleanPdfText(photo.caption), availW);
  if (capLines[0]) {
    doc.text(capLines[0], offsetX, capY);
  }
}

function drawMonographChromePdf(
  doc: jsPDF,
  deck: DynamicPortfolioDeck,
  eyebrow: string,
  title: string,
  slideNum: number,
  totalSlides: number
) {
  drawFillRect(doc, 0, 0, 13.333, 7.5, RGB_C.CANVAS);

  drawWrappedText(doc, eyebrow.toUpperCase(), {
    x: 0.65,
    y: 0.3,
    w: 8.5,
    sizePt: 8.6,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });

  drawWrappedText(doc, `${deck.ownerName}, ${deck.ownerDegree}`, {
    x: 9.2,
    y: 0.3,
    w: 3.48,
    sizePt: 8.4,
    color: RGB_C.ICE,
    align: 'right',
    maxLines: 1,
  });

  drawWrappedText(doc, title, {
    x: 0.65,
    y: 0.54,
    w: 11.9,
    font: 'times',
    style: 'bold',
    sizePt: 20.5,
    color: RGB_C.WHITE,
    maxLines: 1,
  });

  drawLine(doc, 0.65, 1.08, 12.68, 1.08, RGB_C.HAIRLINE, 0.85);
  drawLine(doc, 0.65, 1.08, 1.8, 1.08, RGB_C.ACCENT_BRIGHT, 2.0);

  // Minimalist Footer
  drawLine(doc, 0.65, 7.04, 12.68, 7.04, RGB_C.HAIRLINE, 0.7);

  const footerText =
    deck.lang === 'en'
      ? `Portfolio · Environmental Engineering & Management · ${deck.university}`
      : `Portofolio · Teknik & Manajemen Lingkungan · ${deck.university}`;
  drawWrappedText(doc, footerText, {
    x: 0.65,
    y: 7.12,
    w: 9.6,
    sizePt: 8.1,
    color: RGB_C.MUTED,
    maxLines: 1,
  });

  drawWrappedText(
    doc,
    `${String(slideNum).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    {
      x: 11.3,
      y: 7.12,
      w: 1.38,
      sizePt: 8.4,
      style: 'bold',
      color: RGB_C.ICE,
      align: 'right',
      maxLines: 1,
    }
  );
}

// =========================================================================
// INDIVIDUAL PAGE RENDERERS (1:1 PARITY WITH PPTX & SLIDE VIEWER)
// =========================================================================

async function renderCoverPdf(doc: jsPDF, s: CoverSlide) {
  // Base Deep Executive Sapphire
  drawFillRect(doc, 0, 0, 13.333, 7.5, RGB_C.CANVAS);

  // Layer 1: Right Rich Royal Navy Panel
  drawFillRect(doc, 5.75, 0, 7.583, 7.5, RGB_C.PANEL);
  drawStrokeRect(doc, 6.02, 0.34, 7.0, 5.62, RGB_C.HAIRLINE, 0.9);
  drawFillRect(doc, 5.74, 0, 0.035, 7.5, RGB_C.ACCENT_BRIGHT);

  // Institutional Stamp top-right
  drawWrappedText(doc, s.institutionStamp, {
    x: 7.4,
    y: 0.48,
    w: 5.38,
    sizePt: 8,
    style: 'bold',
    color: RGB_C.ICE,
    align: 'right',
    maxLines: 1,
  });

  // Subtle Monumental Backdrop Word BEHIND portrait
  drawWrappedText(doc, 'PORTFOLIO', {
    x: 6.05,
    y: 0.84,
    w: 6.95,
    font: 'times',
    style: 'bold',
    sizePt: 64,
    color: RGB_C.BACKDROP_WORD,
    align: 'center',
    maxLines: 1,
  });

  // Layer 2: FULL UNCLIPPED GRADUATION PORTRAIT RESTING FLUSH ON BOTTOM RIBBON
  await drawContainedImage(doc, s.portraitSrc, {
    x: 5.15,
    y: 1.49,
    w: 7.86,
    h: 4.47,
    preservePng: true,
    alignBottom: true,
    dpi: 170,
  });

  // Layer 3: Unobstructed Left Editorial Stack
  drawWrappedText(doc, s.editionLabel.toUpperCase(), {
    x: 0.62,
    y: 0.36,
    w: 3.05,
    sizePt: 8.4,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawWrappedText(doc, s.periodLabel, {
    x: 3.55,
    y: 0.36,
    w: 1.85,
    sizePt: 8.4,
    color: RGB_C.ICE,
    align: 'right',
    maxLines: 1,
  });
  drawLine(doc, 0.62, 0.66, 5.4, 0.66, RGB_C.HAIRLINE, 0.8);

  drawWrappedText(doc, s.disciplineKicker, {
    x: 0.62,
    y: 0.96,
    w: 4.2,
    sizePt: 8.6,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });

  const parts = s.name.trim().split(/\s+/);
  const line1 = parts[0] ?? s.name;
  const line2 = parts.slice(1).join(' ');

  let nameY = 1.24;
  nameY = drawWrappedText(doc, line1, {
    x: 0.62,
    y: nameY,
    w: 4.18,
    font: 'times',
    style: 'bold',
    sizePt: 32,
    color: RGB_C.WHITE,
    lineHeightFactor: 1.05,
    maxLines: 1,
  });
  if (line2) {
    nameY = drawWrappedText(doc, `${line2},`, {
      x: 0.62,
      y: nameY,
      w: 4.18,
      font: 'times',
      style: 'bold',
      sizePt: 32,
      color: RGB_C.WHITE,
      lineHeightFactor: 1.05,
      maxLines: 1,
    });
  }
  drawWrappedText(doc, s.degree, {
    x: 0.62,
    y: nameY,
    w: 4.18,
    font: 'times',
    style: 'italic',
    sizePt: 30,
    color: RGB_C.AZURE,
    lineHeightFactor: 1.08,
    maxLines: 1,
  });

  drawLine(doc, 0.62, 3.2, 1.44, 3.2, RGB_C.ACCENT_BRIGHT, 2.2);

  drawWrappedText(doc, s.subtitle, {
    x: 0.62,
    y: 3.38,
    w: 4.12,
    sizePt: 10.4,
    style: 'bold',
    color: RGB_C.WHITE,
    lineHeightFactor: 1.24,
    maxLines: 3,
  });

  drawWrappedText(doc, s.tagline, {
    x: 0.62,
    y: 4.0,
    w: 4.02,
    sizePt: 9.5,
    color: RGB_C.BODY,
    lineHeightFactor: 1.34,
    maxLines: 5,
  });

  // Layer 4: OVERLAPPING BOTTOM EXECUTIVE CREDENTIAL & CONTACT RIBBON
  drawFillRect(doc, 0.62, 5.96, 12.09, 1.22, RGB_C.DEEP, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.8,
  });
  drawFillRect(doc, 0.62, 5.96, 12.09, 0.038, RGB_C.ACCENT_BRIGHT);

  const colW = 11.6 / Math.max(1, s.metrics.length);
  s.metrics.forEach((m, idx) => {
    const mx = 0.88 + idx * colW;
    if (idx > 0) {
      drawLine(doc, mx - 0.14, 6.14, mx - 0.14, 6.66, RGB_C.HAIRLINE, 0.8);
    }
    drawWrappedText(doc, m.value, {
      x: mx,
      y: 6.11,
      w: colW - 0.25,
      font: 'times',
      style: 'bold',
      sizePt: 13.5,
      color: RGB_C.WHITE,
      maxLines: 1,
    });
    drawWrappedText(doc, m.label, {
      x: mx,
      y: 6.43,
      w: colW - 0.25,
      sizePt: 8.4,
      color: RGB_C.ICE,
      maxLines: 1,
    });
  });

  drawLine(doc, 0.88, 6.76, 12.45, 6.76, RGB_C.HAIRLINE, 0.65);
  drawWrappedText(doc, s.contactLine, {
    x: 0.88,
    y: 6.86,
    w: 11.57,
    sizePt: 8.4,
    color: RGB_C.MUTED,
    maxLines: 1,
  });
}

function renderOverviewPdf(
  doc: jsPDF,
  deck: DynamicPortfolioDeck,
  s: OverviewSlide,
  slideNum: number,
  total: number
) {
  drawMonographChromePdf(doc, deck, s.eyebrow, s.title, slideNum, total);

  drawWrappedText(doc, s.bio, {
    x: 0.65,
    y: 1.24,
    w: 12.03,
    sizePt: 10.4,
    color: RGB_C.BODY,
    lineHeightFactor: 1.3,
    maxLines: 3,
  });
  drawLine(doc, 0.65, 2.04, 12.68, 2.04, RGB_C.HAIRLINE, 0.75);

  const count = Math.max(1, s.pillars.length);
  const colW = 12.03 / count;
  s.pillars.forEach((p, idx) => {
    const px = 0.65 + idx * colW;
    if (idx > 0) {
      drawLine(doc, px - 0.14, 2.2, px - 0.14, 4.9, RGB_C.HAIRLINE, 0.75);
    }
    const innerX = px + (idx > 0 ? 0.06 : 0);
    const innerW = colW - 0.3;

    drawWrappedText(doc, `0${idx + 1}  ${p.tag}`, {
      x: innerX,
      y: 2.22,
      w: innerW,
      sizePt: 8.5,
      style: 'bold',
      color: RGB_C.AZURE,
      maxLines: 1,
    });
    drawWrappedText(doc, p.title, {
      x: innerX,
      y: 2.52,
      w: innerW,
      font: 'times',
      style: 'bold',
      sizePt: 12.6,
      color: RGB_C.WHITE,
      maxLines: 2,
    });
    drawWrappedText(doc, p.orgs, {
      x: innerX,
      y: 3.04,
      w: innerW,
      sizePt: 8.9,
      style: 'bold',
      color: RGB_C.ICE,
      maxLines: 2,
    });
    drawWrappedText(doc, p.proof, {
      x: innerX,
      y: 3.48,
      w: innerW,
      sizePt: 9.2,
      color: RGB_C.BODY,
      lineHeightFactor: 1.28,
      maxLines: 6,
    });
  });

  // Timeline Band
  drawFillRect(doc, 0.65, 5.12, 12.03, 1.74, RGB_C.DEEP, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.85,
  });
  drawWrappedText(doc, s.timelineTitle, {
    x: 0.92,
    y: 5.26,
    w: 11.4,
    sizePt: 8.4,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawLine(doc, 0.92, 5.64, 12.37, 5.64, RGB_C.HAIRLINE, 0.9);

  const tCount = Math.max(1, s.timeline.length);
  const tW = 11.45 / tCount;
  s.timeline.forEach((t, idx) => {
    const tx = 0.92 + idx * tW;
    doc.setFillColor(...RGB_C.AZURE);
    doc.setDrawColor(...RGB_C.DEEP);
    doc.setLineWidth(1.2 / 72);
    doc.circle(tx + 0.06, 5.64, 0.06, 'FD');

    drawWrappedText(doc, t.year, {
      x: tx,
      y: 5.78,
      w: tW - 0.25,
      font: 'times',
      style: 'bold',
      sizePt: 13.5,
      color: RGB_C.WHITE,
      maxLines: 1,
    });
    drawWrappedText(doc, t.title, {
      x: tx,
      y: 6.08,
      w: tW - 0.25,
      sizePt: 9.2,
      style: 'bold',
      color: RGB_C.ICE,
      maxLines: 1,
    });
    drawWrappedText(doc, t.detail, {
      x: tx,
      y: 6.32,
      w: tW - 0.25,
      sizePt: 8.5,
      color: RGB_C.MUTED,
      maxLines: 2,
    });
  });
}

async function renderExperienceFeaturePdf(
  doc: jsPDF,
  deck: DynamicPortfolioDeck,
  s: ExperienceFeatureSlide,
  slideNum: number,
  total: number
) {
  drawMonographChromePdf(doc, deck, s.eyebrow, s.title, slideNum, total);

  const hasLogo = Boolean(s.logoSrc);
  if (hasLogo) {
    drawFillRect(doc, 0.65, 1.32, 0.58, 0.58, RGB_C.PURE_WHITE, {
      color: RGB_C.HAIRLINE,
      widthPt: 0.75,
    });
    await drawContainedImage(doc, s.logoSrc, {
      x: 0.71,
      y: 1.38,
      w: 0.46,
      h: 0.46,
      preservePng: true,
    });
  }

  const orgX = hasLogo ? 1.38 : 0.65;
  const orgW = hasLogo ? 5.05 : 5.78;
  drawWrappedText(doc, s.org, {
    x: orgX,
    y: 1.3,
    w: orgW,
    font: 'times',
    style: 'bold',
    sizePt: 13.5,
    color: RGB_C.WHITE,
    maxLines: 1,
  });

  const metaLine = s.badge ? `${s.meta}  ·  ${s.badge}` : s.meta;
  drawWrappedText(doc, metaLine, {
    x: orgX,
    y: 1.66,
    w: orgW,
    sizePt: 9.3,
    style: s.badge ? 'bold' : 'normal',
    color: s.badge ? RGB_C.EMERALD : RGB_C.ICE,
    maxLines: 1,
  });

  // Deliverable strip
  drawFillRect(doc, 0.65, 2.1, 5.75, 0.78, RGB_C.PANEL, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.8,
  });
  drawWrappedText(doc, s.deliverableLabel.toUpperCase(), {
    x: 0.85,
    y: 2.18,
    w: 5.35,
    sizePt: 8,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawWrappedText(doc, s.deliverable, {
    x: 0.85,
    y: 2.38,
    w: 5.35,
    sizePt: 9.7,
    style: 'bold',
    color: RGB_C.WHITE,
    maxLines: 2,
  });

  drawBullets(doc, s.bullets, {
    x: 0.65,
    y: 3.12,
    w: 5.75,
    maxY: 6.86,
    sizePt: 9.9,
  });

  if (s.photos.length >= 3) {
    await drawEditorialPhotoPdf(doc, s.photos[0], {
      x: 6.72,
      y: 1.32,
      w: 5.96,
      h: 3.05,
      figNum: 'Fig. 01',
    });
    await drawEditorialPhotoPdf(doc, s.photos[1], {
      x: 6.72,
      y: 4.54,
      w: 2.86,
      h: 2.3,
      figNum: 'Fig. 02',
    });
    await drawEditorialPhotoPdf(doc, s.photos[2], {
      x: 9.82,
      y: 4.54,
      w: 2.86,
      h: 2.3,
      figNum: 'Fig. 03',
    });
  } else if (s.photos.length === 2) {
    await drawEditorialPhotoPdf(doc, s.photos[0], {
      x: 6.72,
      y: 1.32,
      w: 5.96,
      h: 2.66,
      figNum: 'Fig. 01',
    });
    await drawEditorialPhotoPdf(doc, s.photos[1], {
      x: 6.72,
      y: 4.18,
      w: 5.96,
      h: 2.66,
      figNum: 'Fig. 02',
    });
  } else if (s.photos.length === 1) {
    await drawEditorialPhotoPdf(doc, s.photos[0], {
      x: 6.72,
      y: 1.32,
      w: 5.96,
      h: 5.48,
      figNum: 'Fig. 01',
    });
  } else {
    drawFillRect(doc, 6.72, 1.32, 5.96, 5.48, RGB_C.DEEP, {
      color: RGB_C.HAIRLINE,
      widthPt: 0.85,
    });
    drawWrappedText(
      doc,
      deck.lang === 'en' ? 'ROLE OVERVIEW' : 'RINGKASAN PERAN',
      {
        x: 7.05,
        y: 1.66,
        w: 5.3,
        sizePt: 8.6,
        style: 'bold',
        color: RGB_C.AZURE,
        maxLines: 1,
      }
    );
    drawWrappedText(doc, s.summary || s.deliverable, {
      x: 7.05,
      y: 2.04,
      w: 5.3,
      font: 'times',
      sizePt: 13.5,
      color: RGB_C.WHITE,
      lineHeightFactor: 1.36,
      maxLines: 7,
    });
    if (s.appliedSkills.length > 0) {
      drawLine(doc, 7.05, 4.46, 12.35, 4.46, RGB_C.HAIRLINE, 0.8);
      drawWrappedText(
        doc,
        deck.lang === 'en' ? 'APPLIED COMPETENCIES' : 'KOMPETENSI TERAPAN',
        {
          x: 7.05,
          y: 4.66,
          w: 5.3,
          sizePt: 8.6,
          style: 'bold',
          color: RGB_C.AZURE,
          maxLines: 1,
        }
      );
      drawWrappedText(doc, s.appliedSkills.join('  ·  '), {
        x: 7.05,
        y: 5.02,
        w: 5.3,
        sizePt: 10.4,
        color: RGB_C.ICE,
        lineHeightFactor: 1.4,
        maxLines: 4,
      });
    }
  }
}

async function renderExperienceSplitPdf(
  doc: jsPDF,
  deck: DynamicPortfolioDeck,
  s: ExperienceSplitSlide,
  slideNum: number,
  total: number
) {
  drawMonographChromePdf(doc, deck, s.eyebrow, s.title, slideNum, total);

  if (s.primary.logoSrc) {
    drawFillRect(doc, 0.65, 1.3, 0.54, 0.54, RGB_C.PURE_WHITE, {
      color: RGB_C.HAIRLINE,
      widthPt: 0.75,
    });
    await drawContainedImage(doc, s.primary.logoSrc, {
      x: 0.7,
      y: 1.35,
      w: 0.44,
      h: 0.44,
      preservePng: true,
    });
  }

  drawWrappedText(doc, s.primary.org, {
    x: 1.32,
    y: 1.28,
    w: 5.1,
    font: 'times',
    style: 'bold',
    sizePt: 13.2,
    color: RGB_C.WHITE,
    maxLines: 1,
  });
  drawWrappedText(doc, `${s.primary.role} · ${s.primary.meta}`, {
    x: 1.32,
    y: 1.58,
    w: 5.1,
    sizePt: 8.9,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawLine(doc, 0.65, 1.96, 6.4, 1.96, RGB_C.HAIRLINE, 0.75);

  drawBullets(doc, s.primary.bullets, {
    x: 0.65,
    y: 2.08,
    w: 5.75,
    maxY: 4.68,
    sizePt: 9.4,
  });

  // Secondary Midnight Blue Card
  drawFillRect(doc, 0.65, 4.82, 5.75, 2.02, RGB_C.DEEP, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.85,
  });
  if (s.secondary.logoSrc) {
    drawFillRect(doc, 0.85, 5.02, 0.48, 0.48, RGB_C.PURE_WHITE);
    await drawContainedImage(doc, s.secondary.logoSrc, {
      x: 0.89,
      y: 5.06,
      w: 0.4,
      h: 0.4,
      preservePng: true,
    });
  }
  drawWrappedText(doc, s.secondary.org, {
    x: 1.46,
    y: 5.0,
    w: 4.75,
    font: 'times',
    style: 'bold',
    sizePt: 12,
    color: RGB_C.WHITE,
    maxLines: 1,
  });
  drawWrappedText(doc, `${s.secondary.role} · ${s.secondary.meta}`, {
    x: 1.46,
    y: 5.28,
    w: 4.75,
    sizePt: 8.7,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawBullets(doc, s.secondary.bullets, {
    x: 0.85,
    y: 5.62,
    w: 5.35,
    maxY: 6.76,
    sizePt: 9.0,
    dark: true,
  });

  if (s.primary.photos.length >= 3) {
    await drawEditorialPhotoPdf(doc, s.primary.photos[0], {
      x: 6.72,
      y: 1.3,
      w: 5.96,
      h: 2.95,
      figNum: 'Fig. 01',
    });
    await drawEditorialPhotoPdf(doc, s.primary.photos[1], {
      x: 6.72,
      y: 4.44,
      w: 2.86,
      h: 2.4,
      figNum: 'Fig. 02',
    });
    await drawEditorialPhotoPdf(doc, s.primary.photos[2], {
      x: 9.82,
      y: 4.44,
      w: 2.86,
      h: 2.4,
      figNum: 'Fig. 03',
    });
  } else if (s.primary.photos.length > 0) {
    await drawEditorialPhotoPdf(doc, s.primary.photos[0], {
      x: 6.72,
      y: 1.3,
      w: 5.96,
      h: 5.54,
      figNum: 'Fig. 01',
    });
  }
}

async function renderProjectShowcasePdf(
  doc: jsPDF,
  deck: DynamicPortfolioDeck,
  s: ProjectShowcaseSlide,
  slideNum: number,
  total: number
) {
  drawMonographChromePdf(doc, deck, s.eyebrow, s.title, slideNum, total);

  drawFillRect(doc, 0.65, 1.26, 12.03, 0.56, RGB_C.DEEP, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.75,
  });
  drawWrappedText(doc, s.subtitle, {
    x: 0.88,
    y: 1.41,
    w: 7.4,
    font: 'times',
    style: 'bold',
    sizePt: 11.4,
    color: RGB_C.WHITE,
    maxLines: 1,
  });
  drawWrappedText(doc, s.meta, {
    x: 8.3,
    y: 1.43,
    w: 4.15,
    sizePt: 8.8,
    style: 'bold',
    color: RGB_C.AZURE,
    align: 'right',
    maxLines: 1,
  });

  const pW = 3.84;
  for (let i = 0; i < Math.min(3, s.photos.length); i++) {
    await drawEditorialPhotoPdf(doc, s.photos[i], {
      x: 0.65 + i * (pW + 0.255),
      y: 2.0,
      w: pW,
      h: 3.16,
      figNum: `Fig. 0${i + 1}`,
    });
  }

  drawLine(doc, 0.65, 5.3, 12.68, 5.3, RGB_C.HAIRLINE, 0.75);
  drawBullets(doc, s.bullets, {
    x: 0.65,
    y: 5.44,
    w: 7.85,
    maxY: 6.9,
    sizePt: 9.2,
  });

  drawFillRect(doc, 8.75, 5.44, 3.93, 1.38, RGB_C.PANEL, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.8,
  });
  drawWrappedText(doc, s.impactLabel.toUpperCase(), {
    x: 8.95,
    y: 5.56,
    w: 3.53,
    sizePt: 8,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawWrappedText(doc, s.impact, {
    x: 8.95,
    y: 5.82,
    w: 3.53,
    sizePt: 9.3,
    style: 'bold',
    color: RGB_C.WHITE,
    maxLines: 4,
  });
}

async function renderProjectFeaturePdf(
  doc: jsPDF,
  deck: DynamicPortfolioDeck,
  s: ProjectFeatureSlide,
  slideNum: number,
  total: number
) {
  drawMonographChromePdf(doc, deck, s.eyebrow, s.title, slideNum, total);

  drawWrappedText(doc, s.subtitle, {
    x: 0.65,
    y: 1.3,
    w: 4.95,
    font: 'times',
    style: 'bold',
    sizePt: 12.6,
    color: RGB_C.WHITE,
    maxLines: 2,
  });
  drawWrappedText(doc, s.meta, {
    x: 0.65,
    y: 1.78,
    w: 4.95,
    sizePt: 9.1,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawLine(doc, 0.65, 2.12, 5.6, 2.12, RGB_C.HAIRLINE, 0.75);

  drawBullets(doc, s.bullets, {
    x: 0.65,
    y: 2.28,
    w: 4.95,
    maxY: 5.32,
    sizePt: 9.8,
  });

  drawFillRect(doc, 0.65, 5.44, 4.95, 1.38, RGB_C.DEEP, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.85,
  });
  drawWrappedText(doc, s.impactLabel.toUpperCase(), {
    x: 0.88,
    y: 5.58,
    w: 4.5,
    sizePt: 8.1,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawWrappedText(doc, s.impact, {
    x: 0.88,
    y: 5.86,
    w: 4.5,
    sizePt: 9.6,
    color: RGB_C.WHITE,
    maxLines: 4,
  });

  if (s.photos.length >= 2) {
    await drawEditorialPhotoPdf(doc, s.photos[0], {
      x: 5.95,
      y: 1.3,
      w: 6.73,
      h: 2.66,
      figNum: 'Fig. 01',
    });
    await drawEditorialPhotoPdf(doc, s.photos[1], {
      x: 5.95,
      y: 4.16,
      w: 6.73,
      h: 2.66,
      figNum: 'Fig. 02',
    });
  } else if (s.photos.length === 1) {
    await drawEditorialPhotoPdf(doc, s.photos[0], {
      x: 5.95,
      y: 1.3,
      w: 6.73,
      h: 5.52,
      figNum: 'Fig. 01',
    });
  } else {
    drawFillRect(doc, 5.95, 1.3, 6.73, 5.52, RGB_C.PANEL, {
      color: RGB_C.HAIRLINE,
      widthPt: 0.85,
    });
    drawWrappedText(
      doc,
      deck.lang === 'en' ? 'PROJECT SUMMARY' : 'RINGKASAN PROYEK',
      {
        x: 6.3,
        y: 1.66,
        w: 6.0,
        sizePt: 8.6,
        style: 'bold',
        color: RGB_C.AZURE,
        maxLines: 1,
      }
    );
    drawWrappedText(doc, s.summary, {
      x: 6.3,
      y: 2.04,
      w: 6.0,
      font: 'times',
      sizePt: 13.5,
      color: RGB_C.WHITE,
      lineHeightFactor: 1.36,
      maxLines: 7,
    });
    if (s.appliedSkills.length > 0) {
      drawWrappedText(doc, s.appliedSkills.join('  ·  '), {
        x: 6.3,
        y: 4.8,
        w: 6.0,
        sizePt: 10.2,
        style: 'bold',
        color: RGB_C.ICE,
        maxLines: 3,
      });
    }
  }
}

async function renderProjectPairPdf(
  doc: jsPDF,
  deck: DynamicPortfolioDeck,
  s: ProjectPairSlide,
  slideNum: number,
  total: number
) {
  drawMonographChromePdf(doc, deck, s.eyebrow, s.title, slideNum, total);
  drawLine(doc, 6.66, 1.32, 6.66, 6.8, RGB_C.HAIRLINE, 0.85);

  for (let idx = 0; idx < s.items.length; idx++) {
    const item = s.items[idx];
    const baseX = idx === 0 ? 0.65 : 6.96;
    const colW = 5.72;

    drawWrappedText(doc, item.title, {
      x: baseX,
      y: 1.3,
      w: colW,
      font: 'times',
      style: 'bold',
      sizePt: 13.6,
      color: RGB_C.WHITE,
      maxLines: 1,
    });
    drawWrappedText(doc, `${item.context} · ${item.meta}`, {
      x: baseX,
      y: 1.66,
      w: colW,
      sizePt: 8.9,
      style: 'bold',
      color: RGB_C.AZURE,
      maxLines: 1,
    });
    drawWrappedText(doc, item.summary, {
      x: baseX,
      y: 1.98,
      w: colW,
      sizePt: 9.5,
      color: RGB_C.BODY,
      maxLines: 3,
    });
    drawBullets(doc, item.bullets, {
      x: baseX,
      y: 2.6,
      w: colW,
      maxY: 4.08,
      sizePt: 9.2,
    });

    const pW = (colW - 0.22) / 2;
    for (let pi = 0; pi < Math.min(2, item.photos.length); pi++) {
      await drawEditorialPhotoPdf(doc, item.photos[pi], {
        x: baseX + pi * (pW + 0.22),
        y: 4.18,
        w: pW,
        h: 2.62,
        figNum: `Fig. 0${idx * 2 + pi + 1}`,
      });
    }
  }
}

async function renderLeadershipOrgPdf(
  doc: jsPDF,
  deck: DynamicPortfolioDeck,
  s: LeadershipOrgSlide,
  slideNum: number,
  total: number
) {
  drawMonographChromePdf(doc, deck, s.eyebrow, s.title, slideNum, total);

  drawWrappedText(doc, s.orgSubtitle, {
    x: 0.65,
    y: 1.24,
    w: 12.03,
    sizePt: 9.5,
    color: RGB_C.ICE,
    maxLines: 1,
  });

  const twoCols = s.programs.length >= 2;
  if (twoCols) {
    drawLine(doc, 6.66, 1.62, 6.66, 6.82, RGB_C.HAIRLINE, 0.85);
  }

  for (let idx = 0; idx < s.programs.length; idx++) {
    const prog = s.programs[idx];
    const baseX = twoCols ? (idx === 0 ? 0.65 : 6.96) : 0.65;
    const colW = twoCols ? 5.72 : 12.03;

    drawWrappedText(doc, prog.name, {
      x: baseX,
      y: 1.6,
      w: colW,
      font: 'times',
      style: 'bold',
      sizePt: 13.4,
      color: RGB_C.WHITE,
      maxLines: 1,
    });
    drawWrappedText(doc, `${prog.roleOrTag} · ${prog.year}`, {
      x: baseX,
      y: 1.96,
      w: colW,
      sizePt: 8.9,
      style: 'bold',
      color: RGB_C.AZURE,
      maxLines: 1,
    });
    drawWrappedText(doc, prog.summary, {
      x: baseX,
      y: 2.26,
      w: colW,
      sizePt: 9.4,
      color: RGB_C.BODY,
      maxLines: 3,
    });
    drawBullets(doc, prog.bullets, {
      x: baseX,
      y: 2.94,
      w: colW,
      maxY: 4.14,
      sizePt: 9.1,
    });

    const pW = (colW - 0.22) / 2;
    for (let pi = 0; pi < Math.min(2, prog.photos.length); pi++) {
      await drawEditorialPhotoPdf(doc, prog.photos[pi], {
        x: baseX + pi * (pW + 0.22),
        y: 4.24,
        w: pW,
        h: 2.58,
        figNum: `Fig. 0${idx * 2 + pi + 1}`,
      });
    }
  }
}

async function renderCredentialsSkillsPdf(
  doc: jsPDF,
  deck: DynamicPortfolioDeck,
  s: CredentialsSkillsSlide,
  slideNum: number,
  total: number
) {
  drawMonographChromePdf(doc, deck, s.eyebrow, s.title, slideNum, total);

  // Education Card (Rich Royal Navy)
  drawFillRect(doc, 0.65, 1.3, 5.85, 2.52, RGB_C.PANEL, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.85,
  });
  drawWrappedText(doc, s.education.heading, {
    x: 0.88,
    y: 1.44,
    w: 4.3,
    sizePt: 8.2,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawWrappedText(doc, s.education.university, {
    x: 0.88,
    y: 1.66,
    w: 4.5,
    font: 'times',
    style: 'bold',
    sizePt: 13.8,
    color: RGB_C.WHITE,
    maxLines: 1,
  });
  drawWrappedText(doc, s.education.degree, {
    x: 0.88,
    y: 2.02,
    w: 4.5,
    sizePt: 9.5,
    color: RGB_C.BODY,
    maxLines: 2,
  });
  drawWrappedText(doc, `${s.education.period} · ${s.education.gpa}`, {
    x: 0.88,
    y: 2.42,
    w: 4.5,
    sizePt: 9.7,
    style: 'bold',
    color: RGB_C.ICE,
    maxLines: 1,
  });
  drawFillRect(doc, 5.52, 1.44, 0.78, 0.78, RGB_C.PURE_WHITE, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.6,
  });
  await drawContainedImage(doc, s.education.logoSrc, {
    x: 5.58,
    y: 1.5,
    w: 0.66,
    h: 0.66,
    preservePng: true,
  });

  drawFillRect(doc, 0.88, 2.82, 5.4, 0.84, RGB_C.PANEL_ALT, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.65,
  });
  drawWrappedText(
    doc,
    `${s.education.capstoneLabel} ${s.education.capstoneText}`,
    {
      x: 1.02,
      y: 2.9,
      w: 5.12,
      sizePt: 8.7,
      color: RGB_C.BODY,
      maxLines: 4,
    }
  );

  // Certification Card (Midnight Navy)
  const cert = s.certifications[0];
  drawFillRect(doc, 6.82, 1.3, 5.86, 2.52, RGB_C.DEEP, {
    color: RGB_C.HAIRLINE,
    widthPt: 0.85,
  });
  if (cert) {
    drawWrappedText(doc, `${cert.heading} · ${cert.date}`, {
      x: 7.08,
      y: 1.44,
      w: 5.34,
      sizePt: 8.2,
      style: 'bold',
      color: RGB_C.AZURE,
      maxLines: 1,
    });
    drawWrappedText(doc, cert.title, {
      x: 7.08,
      y: 1.68,
      w: 5.34,
      font: 'times',
      style: 'bold',
      sizePt: 13.4,
      color: RGB_C.WHITE,
      maxLines: 2,
    });
    drawWrappedText(doc, cert.issuer, {
      x: 7.08,
      y: 2.14,
      w: 5.34,
      sizePt: 9.1,
      color: RGB_C.ICE,
      maxLines: 1,
    });
    drawBullets(doc, cert.areas, {
      x: 7.08,
      y: 2.46,
      w: 5.34,
      maxY: 3.74,
      sizePt: 8.8,
      dark: true,
    });
  }

  // Skills Matrix
  drawLine(doc, 0.65, 4.1, 12.68, 4.1, RGB_C.HAIRLINE, 0.8);
  drawWrappedText(doc, s.skillsHeading, {
    x: 0.65,
    y: 4.22,
    w: 6.4,
    sizePt: 8.6,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawWrappedText(doc, s.languagesLine, {
    x: 7.1,
    y: 4.22,
    w: 5.58,
    sizePt: 8.9,
    style: 'bold',
    color: RGB_C.ICE,
    align: 'right',
    maxLines: 1,
  });

  const gW = 12.03 / 3;
  s.skillGroups.forEach((g, idx) => {
    const gx = 0.65 + idx * gW;
    if (idx > 0) {
      drawLine(doc, gx - 0.14, 4.6, gx - 0.14, 6.78, RGB_C.HAIRLINE, 0.75);
    }
    const innerX = gx + (idx > 0 ? 0.06 : 0);
    const innerW = gW - 0.3;

    drawWrappedText(doc, g.title, {
      x: innerX,
      y: 4.58,
      w: innerW,
      font: 'times',
      style: 'bold',
      sizePt: 11.5,
      color: RGB_C.WHITE,
      maxLines: 1,
    });

    let sy = 4.92;
    for (const item of g.items) {
      if (sy > 6.74) break;
      sy = drawWrappedText(doc, `·  ${item}`, {
        x: innerX,
        y: sy,
        w: innerW,
        sizePt: 9.1,
        color: RGB_C.BODY,
        lineHeightFactor: 1.35,
        maxLines: 1,
      });
    }
  });
}

async function renderClosingPdf(doc: jsPDF, s: ClosingSlide, lang: Language) {
  drawFillRect(doc, 0, 0, 13.333, 7.5, RGB_C.DEEP);
  drawFillRect(doc, 9.05, 0, 4.283, 7.5, RGB_C.PANEL);
  drawFillRect(doc, 9.04, 0, 0.035, 7.5, RGB_C.ACCENT_BRIGHT);

  drawWrappedText(doc, s.eyebrow, {
    x: 0.85,
    y: 0.9,
    w: 7.5,
    sizePt: 9,
    style: 'bold',
    color: RGB_C.AZURE,
    maxLines: 1,
  });
  drawWrappedText(doc, `${s.title}.`, {
    x: 0.85,
    y: 1.24,
    w: 7.5,
    font: 'times',
    style: 'bold',
    sizePt: 44,
    color: RGB_C.WHITE,
    maxLines: 1,
  });
  drawLine(doc, 0.85, 2.34, 1.75, 2.34, RGB_C.AZURE, 1.8);

  drawWrappedText(doc, s.availability, {
    x: 0.85,
    y: 2.58,
    w: 7.2,
    sizePt: 11.2,
    color: RGB_C.BODY,
    lineHeightFactor: 1.4,
    maxLines: 3,
  });

  drawLine(doc, 0.85, 4.12, 8.35, 4.12, RGB_C.HAIRLINE, 0.8);

  s.contacts.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = 0.85 + col * 3.92;
    const cy = 4.38 + row * 1.12;

    drawWrappedText(doc, c.label.toUpperCase(), {
      x: cx,
      y: cy,
      w: 3.6,
      sizePt: 8.2,
      style: 'bold',
      color: RGB_C.AZURE,
      maxLines: 1,
    });
    drawWrappedText(doc, c.value, {
      x: cx,
      y: cy + 0.26,
      w: 3.6,
      sizePt: 12.2,
      style: 'bold',
      color: RGB_C.WHITE,
      maxLines: 1,
    });
    drawLine(doc, cx, cy + 0.72, cx + 3.45, cy + 0.72, RGB_C.HAIRLINE, 0.65);
  });

  // Right Royal Navy Colophon
  drawWrappedText(doc, lang === 'en' ? 'PORTFOLIO · 2026' : 'PORTOFOLIO · 2026', {
    x: 9.45,
    y: 0.9,
    w: 3.5,
    sizePt: 8.2,
    style: 'bold',
    color: RGB_C.AZURE,
    align: 'center',
    maxLines: 1,
  });

  // Circular IPB University Crest Medallion (replaces monogram box)
  const cx = 11.19;
  const cy = 2.79;
  doc.setFillColor(...RGB_C.PANEL_ALT);
  doc.setDrawColor(...RGB_C.HAIRLINE);
  doc.setLineWidth(0.85 / 72);
  doc.circle(cx, cy, 0.69, 'FD');

  doc.setFillColor(...RGB_C.CANVAS);
  doc.setDrawColor(...RGB_C.AZURE);
  doc.setLineWidth(1.2 / 72);
  doc.circle(cx, cy, 0.61, 'FD');

  await drawContainedImage(doc, s.crestLogoSrc, {
    x: cx - 0.47,
    y: cy - 0.47,
    w: 0.94,
    h: 0.94,
    preservePng: true,
    dpi: 180,
  });

  drawWrappedText(doc, s.subtitle, {
    x: 9.45,
    y: 3.74,
    w: 3.5,
    font: 'times',
    style: 'bold',
    sizePt: 13.5,
    color: RGB_C.WHITE,
    align: 'center',
    maxLines: 2,
  });
  drawLine(doc, 10.76, 4.38, 11.62, 4.38, RGB_C.AZURE, 1.2);

  drawWrappedText(doc, s.headlineRole, {
    x: 9.45,
    y: 4.54,
    w: 3.5,
    sizePt: 9.4,
    color: RGB_C.BODY,
    align: 'center',
    maxLines: 2,
  });
  drawWrappedText(doc, s.university, {
    x: 9.45,
    y: 4.88,
    w: 3.5,
    sizePt: 9.4,
    style: 'bold',
    color: RGB_C.WHITE,
    align: 'center',
    maxLines: 1,
  });
  if (s.focusAreas.length > 0) {
    drawLine(doc, 9.65, 5.34, 12.75, 5.34, RGB_C.HAIRLINE, 0.75);
    drawWrappedText(doc, s.focusAreas.join('  ·  ').toUpperCase(), {
      x: 9.45,
      y: 5.48,
      w: 3.5,
      sizePt: 7.8,
      style: 'bold',
      color: RGB_C.ICE,
      align: 'center',
      maxLines: 2,
    });
  }
  drawWrappedText(doc, s.location, {
    x: 9.45,
    y: 6.42,
    w: 3.5,
    sizePt: 9,
    color: RGB_C.ICE,
    align: 'center',
    maxLines: 1,
  });
}

/**
 * Generates a live-synced 16:9 widescreen PDF Blob of the full Portfolio presentation
 * directly in the browser, matching the Royal Blue overlapping design 1:1.
 */
export async function generatePortfolioPdfBlob(
  deck: DynamicPortfolioDeck
): Promise<Blob> {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'in',
    format: [13.333, 7.5],
    compress: true,
  });

  doc.setProperties({
    title:
      deck.lang === 'en'
        ? `Portfolio - ${deck.ownerName}, ${deck.ownerDegree}`
        : `Portofolio - ${deck.ownerName}, ${deck.ownerDegree}`,
    subject: 'Environmental Engineering & Management Portfolio',
    author: `${deck.ownerName}, ${deck.ownerDegree}`,
    creator: 'Live Portfolio Deck PDF Exporter',
  });

  const total = deck.slides.length;
  for (let i = 0; i < total; i++) {
    if (i > 0) {
      doc.addPage([13.333, 7.5], 'landscape');
    }
    const slideData = deck.slides[i];
    const slideNum = i + 1;

    switch (slideData.kind) {
      case 'cover':
        await renderCoverPdf(doc, slideData);
        break;
      case 'overview':
        renderOverviewPdf(doc, deck, slideData, slideNum, total);
        break;
      case 'experience-feature':
        await renderExperienceFeaturePdf(doc, deck, slideData, slideNum, total);
        break;
      case 'experience-split':
        await renderExperienceSplitPdf(doc, deck, slideData, slideNum, total);
        break;
      case 'project-showcase':
        await renderProjectShowcasePdf(doc, deck, slideData, slideNum, total);
        break;
      case 'project-feature':
        await renderProjectFeaturePdf(doc, deck, slideData, slideNum, total);
        break;
      case 'project-pair':
        await renderProjectPairPdf(doc, deck, slideData, slideNum, total);
        break;
      case 'leadership-org':
        await renderLeadershipOrgPdf(doc, deck, slideData, slideNum, total);
        break;
      case 'credentials-skills':
        await renderCredentialsSkillsPdf(doc, deck, slideData, slideNum, total);
        break;
      case 'closing':
        await renderClosingPdf(doc, slideData, deck.lang);
        break;
    }
  }

  const arrayBuffer = doc.output('arraybuffer');
  return new Blob([arrayBuffer], { type: 'application/pdf' });
}
