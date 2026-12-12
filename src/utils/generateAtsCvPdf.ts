import { jsPDF } from 'jspdf';
import {
  getLocalizedPortfolioData,
  type Language,
  type LocalizedPortfolioData,
} from '../data/localizedContent';

function sameStringList(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((item, idx) => item.trim() === (b[idx] ?? '').trim());
}

/**
 * Normalizes text for standard PDF WinAnsi (Helvetica) encoding so every
 * character renders crisply and extracts cleanly in ATS resume parsers.
 */
function sanitizeAtsText(input: string): string {
  return input
    .replace(/\u2026/g, '...')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, ' ')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface EnhancedExperienceCopy {
  responsibilities: string[];
}

const ENHANCED_EXP_ID: Record<string, EnhancedExperienceCopy> = {
  'exp-mayapada': {
    responsibilities: [
      'Melaksanakan inspeksi, monitoring, dan evaluasi fasilitas K3 rumah sakit, kesiapan armada ambulans, kualitas air utilitas tangki gedung, serta kepatuhan standar keselamatan kerja di area operasional dan renovasi.',
      'Mengelola inventarisasi limbah B3 dan domestik, pengoperasian komposter sampah organik RS, serta pelaporan berkala melalui sistem SIMPEL (SPEED) dan SKL (Pesapakawan).',
      'Menyusun izin kerja, dokumentasi K3, Risk Register, dan kelengkapan pemenuhan akreditasi rumah sakit pada program Manajemen Fasilitas dan Keselamatan (MFK).',
      'Melakukan inspeksi sarana proteksi kebakaran serta mendampingi pelatihan dan simulasi tanggap darurat evakuasi gedung di area Titik Kumpul.',
    ],
  },
  'exp-ipb-asdos': {
    responsibilities: [
      'Mendampingi pelaksanaan praktikum mata kuliah Perlindungan Tanah dan Air serta Sistem Informasi Geografis (GIS) di Sekolah Vokasi IPB University.',
      'Memberikan bimbingan teknis operasional perangkat lunak QGIS, pengarahan metodologi analisis spasial, serta evaluasi dan penilaian hasil praktikum mahasiswa.',
    ],
  },
  'exp-tirta-asasta': {
    responsibilities: [
      'Menjalankan operasional dan pemeliharaan unit Instalasi Pengolahan Air (IPA) meliputi intake, barscreen, koagulasi (rapid mixing), flokulator, pembersihan tube settler bak sedimentasi, dan unit filtrasi.',
      'Melakukan pengujian kualitas air baku dan air bersih secara berkala (kekeruhan air olahan 0,40 NTU dengan Hanna HI98703 Turbidimeter) serta pemantauan debit produksi pada flowmeter Siemens SITRANS F.',
      'Melaksanakan produksi koagulan, pengujian Jar Test (60 RPM) untuk penentuan dosis optimal, pengaturan injeksi koagulan, disinfeksi gas klor/kaporit, dan pengendalian tekanan pompa distribusi.',
      'Berpartisipasi dalam audit internal pengolahan air bersama tim Pengawasan Intern dan Produksi untuk evaluasi kepatuhan standar operasional.',
    ],
  },
  'exp-pln-bogor': {
    responsibilities: [
      'Menyusun dan menyerahkan laporan berkala dokumen RKL-RPL PT PLN (Persero) UPT Kota Bogor kepada Dinas Lingkungan Hidup Kabupaten Bogor.',
      'Menetapkan peta zonasi pengamanan dan bahaya pada unit transmisi dan gardu induk tegangan ekstra tinggi (termasuk GITET Cibinong 500 kV: Daerah Tertutup, Terlarang, Terbatas, dan Bebas Terbatas).',
      'Melakukan pemasangan serta pembaruan rambu keselamatan Zona Terlarang di area switchyard dan pemeliharaan fasilitas gardu induk.',
      'Melaksanakan sampling kualitas udara ambien parameter Total Suspended Particulate (TSP) menggunakan High Volume Air Sampler (HVAS), pemantauan jaringan SUTET, serta kampanye K3 kelistrikan.',
    ],
  },
  'exp-dlh-bogor': {
    responsibilities: [
      'Melaksanakan pendataan dan inventarisasi seluruh Bank Sampah yang beroperasi di wilayah Kota Bogor sebagai basis data pengelolaan persampahan daerah.',
      'Mencatat buku register permohonan persetujuan lingkungan (nomor surat PDL, kode KBLI, data pemrakarsa, dan PKPLH) serta menyusun laporan tahunan bidang Tata Lingkungan.',
      'Membantu penyusunan lembar kerja Harga Perkiraan Sendiri (HPS) Sub Kegiatan Validasi KLHS RPJPD (biaya personil tenaga ahli dan non-personil).',
      'Membantu evaluasi dokumen kajian dan mengikuti sidang penilaian AMDAL meliputi telaah legalitas/perizinan, sarana penunjang & limbah konstruksi, serta rona geologi-topografi tapak.',
    ],
  },
};

