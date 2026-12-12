import { Language } from './localizedContent';

export interface CourseProofSnapshot {
  id: string;
  label: string;
  caption: string;
  pageRef: string;
  imageSrc?: string;
  pdfPage?: number;
  cropTopRatio?: number;
}

export interface CourseDocument {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  date: string;
  pages: number;
  src: string;
  downloadName: string;
  summary: string;
  highlights: string[];
  proofSnapshots?: CourseProofSnapshot[];
}

export interface CourseItem {
  code: string;
  name: string;
  sks: number;
  focus?: string;
  linkedProjectId?: string;
  linkedExperienceId?: string;
  documents?: CourseDocument[];
}

export interface SemesterCoursework {
  semester: number;
  termLabel: string;
  courses: CourseItem[];
}

const COURSEWORK_ID: SemesterCoursework[] = [
  {
    semester: 1,
    termLabel: '2022/2023 Ganjil',
    courses: [
      {
        code: 'LNK1102',
        name: 'Kebijakan dan Hukum Lingkungan',
        sks: 2,
        focus: 'Kajian hukum lingkungan, limbah B3, satwa liar & PROPER.',
        documents: [
          {
            id: 'khl-limbah-b3',
            title: 'Sanksi Hukum & Pengendalian Limbah B3 (UU PPLH)',
            subtitle: 'UU No. 32 Tahun 2009 · Kep-05 & Kep-01/Bapedal/09/1995',
            category: 'Regulasi Limbah B3',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary:
              'Mengkaji pertanggungjawaban pidana korporasi, kewajiban pemulihan fungsi lingkungan hidup, serta langkah teknis pengendalian limbah B3 mulai dari reduksi hingga pengangkutan.',
            highlights: [
              'Pasal 1 ayat 32 UU No. 32/2009 & Pasal 119 huruf b UU PPLH mengenai pidana korporasi dan kewajiban menanggung biaya pemulihan lingkungan.',
              'Pasal 54 ayat (1) dan (2) UU PPLH terkait penghentian sumber pencemaran, remediasi, rehabilitasi, dan restorasi.',
              'Pengendalian teknis limbah B3: reduksi bahan baku, pengemasan/pelabelan (Kep-05/Bapedal/09/1995), penyimpanan (Kep-01/Bapedal/09/1995), dan dokumen pengangkutan.',
            ],
            proofSnapshots: [
              {
                id: 'khl-b3-s1',
                label: 'Sanksi Pidana Korporasi & Biaya Pemulihan',
                caption:
                  'Ketentuan Pasal 1 ayat 32 UU No. 32 Tahun 2009 tentang pertanggungjawaban korporasi dan Pasal 119 huruf b UU PPLH mengenai tindakan pemulihan lingkungan.',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/khl_b3_s1_sanksi.png',
              },
              {
                id: 'khl-b3-s2',
                label: 'Kewajiban Pemulihan Fungsi Lingkungan (Pasal 54)',
                caption:
                  'Pasal 54 ayat (1) dan ayat (2) UU PPLH mengenai kewajiban menghentikan sumber pencemaran, remediasi, rehabilitasi, dan restorasi.',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/khl_b3_s2_pemulihan.png',
              },
              {
                id: 'khl-b3-s3',
                label: 'Upaya Pengendalian Limbah B3',
                caption:
                  'Empat tahapan pengendalian limbah B3: reduksi limbah, pengemasan & simbolisasi (Kep-05/Bapedal/09/1995), penyimpanan (Kep-01/Bapedal/09/1995), dan pengangkutan.',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/khl_b3_s3_pengendalian.png',
              },
            ],
          },
          {
            id: 'khl-satwa-liar',
            title: 'Penegakan Hukum & Pencegahan Perburuan Satwa Liar',
            subtitle: 'Sanksi Pasal 40, 21 & 33 · Strategi Konservasi KSDA & WWF',
            category: 'Konservasi & Perlindungan Satwa',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary:
              'Menganalisis sanksi pidana terhadap perburuan liar dan perdagangan satwa dilindungi serta strategi pencegahan kolaboratif antara KSDA, WWF, aparat hukum, dan masyarakat adat.',
            highlights: [
              'Pasal 40: pidana penjara hingga 5 tahun dan denda maksimum Rp 100 juta untuk pelanggaran disengaja; serta kurungan hingga 1 tahun dan denda Rp 50 juta akibat kelalaian.',
              'Pencegahan tahap pertama melalui sosialisasi warga, penambahan pos penjagaan hutan, dan penindakan hukum terpadu KSDA.',
              'Pencegahan tahap kedua & ketiga: lokasi proteksi satwa langka, patroli hutan, papan larangan di hutan Sentajo, serta pelaporan dan sanksi adat.',
            ],
            proofSnapshots: [
              {
                id: 'khl-satwa-s1',
                label: 'Sanksi Perburuan & Perdagangan Ilegal Satwa',
                caption:
                  'Ringkasan ketentuan pidana Pasal 40, Pasal 21 ayat (1)-(2), dan Pasal 33 ayat (3) bagi pelaku pelanggaran perburuan liar dan perdagangan satwa ilegal.',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/khl_satwa_s1_sanksi.png',
              },
              {
                id: 'khl-satwa-s2',
                label: 'Pencegahan & Pengendalian (Tahap Pertama)',
                caption:
                  'Sosialisasi masyarakat, penambahan petugas & pos penjagaan hutan, serta koordinasi penindakan pemburu bersama aparat berwenang (KSDA Wilayah I).',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/khl_satwa_s2_pencegahan1.png',
              },
              {
                id: 'khl-satwa-s3',
                label: 'Pencegahan & Pengendalian (Tahap Kedua & Ketiga)',
                caption:
                  'Pendirian lokasi proteksi satwa langka, patroli hutan (WWF Sumatera Tengah), pemasangan papan peringatan hutan Sentajo, serta penegakan sanksi adat.',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/khl_satwa_s3_pencegahan2.png',
              },
            ],
          },
          {
            id: 'khl-tumpahan-minyak',
            title: 'Studi Kasus Pelanggaran Hukum Tumpahan Minyak Laut Jawa',
            subtitle: 'Kab. Karawang · Perpres 109/2006, Permen LH 7/2014 & UU PPLH',
            category: 'Studi Kasus Pencemaran Laut',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary:
              'Mengidentifikasi lima pelanggaran regulasi lingkungan pada insiden tumpahan minyak di perairan Karawang, mulai dari mekanisme kompensasi kerugian hingga kewajiban penanggulangan darurat.',
            highlights: [
              'Pasal 11 Perpres No. 109 Tahun 2006 dan Pasal 88 UU PPLH terkait tanggung jawab mutlak dampak tumpahan minyak dan limbah B3.',
              'Permen LH No. 7 Tahun 2014 mengenai perhitungan kerugian lingkungan hidup dan keadilan kompensasi bagi petambak, petani garam, nelayan, dan warga pesisir.',
              'Pasal 53 & Pasal 23 ayat (1) UU PPLH tentang kewajiban isolasi area, penghentian sumber pencemaran, dan pemeriksaan kesehatan warga terdampak.',
            ],
            proofSnapshots: [
              {
                id: 'khl-migas-s1',
                label: 'Pelanggaran 1–2: Perpres 109/2006 & Pasal 88 UU PPLH',
                caption:
                  'Analisis pelanggaran Pasal 11 Perpres 109/2006 akibat kerugian masyarakat dari tumpahan minyak serta Pasal 88 UU PPLH tentang pengelolaan B3.',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/khl_migas_s1_pelanggaran12.png',
              },
              {
                id: 'khl-migas-s2',
                label: 'Pelanggaran 3: Permen LH No. 7 Tahun 2014',
                caption:
                  'Evaluasi perhitungan kerugian lingkungan dan kompensasi masyarakat pesisir Karawang (petambak ikan, petani garam, nelayan, dan pelaku wisata pantai).',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/khl_migas_s2_pelanggaran3.png',
              },
              {
                id: 'khl-migas-s3',
                label: 'Pelanggaran 4–5: Pasal 53 & Pasal 23 Ayat (1) UU PPLH',
                caption:
                  'Kewajiban penanggulangan pencemaran melalui isolasi area, penghentian sumber minyak mentah, serta pemeriksaan kesehatan warga terdampak.',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/khl_migas_s3_pelanggaran45.png',
              },
            ],
          },
          {
            id: 'khl-proper-klhk',
            title: 'Kajian Program Penilaian Peringkat Kinerja Perusahaan (PROPER)',
            subtitle: 'KLHK · Sejarah PROKASIH–PROPER & Peringkat Emas hingga Hitam',
            category: 'Instrumen Ketaatan Lingkungan',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary:
              'Mengulas perkembangan historis program PROPER sejak PROKASIH 1989 serta kriteria penilaian ketaatan industri dari peringkat Emas, Hijau, Biru, Merah, hingga Hitam.',
            highlights: [
              'Tonggak sejarah: PROKASIH 1989 (SK MenLH No. 35/1995), peluncuran PROPER KLH 1995, hingga Zero Emission Award UNU Tokyo 1996.',
              'Kategori Beyond Compliance: PROPER Emas (pengembangan masyarakat berkelanjutan) dan PROPER Hijau (keanekaragaman hayati, SML, 3R, penurunan emisi, efisiensi energi).',
              'Kategori Ketaatan: PROPER Biru (memenuhi baku mutu), Merah (sebagian memenuhi), dan Hitam (berpotensi merusak lingkungan & berisiko pencabutan izin).',
            ],
            proofSnapshots: [
              {
                id: 'khl-proper-s1',
                label: 'Sejarah PROPER & PROKASIH (1989–1996)',
                caption:
                  'Kronologi lahirnya PROKASIH 1989, SK MenLH No. 35 Tahun 1995, peluncuran PROPER 1995, hingga penghargaan Zero Emission Award di Tokyo 1996.',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/khl_proper_s1_sejarah.png',
              },
              {
                id: 'khl-proper-s2',
                label: 'Tingkatan PROPER 01–02 (Emas & Hijau)',
                caption:
                  'Kriteria PROPER Emas dan PROPER Hijau mencakup pengelolaan melebihi ketaatan, keanekaragaman hayati, 3R limbah padat & B3, serta efisiensi energi.',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/khl_proper_s2_emas_hijau.png',
              },
              {
                id: 'khl-proper-s3',
                label: 'Tingkatan PROPER 03–05 (Biru, Merah & Hitam)',
                caption:
                  'Perbedaan kriteria PROPER Biru (taat regulasi KLHK), PROPER Merah (ketaatan parsial), dan PROPER Hitam (berisiko pencabutan izin usaha).',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/khl_proper_s3_biru_merah_hitam.png',
              },
            ],
          },
        ],
      },
      {
        code: 'LNK1104',
        name: 'Instrumentasi Lingkungan',
        sks: 2,
        focus: 'Praktikum kebisingan, salinitas–DHL & spektrofotometri.',
        documents: [
          {
            id: 'inst-salinitas-dhl',
            title: 'Praktikum Pengukuran Salinitas & Daya Hantar Listrik (DHL)',
            subtitle: 'Lab Sekolah Vokasi IPB · Eutech CON 510, Refraktometer & Pipet Ukur',
            category: 'Praktikum Kualitas Air',
            date: 'Sep 2022',
            pages: 4,
            src: '',
            downloadName: '',
            summary:
              'Mengoperasikan Conductivity/TDS Meter (Eutech Instruments CON 510) dan refraktometer optik untuk mengukur daya hantar listrik serta salinitas seri sampel air dan limbah, lalu menyusun kurva hubungan Salinitas vs Konduktivitas.',
            highlights: [
              'Pengukuran DHL/TDS sampel limbah cair menggunakan elektroda Eutech CON 510 dengan pencatatan suhu & nilai konduktivitas pada Tabel 27.',
              'Pembacaan kadar salinitas (ppt) menggunakan refraktometer optik genggam dan preparasi larutan bertingkat dengan pipet ukur 10 mL.',
              'Pembuatan grafik kurva hubungan Salinitas (0–35 ppt) terhadap Konduktivitas (×1000 µmhos/cm) beracuan larutan standar KCl 0,01 M (1413 µmhos/cm).',
            ],
            proofSnapshots: [
              {
                id: 'inst-con510',
                label: 'Pengukuran DHL dengan Eutech CON 510',
                caption:
                  'Pengoperasian benchtop Conductivity/TDS Meter Eutech Instruments CON 510 (Lab Vokasi IPB) dengan probe tercelup pada gelas piala sampel limbah.',
                pageRef: 'Foto 1 / 4',
                imageSrc: '/assets/aistudio/IMG-20220926-WA0024_ca532a26.jpg',
              },
              {
                id: 'inst-refraktometer',
                label: 'Refraktometer / Salinometer Optik',
                caption:
                  'Alat refraktometer optik genggam di laboratorium untuk menentukan konsentrasi salinitas sampel air secara cepat dan presisi.',
                pageRef: 'Foto 2 / 4',
                imageSrc: '/assets/aistudio/IMG-20220926-WA0025_93ba8028.jpg',
              },
              {
                id: 'inst-pipet-tabel',
                label: 'Preparasi Pipet 10 mL & Pencatatan Tabel 27',
                caption:
                  'Pengambilan sampel menggunakan pipet ukur 10 mL + bulb filler bersama pembacaan Eutech CON 510 (884 µS, 27,7 °C) dan pencatatan data Tabel 27.',
                pageRef: 'Foto 3 / 4',
                imageSrc: '/assets/aistudio/IMG-20220926-WA0027_c5fa49aa.jpg',
              },
              {
                id: 'inst-kurva-dhl',
                label: 'Kurva Hubungan Salinitas vs Konduktivitas',
                caption:
                  'Plot grafik manual hubungan Salinitas terhadap Konduktivitas (×1000 µmhos/cm) dengan acuan larutan kalibrasi KCl 0,01 M = 1413 µmhos/cm.',
                pageRef: 'Foto 4 / 4',
                imageSrc: '/assets/aistudio/IMG-20220926-WA0016_7e810db3.jpg',
              },
            ],
          },
          {
            id: 'inst-kebisingan-slm',
            title: 'Pengukuran Tingkat Kebisingan Lingkungan (Sound Level Meter)',
            subtitle: 'Pemantauan Lapangan · Lutron SL-4001 (Pembacaan 50,4 dB)',
            category: 'Praktikum Kebisingan',
            date: 'Sep 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary:
              'Melaksanakan pengukuran intensitas kebisingan lingkungan luar ruang menggunakan Sound Level Meter Lutron SL-4001 dengan pembobotan frekuensi A (dBA) untuk evaluasi tingkat kebisingan kawasan permukiman/kampus.',
            highlights: [
              'Pengaturan rentang pengukuran, pembobotan (weighting A), dan mode respons pada instrumen Lutron SL-4001.',
              'Pencatatan pembacaan kebisingan lapangan sebesar 50,4 dB sesuai prosedur posisi mikrofon di area terbuka.',
            ],
            proofSnapshots: [
              {
                id: 'inst-slm-lapangan',
                label: 'Sound Level Meter Lutron SL-4001 (50,4 dB)',
                caption:
                  'Pengukuran langsung tingkat kebisingan luar ruang menggunakan Lutron SL-4001 menunjukkan pembacaan stabil 50,4 dB.',
                pageRef: 'Foto 1 / 1',
                imageSrc: '/assets/aistudio/IMG-20220905-WA0071_d5f056d7.jpg',
              },
            ],
          },
          {
            id: 'inst-spektrofotometri',
            title: 'Laporan Praktikum Spektrofotometri (Penentuan λ Maksimum)',
            subtitle: 'BAB IV Hasil & Pembahasan · Scanning Interval 5 nm & 1 nm',
            category: 'Laporan Praktikum',
            date: '2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary:
              'Menentukan panjang gelombang maksimum (λ maks) larutan uji melalui pemindaian absorbansi spektrofotometer pada rentang 500–570 nm (interval 5 nm) dilanjutkan verifikasi presisi pada 545–559 nm (interval 1 nm).',
            highlights: [
              'Pemindaian kasar interval 5 nm (500–570 nm) menghasilkan puncak absorbansi tertinggi sebesar 0,395 pada panjang gelombang 550 nm.',
              'Pemindaian halus interval 1 nm (545–559 nm) mengonfirmasi daerah puncak stabil absorbansi 0,394 pada rentang 547–552 nm.',
            ],
            proofSnapshots: [
              {
                id: 'inst-spektro-p8',
                label: 'BAB IV: Tabel Pengamatan λ Maksimum (5 nm & 1 nm)',
                caption:
                  'Halaman laporan resmi BAB IV Hasil dan Pembahasan memuat Tabel pengamatan panjang gelombang maksimum interval 5 nm (500–570 nm) dan 1 nm (545–559 nm).',
                pageRef: 'Hlm 8',
                imageSrc: '/assets/aistudio/inst_spektro_bab4_hasil.png',
              },
            ],
          },
        ],
      },
      { code: 'SVI1109', name: 'Bahasa Indonesia', sks: 2 },
      {
        code: 'SVI1110',
        name: 'Bahasa Inggris',
        sks: 2,
        focus: 'Perkuliahan kelas, self introduction, grammar & latihan soal.',
        documents: [
          {
            id: 'eng-kelas',
            title: 'Dokumentasi Perkuliahan Kelas Bahasa Inggris',
            subtitle: 'Sekolah Vokasi IPB',
            category: 'Dokumentasi Kelas',
            date: 'Nov 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eng-foto-kelas',
                label: 'Foto Bersama Kelas Bahasa Inggris',
                caption: '',
                pageRef: 'Foto 1 / 1',
                imageSrc: '/assets/aistudio/IMG-20221130-WA0012_05fc4f13.jpg',
              },
            ],
          },
          {
            id: 'eng-basic-info',
            title: 'Self Introduction & Basic Information',
            subtitle: 'Materi Presentasi Bahasa Inggris',
            category: 'Materi Perkuliahan',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eng-s4',
                label: 'Self Introduction',
                caption: '',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/eng_s4_self_intro.png',
              },
              {
                id: 'eng-s5',
                label: 'Asking & Answering Basic Information (Yes/No Question)',
                caption: '',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/eng_s5_yesno.png',
              },
              {
                id: 'eng-s6',
                label: 'Asking & Answering Basic Information (WH Question)',
                caption: '',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/eng_s6_wh_question.png',
              },
            ],
          },
          {
            id: 'eng-structure',
            title: 'Structure & Grammar Exercises',
            subtitle: 'Materi Tata Bahasa & Latihan Soal',
            category: 'Latihan Structure',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eng-s1',
                label: 'Structure Overview (Tenses, Passive Voice & Sub Clauses)',
                caption: '',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/eng_s1_structure.png',
              },
              {
                id: 'eng-s2',
                label: 'Structure Exercise (No. 1–5)',
                caption: '',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/eng_s2_exercise1.png',
              },
              {
                id: 'eng-s3',
                label: 'Structure Exercise (No. 6–10)',
                caption: '',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/eng_s3_exercise2.png',
              },
            ],
          },
        ],
      },
      { code: 'LNK1101', name: 'Matematika Lingkungan', sks: 3 },
      {
        code: 'LNK1103',
        name: 'Ekologi',
        sks: 3,
        focus: 'Praktikum analisis vegetasi, suksesi, alelopati, plankton & serangga.',
        linkedProjectId: 'proj-ekologi-vegetasi',
        documents: [
          {
            id: 'eko-suksesi',
            title: 'Praktikum Suksesi Ekologi',
            subtitle: 'Plot Pengamatan Suksesi',
            category: 'Praktikum Lapangan',
            date: 'Nov 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-suksesi-foto',
                label: 'Plot Pengamatan Praktikum Suksesi Ekologi',
                caption: '',
                pageRef: 'Foto 1 / 5',
                imageSrc: '/assets/aistudio/IMG-20221111-WA0005_94009042.jpg',
              },
            ],
          },
          {
            id: 'eko-vegetasi',
            title: 'Praktikum Analisis Vegetasi',
            subtitle: 'Tally Sheet Lapangan',
            category: 'Praktikum Lapangan',
            date: 'Nov 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-vegetasi-foto',
                label: 'Tally Sheet Pengamatan Analisis Vegetasi',
                caption: '',
                pageRef: 'Foto 2 / 5',
                imageSrc: '/assets/aistudio/IMG-20221127-WA0085_036bdf5f.jpg',
              },
            ],
          },
          {
            id: 'eko-alelopati',
            title: 'Praktikum Uji Alelopati Perkecambahan',
            subtitle: 'Pengamatan Cawan Petri',
            category: 'Praktikum Lab',
            date: 'Okt 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-alelopati-foto',
                label: 'Uji Alelopati Perkecambahan pada Cawan Petri',
                caption: '',
                pageRef: 'Foto 3 / 5',
                imageSrc: '/assets/aistudio/IMG-20221003-WA0032_ed0b81f4.jpg',
              },
            ],
          },
          {
            id: 'eko-serangga',
            title: 'Praktikum Keanekaragaman Jenis Serangga',
            subtitle: 'Indeks Diversitas Shannon-Wiener',
            category: 'Praktikum Lapangan',
            date: 'Sep 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-serangga-foto',
                label: 'Perhitungan Indeks Diversitas Serangga (Shannon-Wiener)',
                caption: '',
                pageRef: 'Foto 4 / 5',
                imageSrc: '/assets/aistudio/IMG-20220923-WA0009_e60718fd.jpg',
              },
            ],
          },
          {
            id: 'eko-plankton',
            title: 'Praktikum Pengamatan Plankton',
            subtitle: 'Identifikasi Mikroskopis',
            category: 'Praktikum Lab',
            date: 'Sep 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-plankton-foto',
                label: 'Pengamatan Mikroskopis Plankton',
                caption: '',
                pageRef: 'Foto 5 / 5',
                imageSrc: '/assets/aistudio/IMG-20220908-WA0042_ed9c761a.jpg',
              },
            ],
          },
        ],
      },
      { code: 'SVI1101', name: 'Pendidikan Agama Islam', sks: 3 },
      {
        code: 'SVI1113',
        name: 'Fisika',
        sks: 3,
        focus: 'Praktikum pengukuran jangka sorong & pengolahan data optik lensa.',
        documents: [
          {
            id: 'fis-optik',
            title: 'Pengolahan Data Jarak Fokus Lensa (Optik)',
            subtitle: 'BAB 4 Pengolahan Data',
            category: 'Praktikum Lab',
            date: 'Nov 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'fis-optik-foto',
                label: "BAB 4: Pengolahan Data Jarak Fokus Lensa (1/f = 1/s + 1/s')",
                caption: '',
                pageRef: 'Dok 1 / 2',
                imageSrc: '/assets/aistudio/fisika_optik_pengolahan_data.png',
              },
            ],
          },
          {
            id: 'fis-jangka-sorong',
            title: 'Praktikum Pengukuran Jangka Sorong & Volume Balok',
            subtitle: 'Lembar Data & Pengolahan',
            category: 'Praktikum Lab',
            date: 'Agu 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'fis-jangka-sorong-foto',
                label: 'Lembar Data & Pengolahan Pengukuran Jangka Sorong',
                caption: '',
                pageRef: 'Dok 2 / 2',
                imageSrc: '/assets/aistudio/IMG-20220822-WA0015_1ffefad7.jpg',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    semester: 2,
    termLabel: '2022/2023 Genap',
    courses: [
      { code: 'SVI1107', name: 'Pendidikan Pancasila', sks: 1 },
      {
        code: 'LNK1105',
        name: 'Tanggung Jawab Sosial Perusahaan (CSR)',
        sks: 2,
        focus: 'Survei stakeholder CSR, kuesioner & kajian Minerba.',
        documents: [
          {
            id: 'csr-esteh-analisis',
            title: 'Analisis CSR pada PT. Esteh Indonesia (Kel. Tegal Gundil)',
            subtitle: 'Kelurahan Tegal Gundil, Bogor Utara · Survei 30 Responden',
            category: 'Laporan Studi Kasus & Survei',
            date: 'Mei 2023',
            pages: 16,
            src: '/assets/aistudio/CSR_pdf_20230531_231723_0000_d09daf71.pdf',
            downloadName: 'Analisis_CSR_PT_Esteh_Indonesia_Tegal_Gundil.pdf',
            summary:
              'Melaksanakan observasi lapangan, wawancara stakeholder, dan survei persepsi masyarakat terkait implementasi program CSR PT. Esteh Indonesia di Kelurahan Tegal Gundil, Bogor Utara.',
            highlights: [
              'Memetakan peran serta hubungan antar stakeholder utama (manajemen/owner, karyawan, perangkat kelurahan, dan masyarakat sekitar).',
              'Mengumpulkan data primer melalui wawancara langsung serta penyebaran kuesioner lapangan kepada 30 responden warga.',
              'Mengevaluasi keselarasan program CSR terhadap kebutuhan warga sekitar dan merumuskan rekomendasi pengembangan program.',
            ],
            proofSnapshots: [
              {
                id: 'esteh-p15',
                label: 'Dokumentasi Wawancara Lapangan',
                caption:
                  'Bukti dokumentasi langsung wawancara bersama warga, perangkat Kelurahan Tegal Gundil, serta pihak outlet PT. Esteh Indonesia.',
                pageRef: 'Hlm 15 / 16',
                imageSrc: '/assets/aistudio/csr_esteh_p15_dokumentasi.jpg',
              },
              {
                id: 'esteh-p8',
                label: 'Pemetaan Hubungan Stakeholder',
                caption:
                  'Bagan pemetaan hubungan kerja sama antara Owner, Karyawan, Sekretaris Lurah Tegal Gundil, dan Masyarakat sekitar.',
                pageRef: 'Hlm 8 / 16',
                imageSrc: '/assets/aistudio/csr_esteh_p8_stakeholder.jpg',
              },
              {
                id: 'esteh-p9',
                label: 'Grafik Ringkasan Survei',
                caption:
                  'Cuplikan visualisasi data wawancara lapangan mengenai reputasi, keterlibatan warga, dan kolaborasi stakeholder.',
                pageRef: 'Hlm 9 / 16',
                imageSrc: '/assets/aistudio/csr_esteh_p9_survei.jpg',
              },
              {
                id: 'esteh-p1',
                label: 'Sampul Laporan Studi Kasus',
                caption:
                  'Halaman sampul resmi laporan studi kasus CSR Sekolah Vokasi IPB University di Kelurahan Tegal Gundil.',
                pageRef: 'Hlm 1 / 16',
                imageSrc: '/assets/aistudio/csr_esteh_p1_cover.jpg',
              },
            ],
          },
          {
            id: 'csr-esteh-kuesioner',
            title: 'Kuesioner Analisis Stakeholder & Peran CSR',
            subtitle: 'Kelurahan Tegal Gundil, Bogor Utara · Instrumen Survei 2 Bagian',
            category: 'Instrumen Survei Lapangan',
            date: 'Mei 2023',
            pages: 2,
            src: '/assets/aistudio/CSR_kuesioner_fix_305972e2.pdf',
            downloadName: 'Kuesioner_Analisis_Stakeholder_Peran_CSR_Tegal_Gundil.pdf',
            summary:
              'Merancang instrumen kuesioner lapangan dua bagian untuk menggali pemahaman CSR, keterlibatan warga, dan evaluasi peran perusahaan di Kelurahan Tegal Gundil.',
            highlights: [
              'Menyusun bagian Analisis Stakeholder berupa 10 butir pertanyaan terstruktur seputar pemahaman CSR, dampak sosial-lingkungan, dan kolaborasi stakeholder.',
              'Menyusun bagian Peran CSR Perusahaan menggunakan 7 indikator skala Likert disertai kolom alasan kualitatif responden.',
            ],
            proofSnapshots: [
              {
                id: 'kuesioner-p1',
                label: 'Cuplikan Kuesioner Analisis Stakeholder',
                caption:
                  'Bagian kepala instrumen survei Kelurahan Tegal Gundil, identitas responden, serta cuplikan awal butir pertanyaan umum.',
                pageRef: 'Hlm 1 / 2',
                pdfPage: 1,
                cropTopRatio: 0.62,
              },
              {
                id: 'kuesioner-p2',
                label: 'Cuplikan Tabel Skala Likert Peran CSR',
                caption:
                  'Bagian kedua kuesioner berupa matriks penilaian skala Likert (SS/S/TS/STS) dan kolom alasan evaluasi peran CSR perusahaan.',
                pageRef: 'Hlm 2 / 2',
                pdfPage: 2,
                cropTopRatio: 0.68,
              },
            ],
          },
          {
            id: 'csr-minerba-regulasi',
            title: 'Kajian Regulasi & Implementasi CSR Sektor Pertambangan Minerba',
            subtitle: 'Kerangka Hukum Minerba & Studi Banding 4 Perusahaan Tambang',
            category: 'Kajian Regulasi & Studi Banding',
            date: 'Feb 2023',
            pages: 12,
            src: '/assets/aistudio/CSR_pdf_20230209_165124_0000_d93f773c.pdf',
            downloadName: 'Kajian_Regulasi_Implementasi_CSR_Pertambangan_Minerba.pdf',
            summary:
              'Mengkaji kerangka regulasi CSR sektor pertambangan mineral dan batubara di Indonesia serta melakukan studi banding praktik CSR pada empat perusahaan tambang besar.',
            highlights: [
              'Menganalisis dasar hukum TJSL/CSR pertambangan (UU No. 4/2009 Minerba, Permen BUMN PER-05/MBU/04/2021, Permensos No. 9/2020, PP No. 22/2021 PPLH, dan PP No. 47/2012).',
              'Membandingkan program CSR pilar lingkungan, ekonomi masyarakat, dan sosial pada PT Timah Tbk, PT Bukit Asam Tbk, BRMS, dan PT Adaro.',
            ],
            proofSnapshots: [
              {
                id: 'minerba-p3',
                label: 'Dasar Hukum UU Minerba',
                caption:
                  'Cuplikan kajian regulasi UU No. 4 Tahun 2009 Pasal 108 ayat (1) & Pasal 1 angka 28 tentang kewajiban pemberdayaan masyarakat.',
                pageRef: 'Hlm 3 / 12',
                imageSrc: '/assets/aistudio/csr_minerba_p3_regulasi.jpg',
              },
              {
                id: 'minerba-p8',
                label: 'Studi Kasus CSR Pertambangan',
                caption:
                  'Cuplikan studi banding program CSR bidang lingkungan hidup dan peningkatan ekonomi masyarakat pada PT Adaro.',
                pageRef: 'Hlm 8 / 12',
                imageSrc: '/assets/aistudio/csr_minerba_p8_studi_kasus.jpg',
              },
              {
                id: 'minerba-p1',
                label: 'Sampul Kajian Minerba',
                caption:
                  'Halaman sampul presentasi Kelompok 3 mengenai regulasi dan implementasi CSR sektor pertambangan mineral & batubara.',
                pageRef: 'Hlm 1 / 12',
                imageSrc: '/assets/aistudio/csr_minerba_p1_cover.jpg',
              },
            ],
          },
        ],
      },
      {
        code: 'LNK1109',
        name: 'Ekonomi Lingkungan',
        sks: 2,
        focus: 'Kajian kualitas udara SMK Wikrama & manfaat Museum Zoologi Bogor.',
        documents: [
          {
            id: 'ekoling-udara',
            title: 'Kajian Kualitas Udara SMK Wikrama Bogor',
            subtitle: 'Laporan BAB 3 & Slide Presentasi',
            category: 'Kajian Lapangan',
            date: '2023',
            pages: 3,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'ekoling-udara-bab3',
                label: 'BAB 3: Hasil & Pembahasan Kualitas Udara',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_udara_bab3.png',
              },
              {
                id: 'ekoling-udara-hasil',
                label: 'Slide Hasil Pengamatan Kualitas Udara',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_udara_hasil.png',
              },
              {
                id: 'ekoling-udara-faktor',
                label: 'Slide Faktor Kualitas Udara',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_udara_faktor.png',
              },
            ],
          },
          {
            id: 'ekoling-zoologi',
            title: 'Kajian Manfaat & Peluang Museum Zoologi Bogor',
            subtitle: 'Slide Presentasi Kajian',
            category: 'Presentasi',
            date: '2023',
            pages: 2,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'ekoling-zoologi-manfaat',
                label: 'Tujuan & Manfaat Museum Zoologi Bogor',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_zoologi_manfaat.png',
              },
              {
                id: 'ekoling-zoologi-tantangan',
                label: 'Tantangan & Peluang Museum Zoologi Bogor',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_zoologi_tantangan.png',
              },
            ],
          },
        ],
      },
      { code: 'SVI1108', name: 'Pendidikan Kewarganegaraan', sks: 2 },
      {
        code: 'LNK1106',
        name: 'Kimia Dasar Lingkungan',
        sks: 3,
        focus: 'Praktikum parameter air (pH, DHL, TS/TSS/TDS, kekeruhan, Fe, nitrit–nitrat–amoniak).',
        documents: [
          {
            id: 'kimia-ts-tds-parameter',
            title: 'Praktikum Parameter Fisika-Kimia Air (pH, Suhu, DHL, TS, TSS & TDS)',
            subtitle: 'Lembar Data & Perhitungan Praktikum',
            category: 'Praktikum',
            date: 'Mei 2023',
            pages: 2,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'kimia-ts-tss-tds-tabel',
                label: 'Tabel Data Pengukuran TS, TSS & TDS',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230425-WA0009_2daa66f5.jpg',
              },
              {
                id: 'kimia-lampiran-parameter',
                label: 'Lampiran Perhitungan pH, Suhu, DHL, TS, TSS & TDS',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230506-WA0018_7bfa3b5f.jpg',
              },
            ],
          },
          {
            id: 'kimia-kekeruhan',
            title: 'Praktikum Kekeruhan Air (Kurva Standar NTU)',
            subtitle: 'Grafik Kurva Standar 100 mL',
            category: 'Praktikum',
            date: 'Mei 2023',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'kimia-kekeruhan-grafik',
                label: 'Grafik Kurva Standar Kekeruhan (NTU) 100 mL',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230505-WA0034_ecb87f68.jpg',
              },
            ],
          },
          {
            id: 'kimia-kadar-besi',
            title: 'Praktikum Analisis Kadar Besi (Fe)',
            subtitle: 'Kurva Standar & Perhitungan Sampel Air',
            category: 'Praktikum',
            date: 'Mei 2023',
            pages: 2,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'kimia-fe-kurva',
                label: 'Grafik Kurva Standar Kadar Besi (Fe)',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230519-WA0013_88f1e3db.jpg',
              },
              {
                id: 'kimia-fe-perhitungan',
                label: 'Tabel & Perhitungan Kadar Besi (Lodaya, Artzimar & Bantarjati)',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230525-WA0033_15a2b56c.jpg',
              },
            ],
          },
          {
            id: 'kimia-nitrit-nitrat-amoniak',
            title: 'Praktikum Analisis Nitrit, Nitrat & Amoniak',
            subtitle: 'Catatan Perhitungan Konsentrasi Sampel',
            category: 'Praktikum',
            date: 'Juni 2023',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'kimia-n-papan',
                label: 'Catatan Perhitungan Nitrit (NaNO₂), Nitrat (KNO₃) & Amoniak (NH₄Cl)',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230608-WA0014_a6c718f3.jpg',
              },
            ],
          },
        ],
      },
      { code: 'LNK1107', name: 'Ilmu Tanah', sks: 3 },
      { code: 'LNK1108', name: 'Mikrobiologi Lingkungan', sks: 3 },
      { code: 'LNK1110', name: 'Ilmu Lingkungan', sks: 3 },
      { code: 'LNK1111', name: 'Gambar Teknik Lingkungan', sks: 3 },
    ],
  },
  {
    semester: 3,
    termLabel: '2023/2024 Ganjil',
    courses: [
      { code: 'LNK1201', name: 'Analisis Sosial Budaya', sks: 2 },
      { code: 'LNK1204', name: 'Bioindikator', sks: 2 },
      { code: 'LNK1206', name: 'Manajemen Persampahan', sks: 2 },
      { code: 'LNK1203', name: 'Etika Profesi Lingkungan', sks: 2 },
      { code: 'LNK1202', name: 'Hidrologi', sks: 3 },
      {
        code: 'LNK1205',
        name: 'Konservasi Sumberdaya Alam dan Lingkungan',
        sks: 3,
        focus: 'Proyek gerakan konservasi air (GEVATIRTHA) di Bogor.',
        linkedProjectId: 'proj-gevatirtha',
      },
      { code: 'TPL1101', name: 'Berpikir Komputasional', sks: 3 },
    ],
  },
  {
    semester: 4,
    termLabel: '2023/2024 Genap',
    courses: [
      { code: 'LNK1207', name: 'Manajemen Sumberdaya Manusia Lingkungan', sks: 3 },
      { code: 'LNK1208', name: 'Sistem Informasi Geografis Lingkungan', sks: 3 },
      { code: 'LNK1209', name: 'Satuan Operasi dan Proses Lingkungan', sks: 3 },
      { code: 'LNK1210', name: 'Sistem Pengolahan dan Distribusi Air', sks: 3 },
      {
        code: 'LNK1211',
        name: 'Bioremediasi',
        sks: 3,
        focus: 'Inovasi reaktor fitofiltrasi limbah cair pabrik tahu.',
        linkedProjectId: 'proj-bioremediasi-tahu',
      },
      { code: 'LNK1212', name: 'Kualitas Udara', sks: 3 },
    ],
  },
  {
    semester: 5,
    termLabel: '2024/2025 Ganjil',
    courses: [
      { code: 'LNK1301', name: 'Pengantar Buangan Industri', sks: 2 },
      {
        code: 'LNK1307',
        name: 'Praktik Kerja Lingkungan',
        sks: 3,
        focus: 'Magang HSSE di PT PLN (Persero) UPT Kota Bogor.',
        linkedExperienceId: 'exp-pln-bogor',
      },
      { code: 'LNK1302', name: 'Sanitasi dan Toksikologi Lingkungan', sks: 3 },
      { code: 'LNK1303', name: 'Perlindungan Tanah dan Air', sks: 3 },
      { code: 'LNK1304', name: 'Analisis Dampak Lingkungan (AMDAL)', sks: 3 },
      { code: 'LNK1305', name: 'Sistem Manajemen K3', sks: 3 },
      { code: 'LNK1306', name: 'Audit Lingkungan', sks: 3 },
    ],
  },
  {
    semester: 6,
    termLabel: '2024/2025 Genap',
    courses: [
      { code: 'LNK1310', name: 'Metode Riset Terapan dan Teknik Pelaporan', sks: 2 },
      { code: 'LNK1308', name: 'Perencanaan Bangunan Pengolahan Air Buangan', sks: 3 },
      { code: 'LNK1309', name: 'Teknologi Pengolahan Limbah Industri', sks: 3 },
      { code: 'LNK1311', name: 'Teknologi Pengolahan Sampah', sks: 3 },
      { code: 'LNK1312', name: 'Perencanaan Bangunan Pengolahan Air Minum', sks: 3 },
      { code: 'LNK1313', name: 'Sistem Drainase', sks: 3 },
      { code: 'MAB1108', name: 'Kewirausahaan', sks: 3 },
    ],
  },
  {
    semester: 7,
    termLabel: '2025/2026 Ganjil',
    courses: [
      {
        code: 'IPB20A–LNK1403',
        name: 'Magang Lingkungan, Proyek Integratif, Pemecahan Masalah & Etika Profesional',
        sks: 24,
        focus: 'Magang operasional IPA di PT Tirta Asasta Depok.',
        linkedExperienceId: 'exp-tirta-asasta',
      },
    ],
  },
  {
    semester: 8,
    termLabel: '2025/2026 Genap',
    courses: [
      {
        code: 'SVI1401–SVI1403',
        name: 'Kolokium, Seminar & Proyek Akhir',
        sks: 8,
        focus: 'Pemetaan kerentanan longsor (QGIS) Kel. Mulyaharja.',
        linkedProjectId: 'proj-ta-longsor',
      },
    ],
  },
];

