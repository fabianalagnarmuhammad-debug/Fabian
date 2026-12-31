export type ExperienceDomain = 'all' | 'hse' | 'water' | 'environment' | 'academic';

export interface ExperienceDocumentationPhoto {
  src: string;
  caption: string;
  context: string;
  category: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  type: 'Magang' | 'Pengalaman Kerja';
  domain: Exclude<ExperienceDomain, 'all'>;
  domainLabel: string;
  location: string;
  period: string;
  startYear: number;
  isCurrent: boolean;
  summary: string;
  responsibilities: string[];
  appliedSkills: string[];
  keyDeliverable: string;
  logo: {
    src: string;
    darkSrc?: string;
    wide?: boolean;
  };
  documentationPhotos?: ExperienceDocumentationPhoto[];
}

export type ProjectDomain =
  | 'all'
  | 'research-gis'
  | 'waste-treatment'
  | 'audit-sanitation'
  | 'conservation'
  | 'leadership';

export interface ProjectItem {
  id: string;
  title: string;
  shortTitle: string;
  courseOrContext: string;
  role: string;
  domain: Exclude<ProjectDomain, 'all'>;
  domainLabel: string;
  location: string;
  year: string;
  fundingAgency?: string;
  featured?: boolean;
  summary: string;
  details: string[];
  impact: string;
  appliedSkills: string[];
  visualMotif:
    | 'contour'
    | 'bioreactor'
    | 'wastewater'
    | 'audit'
    | 'sanitation'
    | 'hydrology'
    | 'ecology';
  imageUrl?: string;
  evidencePhotos?: {
    src: string;
    caption: string;
    locationDetail: string;
    coords: string;
    altitude: string;
    date: string;
    isMap?: boolean;
  }[];
}

export type Project = ProjectItem;

export interface NewProjectInput {
  title: string;
  domain: Exclude<ProjectDomain, 'all'>;
  year: string;
  description: string;
  imageUrl?: string;
  shortTitle?: string;
  role?: string;
  location?: string;
  courseOrContext?: string;
  fundingAgency?: string;
  impact?: string;
  locale?: 'id' | 'en';
}

const DOMAIN_META_MAP: Record<
  Exclude<ProjectDomain, 'all'>,
  { idLabel: string; enLabel: string; motif: ProjectItem['visualMotif']; defaultSkill: string }
> = {
  'research-gis': {
    idLabel: 'Riset & GIS',
    enLabel: 'Research & GIS',
    motif: 'contour',
    defaultSkill: 'QGIS',
  },
  'waste-treatment': {
    idLabel: 'Pengolahan Limbah',
    enLabel: 'Waste Treatment',
    motif: 'wastewater',
    defaultSkill: 'Pengolahan Limbah',
  },
  conservation: {
    idLabel: 'Proyek Lapangan',
    enLabel: 'Field Projects',
    motif: 'ecology',
    defaultSkill: 'Pemantauan Lingkungan',
  },
  'audit-sanitation': {
    idLabel: 'Audit & Sanitasi',
    enLabel: 'Audit & Sanitation',
    motif: 'audit',
    defaultSkill: 'Audit Lingkungan',
  },
  leadership: {
    idLabel: 'Organisasi & Event',
    enLabel: 'Organization & Event',
    motif: 'ecology',
    defaultSkill: 'Kepemimpinan',
  },
};

export function createProjectEntry(input: NewProjectInput): Project {
  const meta = DOMAIN_META_MAP[input.domain] ?? DOMAIN_META_MAP['research-gis'];
  const isEn = input.locale === 'en';
  const cleanTitle = input.title.trim();
  const cleanDescription = input.description.trim();
  const cleanShortTitle =
    input.shortTitle?.trim() ||
    (cleanTitle.length > 68 ? `${cleanTitle.slice(0, 65).trim()}…` : cleanTitle);
  const cleanImageUrl = input.imageUrl?.trim();

  return {
    id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: cleanTitle,
    shortTitle: cleanShortTitle,
    courseOrContext:
      input.courseOrContext?.trim() ||
      (isEn ? 'Field & Technical Project' : 'Proyek Lapangan & Riset'),
    role: input.role?.trim() || (isEn ? 'Project Contributor' : 'Kontributor Proyek'),
    domain: input.domain,
    domainLabel: isEn ? meta.enLabel : meta.idLabel,
    location: input.location?.trim() || 'Bogor, Jawa Barat',
    year: input.year.trim() || String(new Date().getFullYear()),
    ...(input.fundingAgency?.trim() ? { fundingAgency: input.fundingAgency.trim() } : {}),
    summary: cleanDescription,
    details: cleanDescription ? [cleanDescription] : [],
    impact:
      input.impact?.trim() ||
      (isEn ? 'Documented project deliverable & field evidence.' : 'Terdokumentasi sebagai portofolio proyek lapangan.'),
    appliedSkills: [meta.defaultSkill],
    visualMotif: meta.motif,
    ...(cleanImageUrl ? { imageUrl: cleanImageUrl } : {}),
  };
}

export function pushProjectToPortfolioData(project: Project): Project[] {
  if (!PROJECTS.some((item) => item.id === project.id)) {
    PROJECTS.unshift(project);
  }
  return PROJECTS;
}

export interface OrganizationProgramPhoto {
  src: string;
  caption: string;
  context: string;
  isDocument?: boolean;
}