const ENHANCED_EXP_EN: Record<string, EnhancedExperienceCopy> = {
  'exp-mayapada': {
    responsibilities: [
      'Conducted routine OHS inspections and safety evaluations covering hospital facilities, ambulance emergency readiness, utility water tank quality, and operational/renovation works.',
      'Managed hazardous (B3) and domestic waste inventories, on-site organic waste composting units, and statutory environmental reporting via SIMPEL (SPEED) and SKL (Pesapakawan).',
      'Prepared work permits, OHS documentation, Risk Registers, and Facility Management & Safety (MFK) compliance records supporting hospital accreditation.',
      'Inspected fire protection systems and assisted in coordinating hospital-wide emergency response training and assembly-point evacuation drills.',
    ],
  },
  'exp-ipb-asdos': {
    responsibilities: [
      'Assisted faculty in facilitating laboratory practicums for Soil & Water Conservation and Geographic Information Systems (GIS) at IPB University Vocational School.',
      'Delivered hands-on QGIS technical guidance, spatial analysis mentoring, and structured grading of student practicum deliverables.',
    ],
  },
  'exp-tirta-asasta': {
    responsibilities: [
      'Operated and maintained Water Treatment Plant (WTP) units including intake, barscreen, rapid-mixing coagulant cascade, flocculator, high-pressure tube settler cleaning, and sand filters.',
      'Monitored raw and treated water quality regularly (achieving 0.40 NTU turbidity on Hanna HI98703 Turbidimeter) and logged production flows via Siemens SITRANS F electromagnetic flowmeter.',
      'Prepared coagulants, conducted 60 RPM laboratory Jar Tests to determine optimal dosing, and regulated coagulant injection, chlorine/hypochlorite disinfection, and distribution pump pressure.',
      'Participated in internal water treatment audits alongside the Internal Oversight and Production teams to ensure process compliance.',
    ],
  },
  'exp-pln-bogor': {
    responsibilities: [
      'Prepared and submitted periodic Environmental Management & Monitoring (RKL-RPL) compliance reports for PT PLN (Persero) UPT Bogor to the Bogor Regency Environmental Agency (DLH).',
      'Developed security and hazard zonation layouts for transmission units and extra-high-voltage substations, including GITET Cibinong 500 kV (Closed, Restricted, Limited, and Controlled zones).',
      'Deployed and updated Restricted Zone and high-voltage hazard safety signage along switchyard perimeters and monitored substation facilities.',
      'Conducted ambient air Total Suspended Particulate (TSP) sampling using High Volume Air Sampler (HVAS), SUTET transmission line checks, and electrical safety campaigns.',
    ],
  },
  'exp-dlh-bogor': {
    responsibilities: [
      'Conducted a city-wide inventory of all active Waste Banks across Bogor City to support municipal solid waste management planning.',
      'Administered environmental approval registers (PDL reference numbers, KBLI classifications, proponents, and PKPLH) and compiled annual Environmental Governance division reports.',
      'Assisted in drafting Owner-Estimated Cost (HPS) worksheets for Strategic Environmental Assessment (KLHS RPJPD) validation covering expert personnel and operational budgets.',
      'Supported environmental assessment reviews and attended AMDAL hearings covering legal/permit compliance, utilities & construction waste plans, and baseline geology-topography.',
    ],
  },
};