const COURSEWORK_EN: SemesterCoursework[] = [
  {
    semester: 1,
    termLabel: '2022/2023 Odd',
    courses: [
      {
        code: 'LNK1102',
        name: 'Environmental Policy & Law',
        sks: 2,
        focus: 'Environmental law, B3 waste, wildlife & PROPER studies.',
        documents: [
          {
            id: 'khl-limbah-b3',
            title: 'Hazardous Waste (B3) Legal Sanctions & Controls (UU PPLH)',
            subtitle: 'Law No. 32/2009 · Kep-05 & Kep-01/Bapedal/09/1995',
            category: 'Hazardous Waste Regulation',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary:
              'Examined corporate criminal liability, mandatory environmental function restoration, and technical hazardous waste (B3) control stages from waste reduction to transport.',
            highlights: [
              'Article 1(32) Law No. 32/2009 & Article 119(b) UU PPLH on corporate criminal accountability and environmental restoration cost obligations.',
              'Article 54(1)–(2) UU PPLH requiring pollution source cessation, remediation, rehabilitation, and restoration.',
              'Technical B3 controls: raw material reduction, packaging & labeling (Kep-05/Bapedal/09/1995), storage (Kep-01/Bapedal/09/1995), and transport manifests.',
            ],
            proofSnapshots: [
              {
                id: 'khl-b3-s1',
                label: 'Corporate Criminal Liability & Restoration Costs',
                caption:
                  'Article 1(32) of Law No. 32/2009 on corporate prosecution and Article 119(b) UU PPLH mandating environmental restoration costs.',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/khl_b3_s1_sanksi.png',
              },
              {
                id: 'khl-b3-s2',
                label: 'Environmental Restoration Mandate (Article 54)',
                caption:
                  'Article 54(1) and (2) UU PPLH governing source cessation, pollutant cleanup, remediation, rehabilitation, and ecosystem restoration.',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/khl_b3_s2_pemulihan.png',
              },
              {
                id: 'khl-b3-s3',
                label: 'Hazardous Waste (B3) Control Measures',
                caption:
                  'Four B3 management controls: waste reduction, hazard packaging & labeling (Kep-05/Bapedal/09/1995), compliant storage (Kep-01/Bapedal/09/1995), and transport compliance.',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/khl_b3_s3_pengendalian.png',
              },
            ],
          },
          {
            id: 'khl-satwa-liar',
            title: 'Wildlife Protection Enforcement & Anti-Poaching Mitigation',
            subtitle: 'Articles 40, 21 & 33 Sanctions · KSDA & WWF Strategies',
            category: 'Wildlife Conservation Law',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary:
              'Analyzed criminal penalties for illegal wildlife poaching and trade alongside multi-stakeholder prevention strategies combining KSDA rangers, WWF, law enforcement, and customary sanctions.',
            highlights: [
              'Article 40 penalties: up to 5 years imprisonment and IDR 100M fine for intentional poaching/trade; up to 1 year and IDR 50M fine for negligence.',
              'Stage 1 prevention: community outreach, expanded forest guard posts, and integrated KSDA legal enforcement.',
              'Stages 2–3 prevention: protected wildlife sanctuaries, forest patrols (WWF Central Sumatra), warning signage at Sentajo forest, and customary sanctions.',
            ],
            proofSnapshots: [
              {
                id: 'khl-satwa-s1',
                label: 'Sanctions for Poaching & Illegal Wildlife Trade',
                caption:
                  'Summary of Articles 40, 21(1)–(2), and 33(3) criminal penalties for intentional and negligent wildlife protection violations.',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/khl_satwa_s1_sanksi.png',
              },
              {
                id: 'khl-satwa-s2',
                label: 'Prevention & Control (First Strategy)',
                caption:
                  'Community education, additional forest ranger guard posts, and coordinated enforcement against poachers and traders (KSDA Region I).',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/khl_satwa_s2_pencegahan1.png',
              },
              {
                id: 'khl-satwa-s3',
                label: 'Prevention & Control (Second & Third Strategies)',
                caption:
                  'Establishing endangered wildlife protection zones, ranger patrols (WWF Central Sumatra), Sentajo forest warning boards, and customary enforcement.',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/khl_satwa_s3_pencegahan2.png',
              },
            ],
          },
          {
            id: 'khl-tumpahan-minyak',
            title: 'Legal Violation Case Study: Java Sea Oil Spill (Karawang)',
            subtitle: 'Karawang Coast · Perpres 109/2006, Permen LH 7/2014 & UU PPLH',
            category: 'Marine Pollution Case Study',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary:
              'Evaluated five environmental regulatory violations in the Karawang Java Sea oil spill incident, spanning strict liability, damage valuation fairness, and emergency health response.',
            highlights: [
              'Article 11 Presidential Reg. 109/2006 & Article 88 UU PPLH on strict liability for oil spill community damages and B3 operations.',
              'Ministerial Reg. LH No. 7/2014 on environmental loss calculation and fair compensation for fishpond farmers, salt farmers, fishers, and coastal communities.',
              'Articles 53 & 23(1) UU PPLH mandating area isolation, pollution source termination, and public health screening for exposed residents.',
            ],
            proofSnapshots: [
              {
                id: 'khl-migas-s1',
                label: 'Violations 1–2: Perpres 109/2006 & Article 88 UU PPLH',
                caption:
                  'Legal assessment of Article 11 Perpres 109/2006 on oil spill damages and Article 88 UU PPLH on hazardous waste liability.',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/khl_migas_s1_pelanggaran12.png',
              },
              {
                id: 'khl-migas-s2',
                label: 'Violation 3: Ministerial Reg. LH No. 7/2014',
                caption:
                  'Evaluation of environmental loss assessment and compensation equity for Karawang coastal livelihoods (aquaculture, salt farming, fishing, tourism).',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/khl_migas_s2_pelanggaran3.png',
              },
              {
                id: 'khl-migas-s3',
                label: 'Violations 4–5: Articles 53 & 23(1) UU PPLH',
                caption:
                  'Emergency response obligations including site isolation, source containment, and medical screening for residents exposed to crude oil.',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/khl_migas_s3_pelanggaran45.png',
              },
            ],
          },
          {
            id: 'khl-proper-klhk',
            title: 'Corporate Environmental Performance Rating Study (PROPER KLHK)',
            subtitle: 'KLHK · PROKASIH–PROPER History & Gold to Black Tiers',
            category: 'Environmental Compliance Instrument',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary:
              'Reviewed the institutional evolution of Indonesia’s PROPER program since PROKASIH 1989 and its five-tier corporate compliance framework from Gold to Black.',
            highlights: [
              'Milestones: PROKASIH 1989 (Ministerial Decree No. 35/1995), PROPER launch in 1995, and the 1996 Zero Emission Award from UNU Tokyo.',
              'Beyond Compliance tiers: PROPER Gold (continuous community development) and PROPER Green (biodiversity, EMS, 3R solid/B3 waste, emission & energy efficiency).',
              'Compliance tiers: PROPER Blue (full regulatory compliance), Red (partial compliance), and Black (environmental harm & permit revocation risk).',
            ],
            proofSnapshots: [
              {
                id: 'khl-proper-s1',
                label: 'History of PROPER & PROKASIH (1989–1996)',
                caption:
                  'Timeline from PROKASIH 1989 and Ministerial Decree No. 35/1995 to PROPER 1995 and the UNU Tokyo Zero Emission Award in 1996.',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/khl_proper_s1_sejarah.png',
              },
              {
                id: 'khl-proper-s2',
                label: 'PROPER Tiers 01–02 (Gold & Green)',
                caption:
                  'Beyond-compliance criteria for PROPER Gold and Green covering biodiversity, EMS, 3R solid & B3 waste, water/emission reduction, and energy efficiency.',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/khl_proper_s2_emas_hijau.png',
              },
              {
                id: 'khl-proper-s3',
                label: 'PROPER Tiers 03–05 (Blue, Red & Black)',
                caption:
                  'Distinctions across PROPER Blue (full KLHK compliance), Red (partial compliance), and Black (environmental damage & permit revocation risk).',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/khl_proper_s3_biru_merah_hitam.png',
              },
            ],
          },
        ],
      },
      {
        code: 'LNK1104',
        name: 'Environmental Instrumentation',
        sks: 2,
        focus: 'Noise, salinity–EC & spectrophotometry lab practice.',
        documents: [
          {
            id: 'inst-salinitas-dhl',
            title: 'Salinity & Electrical Conductivity (EC) Laboratory Practice',
            subtitle: 'IPB Vocational Lab · Eutech CON 510, Refractometer & Graduated Pipette',
            category: 'Water Quality Lab',
            date: 'Sep 2022',
            pages: 4,
            src: '',
            downloadName: '',
            summary:
              'Operated a benchtop Conductivity/TDS Meter (Eutech Instruments CON 510) and optical refractometer to analyze electrical conductivity and salinity across water and wastewater dilutions, followed by calibration curve plotting.',
            highlights: [
              'Measured wastewater sample conductivity/TDS with the Eutech CON 510 probe and logged temperature-compensated readings in Table 27.',
              'Determined sample salinity (ppt) using a handheld optical refractometer and prepared serial dilutions with a 10 mL graduated pipette.',
              'Plotted the Salinity (0–35 ppt) vs. Conductivity (×1000 µmhos/cm) curve referenced to 0.01 M KCl standard (1413 µmhos/cm).',
            ],
            proofSnapshots: [
              {
                id: 'inst-con510',
                label: 'Conductivity Testing with Eutech CON 510',
                caption:
                  'Benchtop Eutech Instruments CON 510 Conductivity/TDS Meter (IPB Vocational Lab) with probe immersed in a wastewater beaker sample.',
                pageRef: 'Photo 1 / 4',
                imageSrc: '/assets/aistudio/IMG-20220926-WA0024_ca532a26.jpg',
              },
              {
                id: 'inst-refraktometer',
                label: 'Handheld Optical Refractometer / Salinometer',
                caption:
                  'Optical refractometer used in the environmental instrumentation lab for rapid salinity determination.',
                pageRef: 'Photo 2 / 4',
                imageSrc: '/assets/aistudio/IMG-20220926-WA0025_93ba8028.jpg',
              },
              {
                id: 'inst-pipet-tabel',
                label: '10 mL Pipette Preparation & Table 27 Logging',
                caption:
                  'Sample handling with a 10 mL graduated pipette and bulb filler alongside Eutech CON 510 readings (884 µS, 27.7 °C) and Table 27 data sheets.',
                pageRef: 'Photo 3 / 4',
                imageSrc: '/assets/aistudio/IMG-20220926-WA0027_c5fa49aa.jpg',
              },
              {
                id: 'inst-kurva-dhl',
                label: 'Salinity vs. Conductivity Calibration Curve',
                caption:
                  'Hand-plotted lab curve correlating Salinity and Conductivity (×1000 µmhos/cm) referenced against 0.01 M KCl = 1413 µmhos/cm.',
                pageRef: 'Photo 4 / 4',
                imageSrc: '/assets/aistudio/IMG-20220926-WA0016_7e810db3.jpg',
              },
            ],
          },
          {
            id: 'inst-kebisingan-slm',
            title: 'Ambient Environmental Noise Measurement (Sound Level Meter)',
            subtitle: 'Field Monitoring · Lutron SL-4001 (50.4 dB Reading)',
            category: 'Acoustic Monitoring Lab',
            date: 'Sep 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary:
              'Conducted outdoor ambient noise level monitoring using a Lutron SL-4001 Sound Level Meter with A-frequency weighting to evaluate residential/campus acoustic conditions.',
            highlights: [
              'Configured measurement range, A-weighting, and response mode on the Lutron SL-4001 meter.',
              'Recorded stable outdoor noise levels at 50.4 dB following standard microphone positioning.',
            ],
            proofSnapshots: [
              {
                id: 'inst-slm-lapangan',
                label: 'Lutron SL-4001 Sound Level Meter (50.4 dB)',
                caption:
                  'Direct outdoor ambient noise measurement using the Lutron SL-4001 showing a steady 50.4 dB reading.',
                pageRef: 'Photo 1 / 1',
                imageSrc: '/assets/aistudio/IMG-20220905-WA0071_d5f056d7.jpg',
              },
            ],
          },
          {
            id: 'inst-spektrofotometri',
            title: 'Spectrophotometry Lab Report (Maximum Wavelength λ Scan)',
            subtitle: 'Chapter IV Results · 5 nm & 1 nm Interval Absorbance Tables',
            category: 'Lab Report',
            date: '2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary:
              'Determined the optimal absorption wavelength (λ max) of a test solution via spectrophotometer scanning across 500–570 nm (5 nm step) followed by fine verification across 545–559 nm (1 nm step).',
            highlights: [
              'Coarse 5 nm scan (500–570 nm) identified the peak absorbance of 0.395 at 550 nm.',
              'Fine 1 nm scan (545–559 nm) confirmed a stable peak plateau of 0.394 absorbance across 547–552 nm.',
            ],
            proofSnapshots: [
              {
                id: 'inst-spektro-p8',
                label: 'Chapter IV: λ-Max Absorbance Tables (5 nm & 1 nm)',
                caption:
                  'Official IPB Vocational School lab report page showing λ-max absorbance observation tables at 5 nm (500–570 nm) and 1 nm (545–559 nm) intervals.',
                pageRef: 'Page 8',
                imageSrc: '/assets/aistudio/inst_spektro_bab4_hasil.png',
              },
            ],
          },
        ],
      },
      { code: 'SVI1109', name: 'Indonesian Language', sks: 2 },
      {
        code: 'SVI1110',
        name: 'English Language',
        sks: 2,
        focus: 'English class sessions, grammar structure & exercises.',
        documents: [
          {
            id: 'eng-kelas',
            title: 'English Class Session Documentation',
            subtitle: 'IPB Vocational School',
            category: 'Class Documentation',
            date: 'Nov 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eng-foto-kelas',
                label: 'English Class Group Photo',
                caption: '',
                pageRef: 'Photo 1 / 1',
                imageSrc: '/assets/aistudio/IMG-20221130-WA0012_05fc4f13.jpg',
              },
            ],
          },
          {
            id: 'eng-basic-info',
            title: 'Self Introduction & Basic Information',
            subtitle: 'English Presentation Slides',
            category: 'Course Slides',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eng-s4',
                label: 'Self Introduction',
                caption: '',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/eng_s4_self_intro.png',
              },
              {
                id: 'eng-s5',
                label: 'Asking & Answering Basic Information (Yes/No Question)',
                caption: '',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/eng_s5_yesno.png',
              },
              {
                id: 'eng-s6',
                label: 'Asking & Answering Basic Information (WH Question)',
                caption: '',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/eng_s6_wh_question.png',
              },
            ],
          },
          {
            id: 'eng-structure',
            title: 'Structure & Grammar Exercises',
            subtitle: 'Grammar Structure & Practice Questions',
            category: 'Structure Exercises',
            date: '2022',
            pages: 3,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eng-s1',
                label: 'Structure Overview (Tenses, Passive Voice & Sub Clauses)',
                caption: '',
                pageRef: 'Slide 1 / 3',
                imageSrc: '/assets/aistudio/eng_s1_structure.png',
              },
              {
                id: 'eng-s2',
                label: 'Structure Exercise (No. 1–5)',
                caption: '',
                pageRef: 'Slide 2 / 3',
                imageSrc: '/assets/aistudio/eng_s2_exercise1.png',
              },
              {
                id: 'eng-s3',
                label: 'Structure Exercise (No. 6–10)',
                caption: '',
                pageRef: 'Slide 3 / 3',
                imageSrc: '/assets/aistudio/eng_s3_exercise2.png',
              },
            ],
          },
        ],
      },
      { code: 'LNK1101', name: 'Environmental Mathematics', sks: 3 },
      {
        code: 'LNK1103',
        name: 'Ecology',
        sks: 3,
        focus: 'Vegetation analysis, succession, allelopathy, plankton & insect labs.',
        linkedProjectId: 'proj-ekologi-vegetasi',
        documents: [
          {
            id: 'eko-suksesi',
            title: 'Ecological Succession Practicum',
            subtitle: 'Succession Observation Plot',
            category: 'Field Lab',
            date: 'Nov 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-suksesi-foto',
                label: 'Ecological Succession Observation Plot',
                caption: '',
                pageRef: 'Photo 1 / 5',
                imageSrc: '/assets/aistudio/IMG-20221111-WA0005_94009042.jpg',
              },
            ],
          },
          {
            id: 'eko-vegetasi',
            title: 'Vegetation Analysis Practicum',
            subtitle: 'Field Tally Sheet',
            category: 'Field Lab',
            date: 'Nov 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-vegetasi-foto',
                label: 'Vegetation Analysis Field Tally Sheet',
                caption: '',
                pageRef: 'Photo 2 / 5',
                imageSrc: '/assets/aistudio/IMG-20221127-WA0085_036bdf5f.jpg',
              },
            ],
          },
          {
            id: 'eko-alelopati',
            title: 'Allelopathy Germination Bioassay Practicum',
            subtitle: 'Petri Dish Observation',
            category: 'Laboratory',
            date: 'Oct 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-alelopati-foto',
                label: 'Petri Dish Allelopathy Germination Assay',
                caption: '',
                pageRef: 'Photo 3 / 5',
                imageSrc: '/assets/aistudio/IMG-20221003-WA0032_ed0b81f4.jpg',
              },
            ],
          },
          {
            id: 'eko-serangga',
            title: 'Insect Species Diversity Practicum',
            subtitle: 'Shannon-Wiener Diversity Index',
            category: 'Field Lab',
            date: 'Sep 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-serangga-foto',
                label: 'Insect Diversity Index Calculation (Shannon-Wiener)',
                caption: '',
                pageRef: 'Photo 4 / 5',
                imageSrc: '/assets/aistudio/IMG-20220923-WA0009_e60718fd.jpg',
              },
            ],
          },
          {
            id: 'eko-plankton',
            title: 'Plankton Microscopy Practicum',
            subtitle: 'Microscopic Identification',
            category: 'Laboratory',
            date: 'Sep 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'eko-plankton-foto',
                label: 'Microscopic Plankton Observation',
                caption: '',
                pageRef: 'Photo 5 / 5',
                imageSrc: '/assets/aistudio/IMG-20220908-WA0042_ed9c761a.jpg',
              },
            ],
          },
        ],
      },
      { code: 'SVI1101', name: 'Islamic Religious Education', sks: 3 },
      {
        code: 'SVI1113',
        name: 'Physics',
        sks: 3,
        focus: 'Vernier caliper measurement & thin-lens optical data processing labs.',
        documents: [
          {
            id: 'fis-optik',
            title: 'Focal Length Optical Data Processing',
            subtitle: 'Chapter IV Data Processing',
            category: 'Laboratory',
            date: 'Nov 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'fis-optik-foto',
                label: "Chapter IV: Focal Length Optical Data Processing (1/f = 1/s + 1/s')",
                caption: '',
                pageRef: 'Doc 1 / 2',
                imageSrc: '/assets/aistudio/fisika_optik_pengolahan_data.png',
              },
            ],
          },
          {
            id: 'fis-jangka-sorong',
            title: 'Vernier Caliper Measurement & Block Volume Lab',
            subtitle: 'Lab Data & Calculation Sheet',
            category: 'Laboratory',
            date: 'Aug 2022',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'fis-jangka-sorong-foto',
                label: 'Vernier Caliper Measurement & Volume Calculation Sheet',
                caption: '',
                pageRef: 'Doc 2 / 2',
                imageSrc: '/assets/aistudio/IMG-20220822-WA0015_1ffefad7.jpg',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    semester: 2,
    termLabel: '2022/2023 Even',
    courses: [
      { code: 'SVI1107', name: 'Pancasila Education', sks: 1 },
      {
        code: 'LNK1105',
        name: 'Corporate Social Responsibility (CSR)',
        sks: 2,
        focus: 'CSR stakeholder survey, questionnaire & Minerba study.',
        documents: [
          {
            id: 'csr-esteh-analisis',
            title: 'CSR Analysis on PT. Esteh Indonesia (Tegal Gundil)',
            subtitle: 'Tegal Gundil, North Bogor · 30-Respondent Field Survey',
            category: 'Case Study & Survey Report',
            date: 'May 2023',
            pages: 16,
            src: '/assets/aistudio/CSR_pdf_20230531_231723_0000_d09daf71.pdf',
            downloadName: 'Analisis_CSR_PT_Esteh_Indonesia_Tegal_Gundil.pdf',
            summary:
              'Conducted field observations, stakeholder interviews, and community perception surveys examining PT. Esteh Indonesia CSR implementation in Tegal Gundil, North Bogor.',
            highlights: [
              'Mapped roles and relationships across key stakeholders (owner/management, employees, sub-district officials, and nearby residents).',
              'Collected primary field data through direct interviews and structured questionnaires across 30 community respondents.',
              'Evaluated CSR alignment with local community needs and formulated practical program improvement recommendations.',
            ],
            proofSnapshots: [
              {
                id: 'esteh-p15',
                label: 'Field Interview Documentation',
                caption:
                  'Direct photographic evidence of field interviews with local residents, Tegal Gundil sub-district officials, and PT. Esteh Indonesia outlet staff.',
                pageRef: 'Page 15 / 16',
                imageSrc: '/assets/aistudio/csr_esteh_p15_dokumentasi.jpg',
              },
              {
                id: 'esteh-p8',
                label: 'Stakeholder Relationship Map',
                caption:
                  'Stakeholder mapping diagram connecting Owner, Employees, Sub-district Secretary, and Local Community.',
                pageRef: 'Page 8 / 16',
                imageSrc: '/assets/aistudio/csr_esteh_p8_stakeholder.jpg',
              },
              {
                id: 'esteh-p9',
                label: 'Survey Summary Charts',
                caption:
                  'Excerpt of field interview charts illustrating company reputation, community involvement, and stakeholder collaboration.',
                pageRef: 'Page 9 / 16',
                imageSrc: '/assets/aistudio/csr_esteh_p9_survei.jpg',
              },
              {
                id: 'esteh-p1',
                label: 'Case Study Report Cover',
                caption:
                  'Official IPB Vocational School CSR case study title slide for PT. Esteh Indonesia in Tegal Gundil.',
                pageRef: 'Page 1 / 16',
                imageSrc: '/assets/aistudio/csr_esteh_p1_cover.jpg',
              },
            ],
          },
          {
            id: 'csr-esteh-kuesioner',
            title: 'Stakeholder Analysis & CSR Role Questionnaire',
            subtitle: 'Tegal Gundil, North Bogor · 2-Part Survey Instrument',
            category: 'Field Survey Instrument',
            date: 'May 2023',
            pages: 2,
            src: '/assets/aistudio/CSR_kuesioner_fix_305972e2.pdf',
            downloadName: 'Kuesioner_Analisis_Stakeholder_Peran_CSR_Tegal_Gundil.pdf',
            summary:
              'Designed a two-part field survey instrument to assess CSR literacy, resident engagement, and perceived corporate CSR role in Tegal Gundil.',
            highlights: [
              'Authored the Stakeholder Analysis section containing 10 structured questions on CSR awareness, social-environmental impact, and stakeholder collaboration.',
              'Authored the Corporate CSR Role section with 7 Likert-scale indicators paired with qualitative justification prompts.',
            ],
            proofSnapshots: [
              {
                id: 'kuesioner-p1',
                label: 'Stakeholder Analysis Questionnaire Excerpt',
                caption:
                  'Top excerpt of the Tegal Gundil survey instrument showing respondent profile fields and opening structured questions.',
                pageRef: 'Page 1 / 2',
                pdfPage: 1,
                cropTopRatio: 0.62,
              },
              {
                id: 'kuesioner-p2',
                label: 'Likert-Scale Corporate CSR Matrix Excerpt',
                caption:
                  'Excerpt of Part 2 showing the Likert-scale rating table (SS/S/TS/STS) and justification fields evaluating CSR role.',
                pageRef: 'Page 2 / 2',
                pdfPage: 2,
                cropTopRatio: 0.68,
              },
            ],
          },
          {
            id: 'csr-minerba-regulasi',
            title: 'Mining Sector (Minerba) CSR Regulatory & Implementation Study',
            subtitle: 'Mining Legal Framework & 4-Company CSR Benchmark',
            category: 'Regulatory & Benchmark Study',
            date: 'Feb 2023',
            pages: 12,
            src: '/assets/aistudio/CSR_pdf_20230209_165124_0000_d93f773c.pdf',
            downloadName: 'Kajian_Regulasi_Implementasi_CSR_Pertambangan_Minerba.pdf',
            summary:
              'Reviewed Indonesian mineral and coal mining CSR regulations and benchmarked environmental, economic, and social CSR programs across four major mining companies.',
            highlights: [
              'Analyzed Indonesian mining CSR/TJSL legal foundations (Law No. 4/2009 Minerba, SOE Reg. PER-05/MBU/04/2021, Social Affairs Reg. No. 9/2020, Gov. Reg. No. 22/2021 PPLH, and Gov. Reg. No. 47/2012).',
              'Benchmarked environmental, community economic, and social CSR initiatives across PT Timah Tbk, PT Bukit Asam Tbk, BRMS, and PT Adaro.',
            ],
            proofSnapshots: [
              {
                id: 'minerba-p3',
                label: 'Mining Law Legal Framework',
                caption:
                  'Regulatory review slide covering Indonesian Law No. 4/2009 Article 108(1) & Article 1(28) on community empowerment obligations.',
                pageRef: 'Page 3 / 12',
                imageSrc: '/assets/aistudio/csr_minerba_p3_regulasi.jpg',
              },
              {
                id: 'minerba-p8',
                label: 'Mining CSR Benchmark Slide',
                caption:
                  'Case study excerpt reviewing PT Adaro environmental management and community economic empowerment initiatives.',
                pageRef: 'Page 8 / 12',
                imageSrc: '/assets/aistudio/csr_minerba_p8_studi_kasus.jpg',
              },
              {
                id: 'minerba-p1',
                label: 'Minerba Study Cover',
                caption:
                  'Group 3 presentation cover for the mineral and coal mining CSR regulation and implementation study.',
                pageRef: 'Page 1 / 12',
                imageSrc: '/assets/aistudio/csr_minerba_p1_cover.jpg',
              },
            ],
          },
        ],
      },
      {
        code: 'LNK1109',
        name: 'Environmental Economics',
        sks: 2,
        focus: 'SMK Wikrama air quality & Bogor Zoological Museum studies.',
        documents: [
          {
            id: 'ekoling-udara',
            title: 'Indoor Air Quality Study — SMK Wikrama Bogor',
            subtitle: 'Chapter III Report & Presentation Slides',
            category: 'Field Study',
            date: '2023',
            pages: 3,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'ekoling-udara-bab3',
                label: 'Chapter III: Air Quality Results & Discussion',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_udara_bab3.png',
              },
              {
                id: 'ekoling-udara-hasil',
                label: 'Air Quality Observation Results Slide',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_udara_hasil.png',
              },
              {
                id: 'ekoling-udara-faktor',
                label: 'Air Quality Factors Slide',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_udara_faktor.png',
              },
            ],
          },
          {
            id: 'ekoling-zoologi',
            title: 'Bogor Zoological Museum Value & Opportunities Study',
            subtitle: 'Presentation Slides',
            category: 'Presentation',
            date: '2023',
            pages: 2,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'ekoling-zoologi-manfaat',
                label: 'Purpose & Benefits of Bogor Zoological Museum',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_zoologi_manfaat.png',
              },
              {
                id: 'ekoling-zoologi-tantangan',
                label: 'Future Challenges & Opportunities Slide',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/ekoling_zoologi_tantangan.png',
              },
            ],
          },
        ],
      },
      { code: 'SVI1108', name: 'Civic Education', sks: 2 },
      {
        code: 'LNK1106',
        name: 'Basic Environmental Chemistry',
        sks: 3,
        focus: 'Water chemistry labs (pH, EC, TS/TSS/TDS, turbidity, Fe, nitrite–nitrate–ammonia).',
        documents: [
          {
            id: 'kimia-ts-tds-parameter',
            title: 'Physico-Chemical Water Parameters Lab (pH, Temp, EC, TS, TSS & TDS)',
            subtitle: 'Lab Data Sheet & Calculations',
            category: 'Lab Work',
            date: 'May 2023',
            pages: 2,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'kimia-ts-tss-tds-tabel',
                label: 'TS, TSS & TDS Measurement Data Table',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230425-WA0009_2daa66f5.jpg',
              },
              {
                id: 'kimia-lampiran-parameter',
                label: 'pH, Temperature, EC, TS, TSS & TDS Calculations',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230506-WA0018_7bfa3b5f.jpg',
              },
            ],
          },
          {
            id: 'kimia-kekeruhan',
            title: 'Water Turbidity Analysis Lab (NTU Standard Curve)',
            subtitle: '100 mL Standard Curve Graph',
            category: 'Lab Work',
            date: 'May 2023',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'kimia-kekeruhan-grafik',
                label: 'Turbidity (NTU) 100 mL Standard Curve Graph',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230505-WA0034_ecb87f68.jpg',
              },
            ],
          },
          {
            id: 'kimia-kadar-besi',
            title: 'Iron (Fe) Concentration Analysis Lab',
            subtitle: 'Calibration Curve & Water Sample Calculations',
            category: 'Lab Work',
            date: 'May 2023',
            pages: 2,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'kimia-fe-kurva',
                label: 'Iron (Fe) Standard Calibration Curve Chart',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230519-WA0013_88f1e3db.jpg',
              },
              {
                id: 'kimia-fe-perhitungan',
                label: 'Iron (Fe) Concentration Table & Calculations (Lodaya, Artzimar & Bantarjati)',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230525-WA0033_15a2b56c.jpg',
              },
            ],
          },
          {
            id: 'kimia-nitrit-nitrat-amoniak',
            title: 'Nitrite, Nitrate & Ammonia Analysis Lab',
            subtitle: 'Sample Concentration Calculation Notes',
            category: 'Lab Work',
            date: 'June 2023',
            pages: 1,
            src: '',
            downloadName: '',
            summary: '',
            highlights: [],
            proofSnapshots: [
              {
                id: 'kimia-n-papan',
                label: 'Nitrite (NaNO₂), Nitrate (KNO₃) & Ammonia (NH₄Cl) Calculation Notes',
                caption: '',
                pageRef: '',
                imageSrc: '/assets/aistudio/IMG-20230608-WA0014_a6c718f3.jpg',
              },
            ],
          },
        ],
      },
      { code: 'LNK1107', name: 'Soil Science', sks: 3 },
      { code: 'LNK1108', name: 'Environmental Microbiology', sks: 3 },
      { code: 'LNK1110', name: 'Environmental Science', sks: 3 },
      { code: 'LNK1111', name: 'Environmental Engineering Drawing', sks: 3 },
    ],
  },
  {
    semester: 3,
    termLabel: '2023/2024 Odd',
    courses: [
      { code: 'LNK1201', name: 'Socio-Cultural Analysis', sks: 2 },
      { code: 'LNK1204', name: 'Bioindicators', sks: 2 },
      { code: 'LNK1206', name: 'Solid Waste Management', sks: 2 },
      { code: 'LNK1203', name: 'Environmental Professional Ethics', sks: 2 },
      { code: 'LNK1202', name: 'Hydrology', sks: 3 },
      {
        code: 'LNK1205',
        name: 'Natural Resource & Environmental Conservation',
        sks: 3,
        focus: 'Water conservation community action (GEVATIRTHA).',
        linkedProjectId: 'proj-gevatirtha',
      },
      { code: 'TPL1101', name: 'Computational Thinking', sks: 3 },
    ],
  },
  {
    semester: 4,
    termLabel: '2023/2024 Even',
    courses: [
      { code: 'LNK1207', name: 'Environmental Human Resource Management', sks: 3 },
      { code: 'LNK1208', name: 'Environmental Geographic Information Systems (GIS)', sks: 3 },
      { code: 'LNK1209', name: 'Environmental Unit Operations & Processes', sks: 3 },
      { code: 'LNK1210', name: 'Water Treatment & Distribution Systems', sks: 3 },
      {
        code: 'LNK1211',
        name: 'Bioremediation',
        sks: 3,
        focus: 'Phytofiltration reactor innovation for tofu wastewater.',
        linkedProjectId: 'proj-bioremediasi-tahu',
      },
      { code: 'LNK1212', name: 'Air Quality', sks: 3 },
    ],
  },
  {
    semester: 5,
    termLabel: '2024/2025 Odd',
    courses: [
      { code: 'LNK1301', name: 'Introduction to Industrial Wastes', sks: 2 },
      {
        code: 'LNK1307',
        name: 'Environmental Field Work Practice',
        sks: 3,
        focus: 'HSSE internship at PT PLN (Persero) UPT Kota Bogor.',
        linkedExperienceId: 'exp-pln-bogor',
      },
      { code: 'LNK1302', name: 'Environmental Sanitation & Toxicology', sks: 3 },
      { code: 'LNK1303', name: 'Soil & Water Conservation Engineering', sks: 3 },
      { code: 'LNK1304', name: 'Environmental Impact Assessment (AMDAL)', sks: 3 },
      { code: 'LNK1305', name: 'OHS Management Systems (K3)', sks: 3 },
      { code: 'LNK1306', name: 'Environmental Auditing', sks: 3 },
    ],
  },
  {
    semester: 6,
    termLabel: '2024/2025 Even',
    courses: [
      { code: 'LNK1310', name: 'Applied Research Methods & Technical Reporting', sks: 2 },
      { code: 'LNK1308', name: 'Wastewater Treatment Plant Design', sks: 3 },
      { code: 'LNK1309', name: 'Industrial Waste Treatment Technology', sks: 3 },
      { code: 'LNK1311', name: 'Solid Waste Treatment Technology', sks: 3 },
      { code: 'LNK1312', name: 'Drinking Water Treatment Plant Design', sks: 3 },
      { code: 'LNK1313', name: 'Drainage Systems', sks: 3 },
      { code: 'MAB1108', name: 'Entrepreneurship', sks: 3 },
    ],
  },
  {
    semester: 7,
    termLabel: '2025/2026 Odd',
    courses: [
      {
        code: 'IPB20A–LNK1403',
        name: 'Environmental Internship, Integrative Project, Complex Problem Solving & Professional Ethics',
        sks: 24,
        focus: 'Water treatment internship at PT Tirta Asasta Depok.',
        linkedExperienceId: 'exp-tirta-asasta',
      },
    ],
  },
  {
    semester: 8,
    termLabel: '2025/2026 Even',
    courses: [
      {
        code: 'SVI1401–SVI1403',
        name: 'Colloquium, Seminar & Final Capstone Project',
        sks: 8,
        focus: 'Landslide susceptibility mapping (QGIS) in Mulyaharja.',
        linkedProjectId: 'proj-ta-longsor',
      },
    ],
  },
];

export function getCourseworkByLanguage(lang: Language): SemesterCoursework[] {
  return lang === 'en' ? COURSEWORK_EN : COURSEWORK_ID;
}