export interface OrganizationItem {
  id: string;
  organization: string;
  institution: string;
  location: string;
  period: string;
  programs: {
    name: string;
    role: string;
    year: string;
    focus: string;
    linkedProjectId?: string;
    photos?: OrganizationProgramPhoto[];
  }[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  location: string;
  date: string;
  schemeType: string;
  summary: string;
  competencyAreas: string[];
  relatedExperienceIds: string[];
}

export type SkillCategory = 'technical' | 'environmental' | 'soft';

export interface SkillItem {
  name: string;
  category: SkillCategory;
  categoryLabel: string;
  description: string;
  relatedExperienceIds: string[];
  relatedProjectIds: string[];
}

export const PROFILE = {
  fullName: 'Muhammad Fabian Alagnar',
  degree: 'S.Tr.T.L.',
  headlineRole: 'Teknik & Manajemen Lingkungan',
  university: 'Sekolah Vokasi IPB University',
  gpa: '3.52 / 4.00',
  graduationPeriod: '2022 – 2026',
  phone: '(+62) 815-8851-734',
  phoneHref: 'tel:+628158851734',
  email: 'fabianalagnarmuhammad@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/search/results/all/?keywords=Muhammad%20Fabian%20Alagnar',
  instagramHandle: '@alagnarr',
  instagramUrl: 'https://www.instagram.com/alagnarr',
  address: 'Jl. Artzimar 1 No 30 A, Tegalgundil, Kota Bogor, Jawa Barat',
  shortLocation: 'Kota Bogor, Jawa Barat',
  portraitUrl: '/assets/aistudio/portrait_1.jpg',
  cvPdfUrl: '/assets/aistudio/CV_ATS_Muhammad_Fabian_Alagnar_ID.pdf',
  cvDownloadName: 'CV_ATS_Muhammad_Fabian_Alagnar_ID.pdf',
  bio: 'Lulusan Sarjana Terapan Teknik & Manajemen Lingkungan IPB University dengan fokus K3/HSE, operasional pengolahan air & limbah, pemetaan GIS, dan tata lingkungan.',
  languages: [
    { name: 'Bahasa Indonesia', level: 'Advance' },
    { name: 'Bahasa Inggris', level: 'Advance' },
  ],
};

export const HERO_PORTRAIT_URL = '/assets/aistudio/hero_portrait_suit_20261231.svg';
export const EDUCATION_PORTRAIT_URL = '/assets/aistudio/hero_portrait_nobg_v2.png';

export const INSTITUTION_LOGOS = {
  ipb: {
    src: '/assets/aistudio/logo_ipb_nobg.png',
    label: 'IPB University',
  },
  mayapada: {
    src: '/assets/aistudio/logo_mayapada_emblem_color.png',
    darkSrc: '/assets/aistudio/logo_mayapada_emblem_light.png',
    label: 'Mayapada Hospital',
  },
  tirtaAsasta: {
    src: '/assets/aistudio/logo_tirta_emblem_nobg.png',
    label: 'PT Tirta Asasta Depok',
  },
  pln: {
    src: '/assets/aistudio/logo_pln_nobg.png',
    label: 'PT PLN (Persero)',
  },
  dlh: {
    src: '/assets/aistudio/logo_dlh_nobg.png',
    label: 'DLH Kota Bogor',
  },
};

export const HERO_METRICS = [
  { value: '3.52 / 4.00', label: 'IPK IPB University', context: 'S.Tr.T.L. · 2022–2026' },
  { value: '5 Peran', label: 'Kerja & Magang', context: 'RS, PLN, PDAM, DLH, IPB' },
  { value: '5 Proyek', label: 'Riset, Lapangan & Event', context: 'GIS, Bioremediasi, Lapangan, OMATA' },
  { value: 'LSP K3', label: 'Sertifikasi Okupasi', context: 'LSP Vokasi IPB · Jul 2026' },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-mayapada',
    organization: 'Mayapada Hospital Kuningan – MagangHub Kemnaker',
    role: 'Health, Safety, and Environment (HSE)',
    type: 'Magang',
    domain: 'hse',
    domainLabel: 'HSE & K3',
    location: 'Jakarta Selatan',
    period: 'Sep 2026 – Sekarang',
    startYear: 2026,
    isCurrent: true,
    summary: 'Implementasi K3 rumah sakit, pelaporan limbah via SIMPEL & SKL, program MFK, dan proteksi kebakaran.',
    responsibilities: [
      'Inspeksi, monitoring, dan evaluasi fasilitas keselamatan K3, armada ambulans & kualitas lingkungan RS.',
      'Inventarisasi limbah B3 & domestik, pengelolaan komposter organik, dan pelaporan Limbah B3/domestik melalui SIMPEL (SPEED) dan SKL (Pesapakawan).',
      'Penyusunan izin kerja, dokumen K3, risk register, dan kebutuhan akreditasi RS melalui program MFK.',
      'Monitoring keselamatan kegiatan operasional, renovasi, dan konstruksi.',
      'Inspeksi sarana proteksi kebakaran serta pelaksanaan pelatihan dan simulasi tanggap darurat (evakuasi Titik Kumpul).',
    ],
    appliedSkills: ['K3/HSE', 'Environmental Monitoring', 'Microsoft Office', 'Wastewater Treatment'],
    keyDeliverable: 'Pelaporan Limbah SIMPEL/SKL & Risk Register Program MFK',
    logo: {
      src: '/assets/aistudio/logo_mayapada_emblem_color.png',
      darkSrc: '/assets/aistudio/logo_mayapada_emblem_light.png',
    },
    documentationPhotos: [
      {
        src: '/assets/aistudio/IMG-20261209-WA0037_640ed7bb.jpg',
        caption: 'Edukasi & Demonstrasi Penggunaan APAR (Protokol RACE & PASS)',
        context:
          'Pemaparan materi Protokol Respons Api Cepat (RACE) dan demonstrasi langsung teknik penggunaan APAR (PASS) bagi staf Mayapada Hospital Kuningan dalam program kesiapsiagaan kebakaran RS.',
        category: 'Edukasi & Proteksi Kebakaran',
      },
      {
        src: '/assets/aistudio/IMG_20261206_174418_2228bc01.jpg',
        caption: 'Inspeksi Kesiapan Keselamatan & Kelengkapan Armada Ambulans RS',
        context:
          'Pemeriksaan rutin berbasis checklist MFK terhadap kesiapan peralatan medis darurat, perlengkapan K3, serta penempatan kantong limbah infeksius di unit ambulans.',
        category: 'Inspeksi K3 & MFK',
      },
      {
        src: '/assets/aistudio/IMG-20261119-WA0032_8bcbdb14.jpg',
        caption: 'Pelatihan Tanggap Darurat & Koordinasi Evakuasi Titik Kumpul',
        context:
          'Pendampingan simulasi tanggap darurat dan evakuasi gedung bersama jajaran staf dan tim K3 Mayapada Hospital Kuningan di area Titik Kumpul.',
        category: 'Tanggap Darurat',
      },
      {
        src: '/assets/aistudio/IMG-20261201-WA0050_c9712914.jpg',
        caption: 'Monitoring Parameter Kualitas Air Utilitas Tangki Rumah Sakit',
        context:
          'Pengujian dan pencatatan parameter kualitas air utilitas pada instalasi tangki air rumah sakit bersama tim Safety/HSE untuk menjaga pemenuhan standar kesehatan lingkungan.',
        category: 'Monitoring Lingkungan',
      },
      {
        src: '/assets/aistudio/IMG-20261201-WA0045_b0e748ed.jpg',
        caption: 'Inspeksi Teknis & Pengecekan Parameter Air Area Utilitas',
        context:
          'Verifikasi kualitas air langsung di titik akses ruang tangki utilitas gedung dengan kelengkapan APD keselamatan kerja (safety vest & masker).',
        category: 'Inspeksi Utilitas RS',
      },
      {
        src: '/assets/aistudio/IMG-20260925-WA0033_f8302f38.jpg',
        caption: 'Pengelolaan Sampah Organik RS & Pemanenan Pupuk Cair Komposter',
        context:
          'Pengoperasian unit komposter sampah organik rumah sakit dan pemanenan cairan kompos guna mendukung reduksi limbah domestik ramah lingkungan.',
        category: 'Pengelolaan Limbah',
      },
    ],
  },
  {
    id: 'exp-ipb-asdos',
    organization: 'IPB University',
    role: 'Asisten Dosen',
    type: 'Pengalaman Kerja',
    domain: 'academic',
    domainLabel: 'Akademik & GIS',
    location: 'Kota Bogor',
    period: 'Agu – Sep 2026',
    startYear: 2026,
    isCurrent: false,
    summary: 'Pendampingan praktikum & evaluasi mata kuliah Perlindungan Tanah–Air dan GIS.',
    responsibilities: [
      'Pendampingan praktikum mata kuliah Perlindungan Tanah dan Air.',
      'Pendampingan praktikum mata kuliah Sistem Informasi Geografis (GIS).',
      'Bimbingan teknis dan pengarahan mahasiswa selama sesi praktikum.',
      'Evaluasi dan penilaian hasil praktikum mahasiswa.',
    ],
    appliedSkills: ['GIS', 'QGIS', 'Spatial Analysis', 'Komunikasi', 'Kepemimpinan'],
    keyDeliverable: 'Asistensi Praktikum GIS & Perlindungan Tanah–Air',
    logo: {
      src: '/assets/aistudio/logo_ipb_nobg.png',
    },
  },
  {
    id: 'exp-tirta-asasta',
    organization: 'PT Tirta Asasta Depok (Perseroda)',
    role: 'Operasional Water Treatment',
    type: 'Magang',
    domain: 'water',
    domainLabel: 'Water Treatment',
    location: 'Kota Depok',
    period: 'Agu – Des 2025',
    startYear: 2025,
    isCurrent: false,
    summary: 'Operasional harian unit IPA, jartest koagulan, pengaturan gas klor, dan audit internal.',
    responsibilities: [
      'Pemeliharaan unit IPA: Intake, barscreen, flokulator, bak sedimentasi (tube settler), dan filter.',
      'Pengukuran kualitas air baku dan air bersih secara berkala (kekeruhan/turbidity hingga 0,40 NTU) serta pemantauan debit produksi.',
      'Produksi koagulan serta pengujian jartest untuk penentuan dosis optimal.',
      'Pengaturan dosis koagulan, gas klor/kaporit, dan tekanan pompa distribusi.',
      'Pelaksanaan audit internal pengolahan air bersama tim Pengawasan Intern dan Produksi.',
    ],
    appliedSkills: ['Water Treatment', 'Environmental Audit', 'EPANET', 'Environmental Monitoring'],
    keyDeliverable: 'Optimasi Koagulan (Jartest) & Audit Internal IPA',
    logo: {
      src: '/assets/aistudio/logo_tirta_emblem_nobg.png',
    },
    documentationPhotos: [
      {
        src: '/assets/aistudio/IMG-20251005-WA0009_1__7ceea866.jpg',
        caption: 'Pengaturan Pembubuhan Koagulan pada Unit Koagulasi (Rapid Mixing)',
        context:
          'Penyesuaian katup injeksi larutan koagulan pada terjunan hidrolis air baku Instalasi Pengolahan Air (IPA) guna memastikan pencampuran cepat yang optimal.',
        category: 'Operasional IPA',
      },
      {
        src: '/assets/aistudio/IMG-20250822-WA0008_de2e1343.jpg',
        caption: 'Pembersihan Tube Settler Bak Sedimentasi IPA',
        context:
          'Pemeliharaan berkala modul tube settler menggunakan jet cleaner bertekanan tinggi untuk mengangkat endapan lumpur flok dan menjaga efisiensi pengendapan.',
        category: 'Pemeliharaan Unit',
      },
      {
        src: '/assets/aistudio/IMG-20250818-WA0014_3e7c8b67.jpg',
        caption: 'Pengamatan Pembentukan Flok pada Uji Jar Test',
        context:
          'Evaluasi visual ukuran dan kecepatan pengendapan flok di laboratorium IPA sebagai acuan penentuan dosis koagulan operasional harian.',
        category: 'Uji Jar Test',
      },
      {
        src: '/assets/aistudio/IMG_20250818_151308_014cd4a2.jpg',
        caption: 'Rangkaian Variasi Dosis Koagulan Jar Test (60 RPM)',
        context:
          'Pengujian komparatif beberapa gelas sampel air baku dengan variasi konsentrasi koagulan pada alat Jar Test untuk mencapai kejernihan terbaik.',
        category: 'Laboratorium IPA',
      },
      {
        src: '/assets/aistudio/IMG_20250904_142405_0078f400.jpg',
        caption: 'Pengukuran Kekeruhan Air Bersih (0,40 NTU)',
        context:
          'Verifikasi mutu air hasil pengolahan menggunakan Hanna HI98703 Turbidimeter yang menunjukkan nilai kekeruhan 0,40 NTU (memenuhi standar air minum).',
        category: 'Kualitas Air',
      },
      {
        src: '/assets/aistudio/IMG_20250924_190502_481e82f8.jpg',
        caption: 'Pemantauan Debit Produksi Siemens SITRANS F',
        context:
          'Pencatatan laju aliran produksi dan totalizer air bersih pada electromagnetic flowmeter Siemens SITRANS F terkalibrasi metrologi.',
        category: 'Instrumentasi Debit',
      },
      {
        src: '/assets/aistudio/IMG_20251017_161823_9076e510.jpg',
        caption: 'Pemantauan Kisi Barscreen & Akumulasi Flok/Busa Proses',
        context:
          'Inspeksi kondisi aliran permukaan dan pemisahan padatan/flok pada saluran unit pengolahan guna menjaga kelancaran operasi IPA.',
        category: 'Inspeksi Proses',
      },
      {
        src: '/assets/aistudio/IMG_20250829_101828_10ba45c3.jpg',
        caption: 'Audit Internal Pengolahan Air bersama Tim Pengawasan Intern & Produksi',
        context:
          'Pendampingan inspeksi lapangan audit internal pada fasilitas tangki pengolahan dan area pelarutan kaporit (disinfeksi) PT Tirta Asasta Depok.',
        category: 'Audit Internal',
      },
    ],
  },
  {
    id: 'exp-pln-bogor',
    organization: 'PT PLN (Persero) UPT Kota Bogor',
    role: 'HSSE',
    type: 'Magang',
    domain: 'hse',
    domainLabel: 'HSE & K3',
    location: 'Kota Bogor',
    period: 'Jul – Agu 2024',
    startYear: 2024,
    isCurrent: false,
    summary: 'Zonasi keamanan & bahaya transmisi/gardu induk, pelaporan RKL-RPL, sampling TSP, dan kampanye K3 listrik.',
    responsibilities: [
      'Pelaporan dokumen RKL-RPL PT PLN UPT Bogor kepada DLH Kabupaten Bogor.',
      'Penetapan zonasi keamanan dan bahaya unit-unit transmisi dan gardu induk (termasuk GITET Cibinong 500 kV).',
      'Pemantauan, pembaruan rambu keselamatan zona terlarang, dan pemeliharaan fasilitas gardu induk.',
      'Sampling kualitas udara Total Suspended Particulate (TSP) menggunakan HVAS & pantauan SUTET.',
      'Kampanye distribusi K3 kelistrikan.',
    ],
    appliedSkills: ['K3/HSE', 'RKL-RPL', 'Environmental Monitoring', 'WRPlot'],
    keyDeliverable: 'Zonasi Keamanan & Bahaya Gardu Induk serta Laporan RKL-RPL',
    logo: {
      src: '/assets/aistudio/logo_pln_nobg.png',
    },
    documentationPhotos: [
      {
        src: '/assets/aistudio/ZONA_GITET_CIBINONG_500KV-2_03f7db7c.png',
        caption: 'Peta Zonasi Kawasan Pengamanan GITET Cibinong 500 kV',
        context:
          'Pemetaan klasifikasi zona pengamanan gardu induk tegangan ekstra tinggi: Daerah Tertutup (Merah), Terlarang / Switchyard 500 kV (Kuning), Terbatas (Biru), dan Bebas Terbatas (Hijau).',
        category: 'Zonasi Pengamanan',
      },
      {
        src: '/assets/aistudio/IMG-20241021-WA0028_4ba8ae4a.jpg',
        caption: 'Pemasangan Rambu Zona Terlarang di Area Switchyard',
        context:
          'Instalasi rambu peringatan Zona Terlarang berisiko tinggi (wajib izin penanggung jawab & kartu visitor kuning) pada pagar pengaman gardu induk tegangan tinggi.',
        category: 'Rambu K3 Gardu Induk',
      },
      {
        src: '/assets/aistudio/IMG-20241021-WA0011_671056e8.jpg',
        caption: 'Koordinasi Pemasangan Rambu Bahaya Listrik Tegangan Tinggi',
        context:
          'Pemasangan papan rambu Zona Terlarang berdampingan dengan tanda bahaya listrik tegangan tinggi bersama tim HSSE di area transformator gardu induk.',
        category: 'Implementasi HSSE',
      },
      {
        src: '/assets/aistudio/IMG-20241021-WA0042_bd81efb8.jpg',
        caption: 'Sampling Kualitas Udara Ambien (TSP) di Gardu Induk',
        context:
          'Pengoperasian dan pemantauan perangkat High Volume Air Sampler (HVAS) untuk pengukuran parameter Total Suspended Particulate (TSP) di lingkungan instalasi transmisi.',
        category: 'Sampling Udara TSP',
      },
      {
        src: '/assets/aistudio/IMG-20241021-WA0014_ce5a34c8.jpg',
        caption: 'Pelaporan Dokumen RKL-RPL ke DLH Kabupaten Bogor',
        context:
          'Penyerahan dan koordinasi pelaporan berkala dokumen Rencana Pengelolaan dan Pemantauan Lingkungan (RKL-RPL) PT PLN (Persero) UPT Bogor di Kantor DLH Kabupaten Bogor.',
        category: 'Pelaporan RKL-RPL',
      },
    ],
  },
  {
    id: 'exp-dlh-bogor',
    organization: 'Dinas Lingkungan Hidup Kota Bogor',
    role: 'Tata Lingkungan',
    type: 'Magang',
    domain: 'environment',
    domainLabel: 'Tata Lingkungan',
    location: 'Kota Bogor',
    period: 'Nov – Des 2023',
    startYear: 2023,
    isCurrent: false,
    summary:
      'Pendataan Bank Sampah se-Kota Bogor, registrasi persetujuan lingkungan (PDL/KBLI), penyusunan HPS Validasi KLHS RPJPD, serta sidang penilaian dokumen AMDAL.',
    responsibilities: [
      'Pendataan seluruh Bank Sampah yang beroperasi di Kota Bogor.',
      'Pencatatan buku register permohonan persetujuan lingkungan (surat PDL, KBLI, pemrakarsa & PKPLH) serta penyusunan laporan tahunan bidang Tata Lingkungan.',
      'Membantu penyusunan rincian HPS Sub Kegiatan Validasi KLHS RPJPD (biaya personil & non-personil).',
      'Membantu mengevaluasi penilaian dokumen kajian dan mengikuti sidang AMDAL (telaah legalitas/perizinan, sarana penunjang & limbah konstruksi, serta geologi–topografi tapak).',
      'Penyusunan Laporan Magang di DLH Kota Bogor.',
    ],
    appliedSkills: ['Environmental Monitoring', 'RKL-RPL', 'Microsoft Office', 'Pemecahan Masalah'],
    keyDeliverable: 'Inventarisasi Bank Sampah, Register PDL/KLHS & Evaluasi Sidang AMDAL',
    logo: {
      src: '/assets/aistudio/logo_dlh_nobg.png',
    },
    documentationPhotos: [
      {
        src: '/assets/aistudio/IMG_20240102_133749_c8787729.jpg',
        caption: 'Buku Register Persetujuan Lingkungan (PDL / PKPLH)',
        context:
          'Pencatatan berkas permohonan dokumen lingkungan, nomor surat PDL, kode KBLI, data pemrakarsa, serta paraf verifikasi bidang Tata Lingkungan.',
        category: 'Administrasi PDL',
      },
      {
        src: '/assets/aistudio/IMG_20240111_090602_fa5a3cb5.jpg',
        caption: 'Penyusunan HPS Sub Kegiatan Validasi KLHS RPJPD',
        context:
          'Perhitungan dan penyusunan lembar kerja Harga Perkiraan Sendiri (HPS) biaya langsung personil tenaga ahli dan non-personil untuk Validasi KLHS RPJPD 2024.',
        category: 'HPS Validasi KLHS',
      },
      {
        src: '/assets/aistudio/IMG_20240111_143501_bc76d991.jpg',
        caption: 'Sidang Penilaian Dokumen: Legalitas & Perizinan Kegiatan',
        context:
          'Pembahasan kelengkapan legalitas pemrakarsa (Akta, NIB, NPWP) dan perizinan eksisting (IPPT, SPPL, Andalalin, Siteplan, IMB, PKKPR) di ruang rapat DLH Kota Bogor.',
        category: 'Sidang AMDAL',
      },
      {
        src: '/assets/aistudio/IMG_20240111_143902_567a9ca3.jpg',
        caption: 'Sidang Penilaian Dokumen: Sarana Penunjang & Limbah Konstruksi',
        context:
          'Evaluasi teknis rencana pengelolaan drainase, TPS terpilah, modular tank, biotank, serta penanganan sampah dan air limbah domestik/konstruksi.',
        category: 'Sidang AMDAL',
      },
      {
        src: '/assets/aistudio/IMG_20240111_144416_582bed80.jpg',
        caption: 'Sidang Penilaian Dokumen: Telaah Geologi, Topografi & Jenis Tanah',
        context:
          'Kajian rona lingkungan awal tapak kegiatan meliputi peta formasi batuan gunungapi Gunung Salak (Qvsb), kemiringan lereng, kontur 300 mdpl, dan tanah latosol.',
        category: 'Sidang AMDAL',
      },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'proj-portal-hse-mhkn',
    title: 'Portal Web Health Safety Environment (HSE) — Mayapada Hospital Kuningan',
    shortTitle: 'Portal Web HSE Mayapada Hospital',
    courseOrContext: 'Magang HSE · Mayapada Hospital Kuningan',
    role: 'HSE Intern · UI/UX & Pengembang Portal',
    domain: 'audit-sanitation',
    domainLabel: 'Sistem HSE & K3',
    location: 'Kuningan, Jakarta Selatan',
    year: '2026',
    fundingAgency: 'Mayapada Hospital Kuningan (MHKN)',
    featured: true,
    summary:
      'Perancangan UI/UX dan pengembangan portal web operasional HSE Mayapada Hospital Kuningan untuk pemantauan kepatuhan K3 & lingkungan, pelaporan insiden, dan inspeksi APAR digital.',
    details: [
      'Merancang arsitektur informasi serta antarmuka UI/UX yang intuitif, responsif, dan mendukung mode terang/gelap agar alur kerja operasional tim HSE mudah diakses.',
      'Mengembangkan dashboard analitik terpadu untuk memantau kepatuhan pilar K3 (APAR, Hydrant, Box K3), indikator lingkungan (IPAL, SKL, limbah B3/domestik), reminder Komite K3, dan antrean verifikasi unit.',
      'Membangun modul Pelaporan Insiden K3 (KAK, PAK, Near Miss & KTA) dengan alur 4 tahap investigasi PDCA, rujukan IGD/PLKK BPJSTK, export statistik P2K3, serta Kartu Pemeriksaan APAR digital bulanan.',
    ],
    impact:
      'Digitalisasi pencatatan, pemantauan kepatuhan HSE (K3 & Lingkungan), pelaporan insiden P2K3, dan inspeksi proteksi kebakaran di Mayapada Hospital Kuningan.',
    appliedSkills: ['UI/UX Design', 'K3/HSE', 'Environmental Monitoring', 'Environmental Audit', 'Pemecahan Masalah'],
    visualMotif: 'audit',
    evidencePhotos: [
      {
        src: '/assets/aistudio/mhkn_hse_dashboard.png',
        caption: 'Dashboard Utama Portal HSE Mayapada Hospital Kuningan',
        locationDetail: 'Kepatuhan K3 & Lingkungan · Inspeksi Peralatan · Reminder Komite K3',
        coords: 'Mayapada Hospital Kuningan · Jakarta Selatan',
        altitude: 'Dashboard Analitik',
        date: '2026',
        isMap: true,
      },
      {
        src: '/assets/aistudio/mhkn_hse_login.png',
        caption: 'Halaman Beranda & Akses Masuk Portal HSE (MHKN)',
        locationDetail: 'Pilar Keselamatan & Kesehatan Kerja serta Pengelolaan Lingkungan',
        coords: 'Jl. H.R. Rasuna Said Kav. C-17, Jakarta Selatan',
        altitude: 'Portal Akses',
        date: '2026',
        isMap: true,
      },
      {
        src: '/assets/aistudio/mhkn_hse_insiden_light.png',
        caption: 'Modul Pelaporan Insiden K3 & Alur Investigasi 4 Tahap (Mode Terang)',
        locationDetail: 'KAK, PAK, Near Miss & KTA · Investigasi PDCA · Rujukan PLKK BPJSTK',
        coords: 'Modul K3 · Pelaporan Insiden',
        altitude: 'Mode Terang',
        date: '2026',
        isMap: true,
      },
      {
        src: '/assets/aistudio/mhkn_hse_insiden_dark.png',
        caption: 'Modul Pelaporan Insiden & Statistik P2K3 2026 (Mode Gelap)',
        locationDetail: 'Antarmuka Mode Gelap · Daftar Investigasi & Export Statistik P2K3',
        coords: 'Modul K3 · Pelaporan Insiden',
        altitude: 'Mode Gelap',
        date: '2026',
        isMap: true,
      },
      {
        src: '/assets/aistudio/mhkn_hse_apar_check.png',
        caption: 'Modul Proteksi Kebakaran — Kartu Pemeriksaan APAR Digital 2026',
        locationDetail: 'Checklist Inspeksi Bulanan APAR · Barcode Unit & Riwayat PIC',
        coords: 'Modul K3 · Proteksi Kebakaran',
        altitude: 'Inspeksi APAR',
        date: '2026',
        isMap: true,
      },
    ],
  },
  {
    id: 'proj-ta-longsor',
    title: 'Pemetaan Kerentanan Tanah Longsor & Mitigasi Desa Tangguh Bencana',
    shortTitle: 'Pemetaan Longsor Mulyaharja (GIS)',
    courseOrContext: 'Tugas Akhir · IPB University',
    role: 'Peneliti Utama',
    domain: 'research-gis',
    domainLabel: 'Riset & GIS',
    location: 'Kel. Mulyaharja, Bogor',
    year: '2026',
    fundingAgency: 'Sekolah Vokasi IPB University',
    featured: true,
    summary: 'Pemetaan zonasi kerentanan longsor berbasis QGIS dan rekomendasi mitigasi Desa Tangguh Bencana.',
    details: [
      'Analisis spasial parameter kerentanan tanah longsor menggunakan QGIS.',
      'Penyusunan peta zonasi risiko untuk mendukung pengambilan keputusan kelurahan.',
      'Rekomendasi mitigasi bencana aplikatif bagi warga Kelurahan Mulyaharja.',
    ],
    impact: 'Peta kerentanan longsor & panduan mitigasi berbasis spasial Kelurahan Mulyaharja.',
    appliedSkills: ['GIS', 'QGIS', 'Spatial Analysis', 'Pemecahan Masalah'],
    visualMotif: 'contour',
    evidencePhotos: [
      {
        src: '/assets/aistudio/Peta_Kerentanan_Longsor_de6ff062.png',
        caption: 'Peta Kerentanan Longsor Kelurahan Mulyaharja (2026)',
        locationDetail: 'Zona Rendah, Sedang & Tinggi · BIG / QGIS',
        coords: 'EPSG 32748 · WGS 84 / UTM 48S',
        altitude: 'Skala 1:25.000',
        date: 'Tugas Akhir 2026',
        isMap: true,
      },
      {
        src: '/assets/aistudio/Peta_Penggunaan_tutupan_lahan_aktual_dde5189e.png',
        caption: 'Peta Penggunaan/Tutupan Lahan Aktual Mulyaharja (2026)',
        locationDetail: 'Permukiman, Sawah, Hutan, Semak, Tegalan, Badan Air',
        coords: 'EPSG 32748 · WGS 84 / UTM 48S',
        altitude: 'Skala 1:25.000',
        date: 'Tugas Akhir 2026',
        isMap: true,
      },
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-11-29_at_21.41.33_d0c6252a.jpeg',
        caption: 'Survei Tebing Curam & Stabilitas Lereng',
        locationDetail: 'Jl. Suyunting No.15, RT.04/RW.02, Mulyaharja',
        coords: '-6.65055, 106.78824',
        altitude: 'Elevasi 427 m',
        date: '29 Jun 2026 · 08:29',
      },
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-11-29_at_21.41.32__1__808a9cea.jpeg',
        caption: 'Pengamatan Erosi Tebing Sungai Permukiman',
        locationDetail: 'RT.02/RW.09, Mulyaharja, Bogor Selatan',
        coords: '-6.62230, 106.79424',
        altitude: 'Elevasi 297 m',
        date: '29 Jun 2026 · 07:16',
      },
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-11-29_at_21.41.32_242a288d.jpeg',
        caption: 'Dokumentasi Material Longsoran Tepi Jalan',
        locationDetail: 'Jl. Suyunting No.15, RT.04/RW.02, Mulyaharja',
        coords: '-6.65055, 106.78824',
        altitude: 'Elevasi 427 m',
        date: '29 Jun 2026 · 08:29',
      },
    ],
  },
  {
    id: 'proj-bioremediasi-tahu',
    title: 'Inovasi Alat Pengolahan Limbah Pabrik Tahu Ibu Omi',
    shortTitle: 'Bioremediasi Limbah Pabrik Tahu',
    courseOrContext: 'MK Bioremediasi',
    role: 'Ketua Pelaksana & Pemateri',
    domain: 'waste-treatment',
    domainLabel: 'Pengolahan Limbah',
    location: 'Kota Bogor',
    year: '2025',
    fundingAgency: 'Prodi TML IPB & Mitra UMKM',
    featured: true,
    summary: 'Perancangan alat bioremediasi limbah cair tahu UMKM agar aman bagi lingkungan.',
    details: [
      'Memimpin desain, perakitan, dan uji coba alat di Pabrik Tahu Ibu Omi.',
      'Menjadi pemateri edukasi pengolahan limbah bagi mitra UMKM.',
      'Menghasilkan keluaran limbah tahu yang tidak mencemari lingkungan.',
    ],
    impact: 'Alat pengolahan limbah operasional untuk menurunkan pencemaran cair UMKM tahu.',
    appliedSkills: ['Wastewater Treatment', 'Kepemimpinan', 'Komunikasi', 'SketchUp'],
    visualMotif: 'bioreactor',
    evidencePhotos: [
      {
        src: '/assets/aistudio/IMG-20240508-WA0014_bf68513a.jpg',
        caption: 'Sosialisasi & Penyerahan Alat Fitofiltrasi Limbah Tahu bersama Ibu Omi',
        locationDetail: 'Pabrik Tahu Ibu Omi · Recover The World by Phytofiltration',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Ketua Pelaksana & Pemateri',
        date: 'Mei 2024',
      },
      {
        src: '/assets/aistudio/IMG-20240501-WA0040_30930cd7.jpg',
        caption: 'Perakitan & Pengeboran Reaktor Fitofiltrasi Limbah Cair Tahu',
        locationDetail: 'Fabrikasi Tabung Reaktor & Media Filtrasi Eceng Gondok',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Perakitan Alat',
        date: 'Mei 2024',
      },
    ],
  },
  {
    id: 'proj-gevatirtha',
    title: 'Gerakan Konservasi Air (GEVATIRTHA)',
    shortTitle: 'Konservasi Air (GEVATIRTHA)',
    courseOrContext: 'MK Konservasi SDA & Lingkungan',
    role: '',
    domain: 'conservation',
    domainLabel: 'Pengabdian Lingkungan',
    location: 'Kota Bogor',
    year: '2024',
    fundingAgency: 'Pengabdian Masyarakat IPB University',
    summary: 'Pengabdian masyarakat untuk edukasi dan aksi nyata pelestarian sumber daya air.',
    details: [
      'Mengelola kebutuhan perlengkapan lapangan dan kelancaran pelaksanaan kegiatan.',
      'Mendukung kampanye efisiensi dan konservasi air bersama masyarakat.',
    ],
    impact: 'Terlaksananya aksi komunitas untuk pelestarian sumber daya air.',
    appliedSkills: ['Water Treatment', 'Manajemen Waktu', 'Kerja Sama Tim'],
    visualMotif: 'hydrology',
    evidencePhotos: [
      {
        src: '/assets/aistudio/gevatirtha_foto_bersama.jpg',
        caption: 'Foto Bersama Tim Pelaksana IPB & Peserta GEVATIRTHA',
        locationDetail: 'Pengabdian Masyarakat Konservasi Air · Kota Bogor',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Aksi Konservasi',
        date: 'GEVATIRTHA 2024',
      },
      {
        src: '/assets/aistudio/gevatirtha_aksi_tanam.jpg',
        caption: 'Workshop Daur Ulang Botol Plastik & Persiapan Bibit Tanaman',
        locationDetail: 'Aksi Edukasi Lingkungan & Penghijauan Siswa',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Aksi Lapangan',
        date: 'GEVATIRTHA 2024',
      },
      {
        src: '/assets/aistudio/gevatirtha_kelompok_edukasi.jpg',
        caption: 'Pendampingan Kelompok Edukasi & Dropbox Botol Plastik',
        locationDetail: 'Kelompok 8 · Plastic Smart Cities & Penanaman',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Edukasi Komunitas',
        date: 'GEVATIRTHA 2024',
      },
    ],
  },
  {
    id: 'proj-ekologi-vegetasi',
    title: 'Analisis Vegetasi Lapangan',
    shortTitle: 'Analisis Vegetasi Lapangan',
    courseOrContext: 'MK Ekologi',
    role: '',
    domain: 'conservation',
    domainLabel: 'Survei Lapangan',
    location: 'Kota Bogor',
    year: '2023',
    fundingAgency: 'Laboratorium Ekologi · IPB University',
    summary: 'Survei lapangan komposisi jenis dan struktur vegetasi sebagai indikator ekosistem.',
    details: [
      'Menyiapkan instrumen transek/plot survei dan perlengkapan tim lapangan.',
      'Mendukung pengumpulan data keragaman vegetasi secara terukur.',
    ],
    impact: 'Data struktur vegetasi lapangan untuk evaluasi kondisi ekologi.',
    appliedSkills: ['Environmental Monitoring', 'Kerja Sama Tim', 'Manajemen Waktu'],
    visualMotif: 'ecology',
    evidencePhotos: [
      {
        src: '/assets/aistudio/IMG-20261201-WA0019_845b57b9.jpg',
        caption: 'Foto Bersama Tim Praktikum Analisis Vegetasi Lapangan IPB',
        locationDetail: 'Persiapan Survei Ekologi Lapangan · IPB University',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Tim Lapangan',
        date: 'Analisis Vegetasi 2023',
      },
      {
        src: '/assets/aistudio/IMG-20261201-WA0027_e4429f1c.jpg',
        caption: 'Identifikasi Spesimen Daun & Penandaan Plot Transek Vegetasi',
        locationDetail: 'Plot Pengamatan Tumbuhan Bawah · Patok & Pita Transek',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Sampling Plot',
        date: 'Analisis Vegetasi 2023',
      },
      {
        src: '/assets/aistudio/IMG-20261201-WA0007_108c8130.jpg',
        caption: 'Pengamatan Morfologi Daun Tumbuhan Bawah pada Jalur Transek',
        locationDetail: 'Inventarisasi Jenis Tumbuhan Bawah & Pengukuran Plot',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Identifikasi Spesies',
        date: 'Analisis Vegetasi 2023',
      },
      {
        src: '/assets/aistudio/IMG-20261201-WA0012_f8ecdb78.jpg',
        caption: 'Dokumentasi In-Situ Tutupan Vegetasi Bawah & Keanekaragaman Flora',
        locationDetail: 'Observasi Komposisi Spesies Lantai Vegetasi',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Observasi Ekologi',
        date: 'Analisis Vegetasi 2023',
      },
    ],
  },
  {
    id: 'proj-omata-2024',
    title: 'Olimpiade Mahasiswa Likista (OMATA) 2024',
    shortTitle: 'Olimpiade Mahasiswa Likista (OMATA)',
    courseOrContext: 'Himpunan Mahasiswa Sekolah Vokasi LIKISTA · IPB',
    role: 'Ketua Pelaksana',
    domain: 'leadership',
    domainLabel: 'Organisasi & Event',
    location: 'Sekolah Vokasi IPB, Bogor',
    year: '2024',
    fundingAgency: 'Himpunan Mahasiswa LIKISTA IPB',
    summary:
      'Memimpin penyelenggaraan ajang kompetisi olahraga, seni, dan e-sport mahasiswa Sekolah Vokasi IPB bertema "Dare to Collaborate in Competition".',
    details: [
      'Memimpin perencanaan strategis, koordinasi lintas divisi kepanitiaan, dan rapat persiapan penyelenggaraan OMATA 2024.',
      'Mengoordinasikan pelaksanaan seluruh cabang kompetisi (Futsal, Badminton, Solo Vocal, dan Mobile Legends) hingga penentuan Juara Umum.',
      'Mengawal kelancaran operasional lapangan/GOR, sportivitas antar-kontingen, serta prosesi penyerahan piala dan sertifikat juara.',
    ],
    impact:
      'Terselenggaranya ajang olimpiade mahasiswa tahunan Sekolah Vokasi IPB secara tertib, meriah, dan kolaboratif lintas program studi.',
    appliedSkills: ['Kepemimpinan', 'Komunikasi', 'Kerja Sama Tim', 'Manajemen Waktu'],
    visualMotif: 'ecology',
    evidencePhotos: [
      {
        src: '/assets/aistudio/omata_panitia_2024.jpg',
        caption: 'Foto Bersama Panitia Pelaksana OMATA 2024 Sekolah Vokasi IPB',
        locationDetail: 'GOR Venue Utama · Himpunan Mahasiswa LIKISTA IPB',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Panitia Inti',
        date: 'OMATA 2024',
      },
      {
        src: '/assets/aistudio/IMG_20261206_181020_42a64570.jpg',
        caption: 'Penyerahan Trofi Juara oleh Ketua Pelaksana OMATA 2024',
        locationDetail: 'Closing & Awarding Ceremony · "Dare to Collaborate in Competition"',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Ketua Pelaksana',
        date: 'OMATA 2024',
      },
      {
        src: '/assets/aistudio/omata_juara_2024.jpg',
        caption: 'Dokumentasi Para Pemenang & Juara Umum OMATA 2024',
        locationDetail: 'Juara Umum, Futsal, Badminton, Solo Vocal & Mobile Legends',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Awarding Session',
        date: 'OMATA 2024',
      },
      {
        src: '/assets/aistudio/omata_futsal_tim1_2024.jpg',
        caption: 'Dokumentasi Tim Peserta Cabang Olahraga Futsal OMATA 2024',
        locationDetail: 'Pertandingan Antar-Program Studi · Lingkungan & Analisis Kimia',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Cabang Futsal',
        date: 'OMATA 2024',
      },
      {
        src: '/assets/aistudio/omata_futsal_tim2_2024.jpg',
        caption: 'Kontingen Futsal Lintas Program Studi Sekolah Vokasi IPB',
        locationDetail: 'Semangat Sportivitas & Kolaborasi Peserta OMATA 2024',
        coords: 'Kota Bogor, Jawa Barat',
        altitude: 'Cabang Futsal',
        date: 'OMATA 2024',
      },
      {
        src: '/assets/aistudio/IMG-20240516-WA0031_1e620b10.jpg',
        caption: 'Rapat Koordinasi & Persiapan Kepanitiaan Himpunan LIKISTA IPB',
        locationDetail: 'Konsolidasi Lintas Divisi Panitia Pelaksana OMATA 2024',
        coords: 'Kampus IPB, Kota Bogor',
        altitude: 'Rapat Koordinasi',
        date: 'Mei 2024',
      },
    ],
  },
];