export function buildAtsCvPdfBytes(
  data: LocalizedPortfolioData,
  lang: Language
): Uint8Array {
  const isEn = lang === 'en';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const marginTop = 12.5;
  const marginBottom = 13.5;
  const contentWidth = pageWidth - marginX * 2; // 182mm

  const COLOR_INK: [number, number, number] = [15, 23, 42]; // #0F172A
  const COLOR_NAVY: [number, number, number] = [20, 62, 130]; // #143E82 (Royal Executive Blue)
  const COLOR_BODY: [number, number, number] = [30, 41, 59]; // #1E293B
  const COLOR_MUTED: [number, number, number] = [71, 85, 105]; // #475569
  const COLOR_RULE: [number, number, number] = [148, 163, 184]; // #94A3B8

  const baseDefault = getLocalizedPortfolioData(lang);

  const BODY_FONT_SIZE = 8.45;
  const LINE_H = 3.72;

  let y = marginTop;

  // Set clean PDF metadata for ATS & file browsers
  doc.setProperties({
    title: isEn
      ? `ATS CV - ${data.profile.fullName}, ${data.profile.degree}`
      : `CV ATS - ${data.profile.fullName}, ${data.profile.degree}`,
    subject: isEn
      ? 'Environmental Engineering & Management, HSE/OHS, Water Treatment, GIS'
      : 'Teknik & Manajemen Lingkungan, K3/HSE, Pengolahan Air, GIS',
    author: `${data.profile.fullName}, ${data.profile.degree}`,
    keywords:
      'HSE, K3, OHS, Environmental Engineering, Water Treatment, Wastewater, QGIS, GIS, AMDAL, RKL-RPL, KLHS, MFK, Risk Register, SIMPEL, SKL, IPB University',
    creator: 'Portfolio ATS CV Builder',
  });

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop;
    }
  };

  const drawSectionHeader = (title: string) => {
    ensureSpace(19);
    y += 2.2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.4);
    doc.setTextColor(...COLOR_NAVY);
    doc.text(sanitizeAtsText(title.toUpperCase()), marginX, y);
    y += 1.3;
    doc.setDrawColor(...COLOR_NAVY);
    doc.setLineWidth(0.35);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 3.5;
  };

  const drawWrappedParagraph = (
    text: string,
    opts?: {
      x?: number;
      width?: number;
      fontSize?: number;
      style?: 'normal' | 'bold' | 'italic';
      color?: [number, number, number];
      lineHeight?: number;
      gapAfter?: number;
    }
  ) => {
    const x = opts?.x ?? marginX;
    const width = opts?.width ?? contentWidth;
    const fontSize = opts?.fontSize ?? BODY_FONT_SIZE;
    const style = opts?.style ?? 'normal';
    const color = opts?.color ?? COLOR_BODY;
    const lineHeight = opts?.lineHeight ?? LINE_H;

    doc.setFont('helvetica', style);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);

    const lines: string[] = doc.splitTextToSize(sanitizeAtsText(text), width);
    for (const line of lines) {
      ensureSpace(lineHeight + 0.5);
      doc.text(line, x, y);
      y += lineHeight;
    }
    if (opts?.gapAfter) {
      y += opts.gapAfter;
    }
  };

  const drawBullet = (text: string, opts?: { boldPrefix?: string }) => {
    const bulletX = marginX + 1.2;
    const textX = marginX + 4.0;
    const textW = contentWidth - 4.0;
    const cleanText = sanitizeAtsText(text);

    if (opts?.boldPrefix) {
      const prefix = sanitizeAtsText(opts.boldPrefix);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(BODY_FONT_SIZE);
      const prefixW = doc.getTextWidth(prefix);
      const spaceW = 1.4;
      const firstLineAvailW = textW - prefixW - spaceW;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(BODY_FONT_SIZE);

      // Fit as many words as possible onto the first line right after the bold prefix
      const words = cleanText.split(' ');
      const firstLineWords: string[] = [];
      let wordIdx = 0;
      if (firstLineAvailW > 18) {
        while (wordIdx < words.length) {
          const candidate =
            firstLineWords.length === 0
              ? words[wordIdx]
              : `${firstLineWords.join(' ')} ${words[wordIdx]}`;
          if (doc.getTextWidth(candidate) <= firstLineAvailW) {
            firstLineWords.push(words[wordIdx]);
            wordIdx++;
          } else {
            break;
          }
        }
      }

      const remainingText = words.slice(wordIdx).join(' ');
      const restLines: string[] = remainingText
        ? doc.splitTextToSize(remainingText, textW)
        : [];

      const totalLines = 1 + restLines.length;
      ensureSpace(Math.min(totalLines, 2) * LINE_H + 1);

      // Draw bullet + bold prefix + first-line remainder
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...COLOR_NAVY);
      doc.text('-', bulletX, y);

      doc.setTextColor(...COLOR_INK);
      doc.text(prefix, textX, y);

      if (firstLineWords.length > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...COLOR_BODY);
        doc.text(firstLineWords.join(' '), textX + prefixW + spaceW, y);
      }
      y += LINE_H;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...COLOR_BODY);
      for (const line of restLines) {
        ensureSpace(LINE_H + 0.5);
        doc.text(line, textX, y);
        y += LINE_H;
      }
      y += 0.55;
      return;
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(BODY_FONT_SIZE);
    const lines: string[] = doc.splitTextToSize(cleanText, textW);
    ensureSpace(Math.min(lines.length, 2) * LINE_H + 1);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLOR_NAVY);
    doc.text('-', bulletX, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLOR_BODY);
    lines.forEach((line, idx) => {
      if (idx > 0) ensureSpace(LINE_H + 0.5);
      doc.text(line, textX, y);
      y += LINE_H;
    });
    y += 0.5;
  };

  const drawEntryHeader = (
    primaryLeft: string,
    primaryRight: string,
    secondaryLeft?: string,
    secondaryRight?: string
  ) => {
    ensureSpace(14);
    const leftClean = sanitizeAtsText(primaryLeft);
    const rightClean = sanitizeAtsText(primaryRight);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.7);
    const rightW = rightClean ? doc.getTextWidth(rightClean) + 4 : 0;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...COLOR_INK);
    const leftLines: string[] = doc.splitTextToSize(leftClean, contentWidth - rightW);
    doc.text(leftLines[0] ?? leftClean, marginX, y);

    if (rightClean) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      doc.setTextColor(...COLOR_NAVY);
      doc.text(rightClean, pageWidth - marginX, y, { align: 'right' });
    }
    y += 3.7;

    if (leftLines.length > 1) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(...COLOR_INK);
      for (let i = 1; i < leftLines.length; i++) {
        doc.text(leftLines[i], marginX, y);
        y += 3.7;
      }
    }

    if (secondaryLeft || secondaryRight) {
      const secL = secondaryLeft ? sanitizeAtsText(secondaryLeft) : '';
      const secR = secondaryRight ? sanitizeAtsText(secondaryRight) : '';

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.45);
      doc.setTextColor(...COLOR_MUTED);
      if (secL) {
        doc.text(secL, marginX, y);
      }
      if (secR) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(...COLOR_MUTED);
        doc.text(secR, pageWidth - marginX, y, { align: 'right' });
      }
      y += 3.7;
    }
  };

  // =========================================================================
  // 1. HEADER (Centered Single-Column Executive ATS Header)
  // =========================================================================
  const fullNameDisplay = sanitizeAtsText(
    `${data.profile.fullName.toUpperCase()}, ${data.profile.degree}`
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15.5);
  doc.setTextColor(...COLOR_INK);
  doc.text(fullNameDisplay, pageWidth / 2, y, { align: 'center' });
  y += 5.0;

  const headlineLine = isEn
    ? 'Environmental Engineering & Management (S.Tr.T.L.)  |  Certified OHS Officer (LSP Vokasi IPB)'
    : 'Teknik & Manajemen Lingkungan (S.Tr.T.L.)  |  Petugas K3 Tersertifikasi (LSP Vokasi IPB)';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.1);
  doc.setTextColor(...COLOR_NAVY);
  doc.text(sanitizeAtsText(headlineLine), pageWidth / 2, y, { align: 'center' });
  y += 4.3;

  const contactParts = [
    data.profile.shortLocation,
    data.profile.phone,
    data.profile.email,
    `LinkedIn: ${data.profile.fullName}`,
  ].map(sanitizeAtsText);
  const contactLine = contactParts.join('  |  ');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.25);
  doc.setTextColor(...COLOR_MUTED);
  doc.text(contactLine, pageWidth / 2, y, { align: 'center' });

  // Add subtle clickable PDF link over email & LinkedIn segment without changing ATS text
  const fullContactW = doc.getTextWidth(contactLine);
  const contactStartX = pageWidth / 2 - fullContactW / 2;
  const emailIdx = contactLine.indexOf(sanitizeAtsText(data.profile.email));
  if (emailIdx >= 0) {
    const beforeEmailW = doc.getTextWidth(contactLine.slice(0, emailIdx));
    const emailW = doc.getTextWidth(sanitizeAtsText(data.profile.email));
    doc.link(contactStartX + beforeEmailW, y - 3.0, emailW, 3.8, {
      url: `mailto:${data.profile.email}`,
    });
  }
  const linkedInLabel = `LinkedIn: ${sanitizeAtsText(data.profile.fullName)}`;
  const liIdx = contactLine.indexOf(linkedInLabel);
  if (liIdx >= 0) {
    const beforeLiW = doc.getTextWidth(contactLine.slice(0, liIdx));
    const liW = doc.getTextWidth(linkedInLabel);
    doc.link(contactStartX + beforeLiW, y - 3.0, liW, 3.8, {
      url: data.profile.linkedinUrl,
    });
  }

  y += 2.6;
  doc.setDrawColor(...COLOR_RULE);
  doc.setLineWidth(0.25);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 1.6;

  // =========================================================================
  // 2. PROFESSIONAL SUMMARY (Synced with live profile edits & experiences)
  // =========================================================================
  drawSectionHeader(isEn ? 'PROFESSIONAL SUMMARY' : 'RINGKASAN PROFESIONAL');
  const bioWasEdited =
    data.profile.bio.trim().length > 0 &&
    data.profile.bio.trim() !== baseDefault.profile.bio.trim();
  const experiencesChanged =
    data.experiences.length !== baseDefault.experiences.length ||
    data.experiences.some(
      (e, idx) => e.organization !== baseDefault.experiences[idx]?.organization
    );

  let summaryText: string;
  if (bioWasEdited) {
    summaryText = data.profile.bio.trim();
  } else if (experiencesChanged) {
    const orgList = data.experiences
      .slice(0, 6)
      .map((e) => e.organization)
      .filter(Boolean)
      .join(', ');
    summaryText = isEn
      ? `Applied Bachelor graduate in ${data.profile.headlineRole} from ${data.profile.university} (GPA ${data.profile.gpa}) with cross-sector field experience across ${orgList}. ${data.profile.bio}`
      : `Lulusan Sarjana Terapan ${data.profile.headlineRole} ${data.profile.university} (IPK ${data.profile.gpa}) dengan pengalaman lintas sektor pada ${orgList}. ${data.profile.bio}`;
  } else {
    summaryText = isEn
      ? `Applied Bachelor graduate in ${data.profile.headlineRole} from ${data.profile.university} (GPA ${data.profile.gpa}) and LSP-certified OHS Officer with cross-sector field experience across Hospital HSE (Mayapada Hospital Kuningan), High-Voltage Utility HSSE (PT PLN UPT Bogor), Water Treatment Plant Operations (PT Tirta Asasta Depok), Environmental Governance (Bogor City DLH), and GIS Teaching Assistance (IPB University). Proficient in Risk Register & MFK accreditation, hazardous/domestic waste reporting (SIMPEL/SKL), AMDAL/KLHS & RKL-RPL compliance, WTP operations & Jar Testing, and QGIS spatial hazard mapping.`
      : `Lulusan Sarjana Terapan ${data.profile.headlineRole} ${data.profile.university} (IPK ${data.profile.gpa}) dan Petugas K3 tersertifikasi LSP Vokasi IPB dengan pengalaman lintas sektor pada HSE Rumah Sakit (Mayapada Hospital Kuningan), HSSE Transmisi Listrik (PT PLN UPT Bogor), Operasional Pengolahan Air Bersih (PT Tirta Asasta Depok), Tata Lingkungan Pemerintah Daerah (DLH Kota Bogor), serta Asisten Dosen GIS IPB. Terampil dalam Risk Register & akreditasi MFK, pelaporan limbah B3/domestik (SIMPEL/SKL), evaluasi AMDAL/KLHS & RKL-RPL, operasional IPA & Jar Test, serta pemetaan kerentanan bencana berbasis QGIS.`;
  }
  drawWrappedParagraph(summaryText, { gapAfter: 1.0 });

  // =========================================================================
  // 3. EDUCATION
  // =========================================================================
  drawSectionHeader(isEn ? 'EDUCATION' : 'PENDIDIKAN');
  drawEntryHeader(
    data.profile.university,
    data.profile.graduationPeriod,
    isEn
      ? `Applied Bachelor (D4) in ${data.profile.headlineRole} (${data.profile.degree})  |  GPA: ${data.profile.gpa}`
      : `Sarjana Terapan (D4) ${data.profile.headlineRole} (${data.profile.degree})  |  IPK: ${data.profile.gpa}`,
    data.profile.shortLocation
  );

  // Pull unified Semester 8 capstone from live courseworkData
  const sem8Course = data.coursework
    .find((s) => s.semester === 8)
    ?.courses[0];

  if (sem8Course) {
    drawBullet(
      sem8Course.focus ||
        (isEn
          ? 'Landslide Susceptibility Mapping & Disaster-Resilient Village Mitigation in Mulyaharja, Bogor City using QGIS (1:25,000 scale, EPSG 32748) and field slope surveys.'
          : 'Pemetaan Kerentanan Tanah Longsor & Mitigasi Desa Tangguh Bencana (Kel. Mulyaharja, Bogor) berbasis QGIS (skala 1:25.000, EPSG 32748) dan survei lereng lapangan.'),
      {
        boldPrefix: isEn
          ? `Final Capstone (${sem8Course.name}):`
          : `Tugas Akhir (${sem8Course.name}):`,
      }
    );
  }

  drawBullet(
    isEn
      ? 'OHS Management Systems (K3), Environmental Impact Assessment (AMDAL), Environmental Auditing, Drinking Water & Wastewater Treatment Plant Design, Environmental GIS, Bioremediation, Air Quality, Hydrology, Soil & Water Conservation Engineering.'
      : 'Sistem Manajemen K3, AMDAL, Audit Lingkungan, Perencanaan Bangunan Pengolahan Air Minum & Air Buangan, SIG Lingkungan, Bioremediasi, Kualitas Udara, Hidrologi, Perlindungan Tanah & Air.',
    {
      boldPrefix: isEn ? 'Relevant Coursework:' : 'Mata Kuliah Relevan:',
    }
  );
  y += 0.6;

  // =========================================================================
  // 4. WORK & INTERNSHIP EXPERIENCE
  // =========================================================================
  drawSectionHeader(
    isEn ? 'WORK & INTERNSHIP EXPERIENCE' : 'PENGALAMAN KERJA & MAGANG'
  );

  const enhancedMap = isEn ? ENHANCED_EXP_EN : ENHANCED_EXP_ID;

  data.experiences.forEach((exp, idx) => {
    const typeLabel = isEn
      ? exp.type === 'Magang'
        ? 'Internship'
        : 'Work Experience'
      : exp.type;
    drawEntryHeader(
      exp.organization,
      exp.period,
      `${exp.role} (${typeLabel})`,
      exp.location
    );

    const defaultExp = baseDefault.experiences.find((d) => d.id === exp.id);
    const expWasEdited =
      !defaultExp ||
      !sameStringList(exp.responsibilities, defaultExp.responsibilities);

    const rawBullets = expWasEdited
      ? exp.responsibilities.length > 0
        ? exp.responsibilities
        : exp.summary
        ? [exp.summary]
        : []
      : enhancedMap[exp.id]?.responsibilities ?? exp.responsibilities;

    rawBullets.forEach((item) => {
      drawBullet(item);
    });

    if (idx < data.experiences.length - 1) {
      y += 1.4;
    }
  });

  // =========================================================================
  // 5. RESEARCH, FIELD & LEADERSHIP PROJECTS
  // =========================================================================
  drawSectionHeader(
    isEn
      ? 'RESEARCH, FIELD & LEADERSHIP PROJECTS'
      : 'PROYEK RISET, LAPANGAN & KEPEMIMPINAN'
  );

  data.projects.forEach((proj, idx) => {
    const hasRole = Boolean(proj.role && proj.role.trim().length > 0);
    const cleanContext = proj.courseOrContext.replace(/\s*·\s*/g, ' - ');
    const subtitleParts = [
      hasRole ? proj.role.trim() : null,
      cleanContext,
    ].filter(Boolean);

    drawEntryHeader(
      proj.title,
      proj.year,
      subtitleParts.join('  |  '),
      proj.location
    );

    const defaultProj = baseDefault.projects.find((d) => d.id === proj.id);
    const projWasEdited =
      !defaultProj ||
      proj.summary.trim() !== defaultProj.summary.trim() ||
      proj.impact.trim() !== defaultProj.impact.trim() ||
      !sameStringList(proj.details, defaultProj.details);

    const projectBullets: string[] = [];
    if (projWasEdited) {
      if (proj.details.length > 0) {
        proj.details.slice(0, 3).forEach((d) => projectBullets.push(d));
      } else if (proj.summary) {
        projectBullets.push(proj.summary);
      }
      if (
        proj.impact &&
        !projectBullets.some((b) => b.trim() === proj.impact.trim())
      ) {
        projectBullets.push(proj.impact);
      }
    } else if (proj.id === 'proj-ta-longsor') {
      projectBullets.push(
        isEn
          ? 'Performed multi-parameter spatial landslide susceptibility modeling and actual land-use mapping (1:25,000 scale, EPSG 32748) in QGIS validated with field slope and riverbank erosion surveys (297-427 m elevation).'
          : 'Melaksanakan pemodelan spasial kerentanan tanah longsor multi-parameter dan pemetaan tutupan lahan aktual (skala 1:25.000, EPSG 32748) berbasis QGIS dengan validasi survei lereng dan erosi lapangan (elevasi 297-427 m).'
      );
      projectBullets.push(
        isEn
          ? 'Produced actionable risk zonation maps and Disaster-Resilient Village mitigation recommendations for Mulyaharja Sub-district stakeholders.'
          : 'Menghasilkan peta zonasi risiko serta panduan rekomendasi mitigasi Desa Tangguh Bencana yang aplikatif bagi Kelurahan Mulyaharja.'
      );
    } else if (proj.id === 'proj-bioremediasi-tahu') {
      projectBullets.push(
        isEn
          ? 'Led conceptual 3D design (SketchUp), reactor fabrication, and field trial of a water-hyacinth phytofiltration bioreactor at Ibu Omi Tofu Factory to reduce organic liquid waste pollution.'
          : 'Memimpin perancangan konseptual 3D (SketchUp), fabrikasi reaktor, dan uji coba alat fitofiltrasi eceng gondok di Pabrik Tahu Ibu Omi untuk menurunkan pencemaran limbah cair UMKM.'
      );
      projectBullets.push(
        isEn
          ? 'Delivered hands-on wastewater treatment training and unit handover to SME partners to support safe effluent disposal.'
          : 'Bertindak sebagai pemateri edukasi pengolahan limbah dan serah terima unit operasional kepada mitra UMKM tahu.'
      );
    } else if (proj.id === 'proj-omata-2024') {
      projectBullets.push(
        isEn
          ? 'Directed strategic planning, cross-division committee coordination, and end-to-end indoor sports hall operations across Futsal, Badminton, Solo Vocal, and Mobile Legends branches ("Dare to Collaborate in Competition").'
          : 'Memimpin perencanaan strategis, koordinasi lintas divisi kepanitiaan, dan operasional GOR untuk cabang Futsal, Badminton, Solo Vocal, dan Mobile Legends bertema "Dare to Collaborate in Competition".'
      );
      projectBullets.push(
        isEn
          ? 'Delivered a collaborative annual inter-program student olympiad across IPB Vocational School through the Overall Champion awarding ceremony.'
          : 'Menyelenggarakan ajang olimpiade tahunan lintas program studi Sekolah Vokasi IPB secara tertib hingga prosesi penyerahan trofi Juara Umum.'
      );
    } else if (proj.id === 'proj-gevatirtha') {
      projectBullets.push(
        isEn
          ? 'Coordinated field equipment readiness and supported community water conservation outreach, plastic bottle upcycling workshops (Plastic Smart Cities), and urban seedling planting in Bogor City.'
          : 'Mengoordinasikan kesiapan perlengkapan lapangan serta mendukung pengabdian masyarakat konservasi air, workshop daur ulang botol plastik (Plastic Smart Cities), dan penghijauan di Kota Bogor.'
      );
    } else if (proj.id === 'proj-ekologi-vegetasi') {
      projectBullets.push(
        isEn
          ? 'Executed field ecological transect and plot surveys to measure understorey species composition, leaf morphology, and vegetation structure as baseline ecosystem indicators.'
          : 'Melaksanakan survei ekologi lapangan berbasis transek dan plot pengamatan untuk mengidentifikasi komposisi jenis, morfologi tumbuhan bawah, dan struktur vegetasi sebagai indikator ekosistem.'
      );
    } else {
      if (proj.summary) projectBullets.push(proj.summary);
      if (proj.impact && proj.impact !== proj.summary) {
        projectBullets.push(proj.impact);
      }
    }

    projectBullets.forEach((b) => drawBullet(b));
    if (idx < data.projects.length - 1) {
      y += 1.4;
    }
  });

  // =========================================================================
  // 6. ORGANIZATIONAL EXPERIENCE
  // =========================================================================
  drawSectionHeader(
    isEn ? 'ORGANIZATIONAL EXPERIENCE' : 'PENGALAMAN ORGANISASI'
  );

  data.organizations.forEach((org, orgIdx) => {
    drawEntryHeader(
      `${org.organization} - ${org.institution}`,
      org.period,
      isEn
        ? 'Student Organization Member & Event Committee'
        : 'Pengurus & Panitia Pelaksana Program Kerja',
      org.location
    );

    org.programs.forEach((prog) => {
      const hasRole = Boolean(prog.role && prog.role.trim().length > 0);
      const prefix = hasRole
        ? `${prog.name} (${prog.role}):`
        : `${prog.name}:`;
      drawBullet(prog.focus, { boldPrefix: prefix });
    });

    if (orgIdx < data.organizations.length - 1) {
      y += 1.2;
    }
  });

  // =========================================================================
  // 7. CERTIFICATIONS
  // =========================================================================
  drawSectionHeader(
    isEn ? 'CERTIFICATIONS & LICENSES' : 'SERTIFIKASI KOMPETENSI'
  );

  data.certifications.forEach((cert, idx) => {
    drawEntryHeader(
      `${cert.title} - ${cert.issuer}`,
      cert.date,
      cert.schemeType,
      cert.location
    );
    drawBullet(cert.competencyAreas.join('; ') + '.', {
      boldPrefix: isEn ? 'Competency Scope:' : 'Lingkup Kompetensi:',
    });
    drawBullet(
      isEn
        ? 'Applied directly in Hospital MFK accreditation, Risk Register & work permits (Mayapada Hospital Kuningan), and high-voltage substation safety zoning & RKL-RPL reporting (PT PLN UPT Bogor).'
        : 'Diterapkan langsung pada akreditasi MFK, Risk Register & izin kerja RS (Mayapada Hospital Kuningan), serta zonasi keamanan gardu induk & pelaporan RKL-RPL (PT PLN UPT Bogor).',
      {
        boldPrefix: isEn ? 'Field Application:' : 'Penerapan Lapangan:',
      }
    );
    if (idx < data.certifications.length - 1) {
      y += 1.2;
    }
  });

  // =========================================================================
  // 8. SKILLS & LANGUAGES (ATS Keyword Matrix)
  // =========================================================================
  drawSectionHeader(isEn ? 'SKILLS & LANGUAGES' : 'KEAHLIAN & BAHASA');

  const technicalSkills = data.skills
    .filter((s) => s.category === 'technical')
    .map((s) => s.name);
  const envSkills = data.skills
    .filter((s) => s.category === 'environmental')
    .map((s) => s.name);
  const softSkills = data.skills
    .filter((s) => s.category === 'soft')
    .map((s) => s.name);

  // Enrich environmental keyword row with high-value verified ATS terms from the portal
  const extraEnvTerms = isEn
    ? ['MFK & Risk Register', 'SIMPEL & SKL', 'AMDAL & KLHS', 'Jar Test & HVAS TSP']
    : ['MFK & Risk Register', 'SIMPEL & SKL', 'AMDAL & KLHS', 'Jar Test & HVAS TSP'];
  const envCombined = Array.from(new Set([...envSkills, ...extraEnvTerms]));

  const skillRows: { label: string; value: string }[] = [
    {
      label: isEn ? 'Technical & Software:' : 'Teknis & Perangkat Lunak:',
      value: technicalSkills.join(', '),
    },
    {
      label: isEn ? 'HSE & Environmental:' : 'Lingkungan & K3/HSE:',
      value: envCombined.join(', '),
    },
    {
      label: isEn ? 'Core Soft Skills:' : 'Soft Skills:',
      value: softSkills.join(', '),
    },
    {
      label: isEn ? 'Languages:' : 'Bahasa:',
      value: data.profile.languages
        .map((l) => `${l.name} (${l.level})`)
        .join('  |  '),
    },
  ];

  skillRows.forEach((row) => {
    drawBullet(row.value, { boldPrefix: row.label });
  });

  // =========================================================================
  // 9. SUBTLE EXECUTIVE PAGE FOOTERS
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...COLOR_RULE);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageHeight - 9.5, pageWidth - marginX, pageHeight - 9.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLOR_MUTED);
    doc.text(
      sanitizeAtsText(`${data.profile.fullName}, ${data.profile.degree}  |  Curriculum Vitae (ATS)`),
      marginX,
      pageHeight - 6.0
    );
    doc.text(
      isEn ? `Page ${p} of ${totalPages}` : `Halaman ${p} dari ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 6.0,
      { align: 'right' }
    );
  }

  const arrayBuffer = doc.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}