export const ORGANIZATIONS: OrganizationItem[] = [
  {
    id: 'org-likista',
    organization: 'Himpunan Mahasiswa Sekolah Vokasi LIKISTA',
    institution: 'Sekolah Vokasi IPB University',
    location: 'Kota Bogor',
    period: 'Des 2023 – Okt 2024',
    programs: [
      {
        name: 'Olimpiade Mahasiswa Likista (OMATA) 2024',
        role: 'Ketua Pelaksana',
        year: '2024',
        focus: 'Memimpin perencanaan, koordinasi divisi, dan eksekusi ajang olimpiade mahasiswa.',
        linkedProjectId: 'proj-omata-2024',
        photos: [
          {
            src: '/assets/aistudio/omata_panitia_2024.jpg',
            caption: 'Foto Bersama Panitia Pelaksana OMATA 2024 Sekolah Vokasi IPB',
            context: 'Kebersamaan jajaran panitia inti OMATA 2024 di venue utama GOR.',
          },
          {
            src: '/assets/aistudio/IMG_20261206_181020_42a64570.jpg',
            caption: 'Penyerahan Trofi Juara oleh Ketua Pelaksana OMATA 2024',
            context: 'Closing & Awarding Ceremony bertema "Dare to Collaborate in Competition".',
          },
          {
            src: '/assets/aistudio/omata_juara_2024.jpg',
            caption: 'Dokumentasi Para Pemenang & Juara Umum OMATA 2024',
            context: 'Juara Umum, Futsal, Badminton, Solo Vocal, dan Mobile Legends.',
          },
          {
            src: '/assets/aistudio/omata_futsal_tim1_2024.jpg',
            caption: 'Dokumentasi Tim Peserta Cabang Olahraga Futsal OMATA 2024',
            context: 'Pertandingan cabang Futsal antar-program studi Sekolah Vokasi IPB.',
          },
          {
            src: '/assets/aistudio/omata_futsal_tim2_2024.jpg',
            caption: 'Kontingen Futsal Lintas Program Studi Sekolah Vokasi IPB',
            context: 'Sportivitas dan kebersamaan peserta kontingen OMATA 2024.',
          },
          {
            src: '/assets/aistudio/IMG-20240516-WA0031_1e620b10.jpg',
            caption: 'Rapat Koordinasi & Persiapan Kepanitiaan Himpunan LIKISTA IPB',
            context: 'Konsolidasi lintas divisi menjelang penyelenggaraan OMATA 2024.',
          },
        ],
      },
      {
        name: 'National Environmental Competition 2024',
        role: '',
        year: '2024',
        focus:
          'Berperan dalam penyelenggaraan kompetisi lingkungan tingkat nasional bertema "Optimalisasi Peran Gen Z untuk Lingkungan di Era Society 5.0".',
        photos: [
          {
            src: '/assets/aistudio/IMG_2464_5857d838.JPG',
            caption: 'Foto Bersama Panitia National Environmental Competition (NEC) 2024',
            context:
              'Kebersamaan jajaran panitia pelaksana NEC 2024 Himpunan Mahasiswa LIKISTA Sekolah Vokasi IPB University.',
          },
          {
            src: '/assets/aistudio/Muhammad_Fabian_Alagnar__4__3d01f27e.png',
            caption: 'Sertifikat Kepanitiaan National Environmental Competition (NEC) 2024',
            context:
              'Sertifikat resmi penyelenggaraan NEC bertema "Optimalisasi Peran Gen Z untuk Lingkungan di Era Society 5.0" (21 April 2024).',
            isDocument: true,
          },
        ],
      },
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-k3-lsp',
    title: 'Okupasi Petugas Keselamatan dan Kesehatan Kerja',
    issuer: 'LSP Vokasi IPB',
    location: 'Kota Bogor',
    date: 'Jul 2026',
    schemeType: 'Sertifikasi Kompetensi K3',
    summary: 'Kompetensi resmi penerapan K3, penilaian risiko, inspeksi keselamatan, dan tanggap darurat.',
    competencyAreas: [
      'Identifikasi bahaya & penilaian risiko (Risk Register)',
      'Inspeksi fasilitas, izin kerja & kepatuhan K3',
      'Kesiapsiagaan darurat & sarana proteksi kebakaran',
      'Dokumentasi & pelaporan program K3/Lingkungan',
    ],
    relatedExperienceIds: ['exp-mayapada', 'exp-pln-bogor'],
  },
];

export const SKILLS: SkillItem[] = [
  {
    name: 'QGIS',
    category: 'technical',
    categoryLabel: 'Teknis & Software',
    description: 'Pemetaan tematik, analisis kerentanan longsor, dan pengolahan data spasial.',
    relatedExperienceIds: ['exp-ipb-asdos'],
    relatedProjectIds: ['proj-ta-longsor'],
  },
  {
    name: 'AutoCAD 2D/3D',
    category: 'technical',
    categoryLabel: 'Teknis & Software',
    description: 'Penggambaran teknik 2D/3D, tata letak fasilitas, dan pemodelan lingkungan.',
    relatedExperienceIds: ['exp-pln-bogor'],
    relatedProjectIds: [],
  },
  {
    name: 'EPANET',
    category: 'technical',
    categoryLabel: 'Teknis & Software',
    description: 'Pemodelan hidrolika jaringan pipa air bersih dan evaluasi tekanan pompa.',
    relatedExperienceIds: ['exp-tirta-asasta'],
    relatedProjectIds: [],
  },
  {
    name: 'WRPlot',
    category: 'technical',
    categoryLabel: 'Teknis & Software',
    description: 'Visualisasi mawar angin (wind rose) & analisis dispersi udara.',
    relatedExperienceIds: ['exp-pln-bogor'],
    relatedProjectIds: [],
  },
  {
    name: 'SketchUp',
    category: 'technical',
    categoryLabel: 'Teknis & Software',
    description: 'Pemodelan 3D konseptual alat pengolahan limbah.',
    relatedExperienceIds: [],
    relatedProjectIds: ['proj-bioremediasi-tahu'],
  },
  {
    name: 'Microsoft Office',
    category: 'technical',
    categoryLabel: 'Teknis & Software',
    description: 'Inventarisasi limbah B3/domestik, pelaporan SIMPEL/SKL, laporan tahunan & dokumen MFK.',
    relatedExperienceIds: ['exp-mayapada', 'exp-dlh-bogor'],
    relatedProjectIds: ['proj-ta-longsor'],
  },
  {
    name: 'Canva',
    category: 'technical',
    categoryLabel: 'Teknis & Software',
    description: 'Desain materi edukasi lingkungan, poster sosialisasi, dan presentasi teknis.',
    relatedExperienceIds: [],
    relatedProjectIds: ['proj-bioremediasi-tahu', 'proj-gevatirtha'],
  },
  {
    name: 'K3/HSE',
    category: 'environmental',
    categoryLabel: 'Keahlian Lingkungan',
    description: 'Inspeksi K3, izin kerja, risk register, proteksi kebakaran & K3 listrik/RS.',
    relatedExperienceIds: ['exp-mayapada', 'exp-pln-bogor'],
    relatedProjectIds: ['proj-portal-hse-mhkn'],
  },
  {
    name: 'GIS & Spatial Analysis',
    category: 'environmental',
    categoryLabel: 'Keahlian Lingkungan',
    description: 'Analisis keruangan mitigasi longsor & asistensi praktikum GIS.',
    relatedExperienceIds: ['exp-ipb-asdos'],
    relatedProjectIds: ['proj-ta-longsor'],
  },
  {
    name: 'Water Treatment',
    category: 'environmental',
    categoryLabel: 'Keahlian Lingkungan',
    description: 'Unit IPA (intake–filter), jartest koagulan, gas klor & konservasi air.',
    relatedExperienceIds: ['exp-tirta-asasta'],
    relatedProjectIds: ['proj-gevatirtha'],
  },
  {
    name: 'Wastewater Treatment',
    category: 'environmental',
    categoryLabel: 'Keahlian Lingkungan',
    description: 'Bioremediasi fitofiltrasi limbah tahu & pengelolaan limbah B3/domestik.',
    relatedExperienceIds: ['exp-mayapada'],
    relatedProjectIds: ['proj-bioremediasi-tahu'],
  },
  {
    name: 'Environmental Monitoring',
    category: 'environmental',
    categoryLabel: 'Keahlian Lingkungan',
    description: 'Sampling TSP, uji kualitas air, data bank sampah & analisis vegetasi.',
    relatedExperienceIds: ['exp-mayapada', 'exp-tirta-asasta', 'exp-pln-bogor', 'exp-dlh-bogor'],
    relatedProjectIds: ['proj-portal-hse-mhkn', 'proj-ekologi-vegetasi'],
  },
  {
    name: 'RKL-RPL',
    category: 'environmental',
    categoryLabel: 'Keahlian Lingkungan',
    description: 'Pelaporan RKL-RPL ke DLH dan kajian dokumen AMDAL.',
    relatedExperienceIds: ['exp-pln-bogor', 'exp-dlh-bogor'],
    relatedProjectIds: [],
  },
  {
    name: 'Environmental Audit',
    category: 'environmental',
    categoryLabel: 'Keahlian Lingkungan',
    description: 'Audit internal pengolahan air dan evaluasi kepatuhan lingkungan.',
    relatedExperienceIds: ['exp-tirta-asasta'],
    relatedProjectIds: ['proj-portal-hse-mhkn'],
  },
  {
    name: 'Kepemimpinan',
    category: 'soft',
    categoryLabel: 'Soft Skill',
    description: 'Ketua Pelaksana proyek bioremediasi, OMATA 2024 & asisten dosen.',
    relatedExperienceIds: ['exp-ipb-asdos'],
    relatedProjectIds: ['proj-bioremediasi-tahu', 'proj-omata-2024'],
  },
  {
    name: 'Komunikasi',
    category: 'soft',
    categoryLabel: 'Soft Skill',
    description: 'Pemateri teknis, kampanye K3 kelistrikan & bimbingan praktikum.',
    relatedExperienceIds: ['exp-ipb-asdos', 'exp-pln-bogor'],
    relatedProjectIds: ['proj-bioremediasi-tahu', 'proj-omata-2024'],
  },
  {
    name: 'Pemecahan Masalah',
    category: 'soft',
    categoryLabel: 'Soft Skill',
    description: 'Analisis risiko K3, optimasi dosis jartest & rekomendasi mitigasi longsor.',
    relatedExperienceIds: ['exp-mayapada', 'exp-tirta-asasta', 'exp-dlh-bogor'],
    relatedProjectIds: ['proj-portal-hse-mhkn', 'proj-ta-longsor', 'proj-bioremediasi-tahu'],
  },
  {
    name: 'Kerja Sama Tim',
    category: 'soft',
    categoryLabel: 'Soft Skill',
    description: 'Kolaborasi lintas divisi pada magang industri, pengabdian & himpunan.',
    relatedExperienceIds: ['exp-mayapada', 'exp-tirta-asasta', 'exp-pln-bogor'],
    relatedProjectIds: ['proj-gevatirtha', 'proj-ekologi-vegetasi', 'proj-omata-2024'],
  },
  {
    name: 'Manajemen Waktu',
    category: 'soft',
    categoryLabel: 'Soft Skill',
    description: 'Menjalankan magang profesional, asistensi dosen & proyek secara simultan.',
    relatedExperienceIds: ['exp-mayapada', 'exp-ipb-asdos'],
    relatedProjectIds: ['proj-gevatirtha', 'proj-ekologi-vegetasi', 'proj-omata-2024'],
  },
];
