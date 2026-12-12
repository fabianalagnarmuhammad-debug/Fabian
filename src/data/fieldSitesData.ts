import type { Language } from './localizedContent';

export type FieldSiteCategory = 'all' | 'gis' | 'water' | 'hse' | 'governance';

export interface FieldSiteItem {
  id: string;
  category: Exclude<FieldSiteCategory, 'all'>;
  lat: number;
  lng: number;
  coordsLabel: string;
  elevation: string;
  year: string;
  photoSrc: string;
  galleryCategory: Exclude<FieldSiteCategory, 'all'>;
  linkType: 'project' | 'experience';
  linkId: string;
  idText: {
    name: string;
    shortName: string;
    organization: string;
    location: string;
    categoryLabel: string;
    metricBadge: string;
    summary: string;
  };
  enText: {
    name: string;
    shortName: string;
    organization: string;
    location: string;
    categoryLabel: string;
    metricBadge: string;
    summary: string;
  };
}

export const FIELD_SITE_CATEGORY_META: Record<
  Exclude<FieldSiteCategory, 'all'>,
  { color: string; glow: string; idLabel: string; enLabel: string }
> = {
  gis: {
    color: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.38)',
    idLabel: 'GIS & Mitigasi',
    enLabel: 'GIS & Mitigation',
  },
  water: {
    color: '#0ea5e9',
    glow: 'rgba(14, 165, 233, 0.4)',
    idLabel: 'Air & Limbah',
    enLabel: 'Water & Waste',
  },
  hse: {
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.38)',
    idLabel: 'HSE & Industri',
    enLabel: 'HSE & Industrial',
  },
  governance: {
    color: '#6366f1',
    glow: 'rgba(99, 102, 241, 0.38)',
    idLabel: 'Tata Lingkungan',
    enLabel: 'Env. Governance',
  },
};

export const FIELD_SITES: FieldSiteItem[] = [
  {
    id: 'site-mulyaharja-cliff',
    category: 'gis',
    lat: -6.65055,
    lng: 106.78824,
    coordsLabel: '-6.65055, 106.78824',
    elevation: '427 m mdpl',
    year: '2026',
    photoSrc: '/assets/aistudio/WhatsApp_Image_2026-11-29_at_21.41.33_d0c6252a.jpeg',
    galleryCategory: 'gis',
    linkType: 'project',
    linkId: 'proj-ta-longsor',
    idText: {
      name: 'Titik Survei Tebing Longsor Mulyaharja',
      shortName: 'Mulyaharja · Tebing Longsor',
      organization: 'Tugas Akhir · IPB University',
      location: 'Jl. Suyunting RT.04/RW.02, Mulyaharja, Bogor',
      categoryLabel: 'GIS & Mitigasi',
      metricBadge: 'QGIS 1:25.000 · Elevasi 427 m',
      summary:
        'Titik validasi lapangan lereng curam dan material longsoran tepi jalan untuk pemetaan zonasi kerentanan tanah longsor Desa Tangguh Bencana.',
    },
    enText: {
      name: 'Mulyaharja Landslide Cliff Survey Point',
      shortName: 'Mulyaharja · Landslide Cliff',
      organization: 'Final Research · IPB University',
      location: 'Jl. Suyunting RT.04/RW.02, Mulyaharja, Bogor',
      categoryLabel: 'GIS & Mitigation',
      metricBadge: 'QGIS 1:25,000 · Elev. 427 m',
      summary:
        'Field ground-truthing of steep cliff stability and roadside landslide debris for Disaster-Resilient Village susceptibility zonation.',
    },
  },
  {
    id: 'site-mulyaharja-river',
    category: 'gis',
    lat: -6.6223,
    lng: 106.79424,
    coordsLabel: '-6.62230, 106.79424',
    elevation: '297 m mdpl',
    year: '2026',
    photoSrc: '/assets/aistudio/WhatsApp_Image_2026-11-29_at_21.41.32__1__808a9cea.jpeg',
    galleryCategory: 'gis',
    linkType: 'project',
    linkId: 'proj-ta-longsor',
    idText: {
      name: 'Titik Pengamatan Erosi Tebing Sungai Mulyaharja',
      shortName: 'Mulyaharja · Erosi Sungai',
      organization: 'Tugas Akhir · IPB University',
      location: 'RT.02/RW.09, Mulyaharja, Bogor Selatan',
      categoryLabel: 'GIS & Mitigasi',
      metricBadge: 'Erosi Sungai · Elevasi 297 m',
      summary:
        'Survei geospasial erosi sempadan sungai di kawasan permukiman padat sebagai input layer tutupan lahan aktual dan rekomendasi mitigasi.',
    },
    enText: {
      name: 'Mulyaharja Riverbank Erosion Monitoring Point',
      shortName: 'Mulyaharja · Riverbank Erosion',
      organization: 'Final Research · IPB University',
      location: 'RT.02/RW.09, Mulyaharja, South Bogor',
      categoryLabel: 'GIS & Mitigation',
      metricBadge: 'Riverbank Erosion · Elev. 297 m',
      summary:
        'Geospatial inspection of residential riverbank scouring supporting actual land-cover mapping and community mitigation guidance.',
    },
  },
  {
    id: 'site-tirta-asasta',
    category: 'water',
    lat: -6.3941,
    lng: 106.824,
    coordsLabel: '-6.39410, 106.82400',
    elevation: '86 m mdpl',
    year: '2025',
    photoSrc: '/assets/aistudio/IMG-20251005-WA0009_1__7ceea866.jpg',
    galleryCategory: 'water',
    linkType: 'experience',
    linkId: 'exp-tirta-asasta',
    idText: {
      name: 'Instalasi Pengolahan Air (IPA) PT Tirta Asasta Depok',
      shortName: 'IPA PT Tirta Asasta Depok',
      organization: 'PT Tirta Asasta Depok (Perseroda)',
      location: 'Kota Depok, Jawa Barat',
      categoryLabel: 'Air & Limbah',
      metricBadge: 'Kekeruhan 0,40 NTU · Jar Test',
      summary:
        'Operasional harian unit intake, koagulasi–flokulasi, sedimentasi tube settler, pengukuran kekeruhan 0,40 NTU, flowmeter SITRANS F, serta audit internal.',
    },
    enText: {
      name: 'PT Tirta Asasta Depok Water Treatment Plant (WTP)',
      shortName: 'PT Tirta Asasta Depok WTP',
      organization: 'PT Tirta Asasta Depok (Perseroda)',
      location: 'Depok City, West Java',
      categoryLabel: 'Water & Waste',
      metricBadge: '0.40 NTU Turbidity · Jar Test',
      summary:
        'Daily WTP operations covering intake, rapid mixing, tube-settler sedimentation, 0.40 NTU turbidity verification, SITRANS F metering, and internal audit.',
    },
  },
  {
    id: 'site-mayapada',
    category: 'hse',
    lat: -6.2297,
    lng: 106.8323,
    coordsLabel: '-6.22970, 106.83230',
    elevation: '18 m mdpl',
    year: '2026',
    photoSrc: '/assets/aistudio/IMG-20261201-WA0050_c9712914.jpg',
    galleryCategory: 'hse',
    linkType: 'experience',
    linkId: 'exp-mayapada',
    idText: {
      name: 'Mayapada Hospital Kuningan — Area K3 & Utilitas RS',
      shortName: 'Mayapada Hospital Kuningan',
      organization: 'Mayapada Hospital Kuningan · MagangHub',
      location: 'Kuningan, Jakarta Selatan',
      categoryLabel: 'HSE & Industri',
      metricBadge: 'SIMPEL / SKL · Program MFK',
      summary:
        'Inspeksi K3 fasilitas rumah sakit, monitoring air utilitas tangki, inventarisasi limbah B3/domestik via SIMPEL & SKL, komposter organik, dan simulasi evakuasi.',
    },
    enText: {
      name: 'Mayapada Hospital Kuningan — HSE & Utility Monitoring',
      shortName: 'Mayapada Hospital Kuningan',
      organization: 'Mayapada Hospital Kuningan · MagangHub',
      location: 'Kuningan, South Jakarta',
      categoryLabel: 'HSE & Industrial',
      metricBadge: 'SIMPEL / SKL · MFK Program',
      summary:
        'Hospital safety inspections, utility water tank quality monitoring, hazardous/domestic waste reporting via SIMPEL & SKL, organic composting, and evacuation drills.',
    },
  },
  {
    id: 'site-pln-cibinong',
    category: 'hse',
    lat: -6.4694,
    lng: 106.8548,
    coordsLabel: '-6.46940, 106.85480',
    elevation: '125 m mdpl',
    year: '2024',
    photoSrc: '/assets/aistudio/IMG-20241021-WA0042_bd81efb8.jpg',
    galleryCategory: 'hse',
    linkType: 'experience',
    linkId: 'exp-pln-bogor',
    idText: {
      name: 'GITET Cibinong 500 kV & PT PLN UPT Bogor',
      shortName: 'GITET Cibinong 500 kV (PLN)',
      organization: 'PT PLN (Persero) UPT Kota Bogor',
      location: 'Cibinong, Kabupaten Bogor',
      categoryLabel: 'HSE & Industri',
      metricBadge: 'HVAS Udara TSP · Zonasi 500 kV',
      summary:
        'Pemetaan zonasi pengamanan gardu induk tegangan ekstra tinggi 500 kV, pemasangan rambu Zona Terlarang, sampling udara ambien TSP (HVAS), dan pelaporan RKL-RPL.',
    },
    enText: {
      name: 'Cibinong 500 kV Extra-High Voltage Substation (PLN)',
      shortName: 'Cibinong 500 kV Substation',
      organization: 'PT PLN (Persero) UPT Bogor',
      location: 'Cibinong, Bogor Regency',
      categoryLabel: 'HSE & Industrial',
      metricBadge: 'HVAS Ambient TSP · 500 kV Zoning',
      summary:
        '500 kV substation security & hazard zoning, restricted-zone signage installation, ambient TSP air sampling via HVAS, and RKL-RPL compliance reporting.',
    },
  },
  {
    id: 'site-dlh-bogor',
    category: 'governance',
    lat: -6.5971,
    lng: 106.806,
    coordsLabel: '-6.59710, 106.80600',
    elevation: '252 m mdpl',
    year: '2023',
    photoSrc: '/assets/aistudio/IMG_20240111_144416_582bed80.jpg',
    galleryCategory: 'governance',
    linkType: 'experience',
    linkId: 'exp-dlh-bogor',
    idText: {
      name: 'Dinas Lingkungan Hidup (DLH) Kota Bogor',
      shortName: 'DLH Kota Bogor · Tata Lingkungan',
      organization: 'Dinas Lingkungan Hidup Kota Bogor',
      location: 'Kota Bogor, Jawa Barat',
      categoryLabel: 'Tata Lingkungan',
      metricBadge: 'PDL / KLHS · Sidang AMDAL',
      summary:
        'Inventarisasi Bank Sampah se-Kota Bogor, registrasi dokumen persetujuan lingkungan (PDL/PKPLH), penyusunan HPS Validasi KLHS RPJPD, dan evaluasi sidang AMDAL.',
    },
    enText: {
      name: 'Bogor City Environmental Agency (DLH)',
      shortName: 'DLH Bogor · Env. Governance',
      organization: 'Bogor City Environmental Agency',
      location: 'Bogor City, West Java',
      categoryLabel: 'Env. Governance',
      metricBadge: 'PDL / KLHS · AMDAL Review',
      summary:
        'City-wide Waste Bank inventory, environmental approval (PDL/PKPLH) registry, KLHS RPJPD validation budgeting, and AMDAL technical review sessions.',
    },
  },
  {
    id: 'site-bioremediasi-tahu',
    category: 'water',
    lat: -6.5892,
    lng: 106.793,
    coordsLabel: '-6.58920, 106.79300',
    elevation: '240 m mdpl',
    year: '2025',
    photoSrc: '/assets/aistudio/IMG-20240508-WA0014_bf68513a.jpg',
    galleryCategory: 'water',
    linkType: 'project',
    linkId: 'proj-bioremediasi-tahu',
    idText: {
      name: 'Pabrik Tahu Ibu Omi — Reaktor Fitofiltrasi Limbah',
      shortName: 'Pabrik Tahu Ibu Omi · IPAL UMKM',
      organization: 'MK Bioremediasi · IPB University',
      location: 'Kota Bogor, Jawa Barat',
      categoryLabel: 'Air & Limbah',
      metricBadge: 'Bioremediasi · Fitofiltrasi UMKM',
      summary:
        'Perancangan, fabrikasi, dan serah terima unit reaktor fitofiltrasi limbah cair tahu berbasis eceng gondok bersama mitra UMKM lokal.',
    },
    enText: {
      name: 'Ibu Omi Tofu Factory — Phytofiltration Reactor Site',
      shortName: 'Ibu Omi Tofu Factory · Bioremediation',
      organization: 'Bioremediation Project · IPB University',
      location: 'Bogor City, West Java',
      categoryLabel: 'Water & Waste',
      metricBadge: 'SME Bioremediation · Phytofiltration',
      summary:
        'Design, fabrication, and handover of a water-hyacinth phytofiltration wastewater treatment reactor for a local tofu SME partner.',
    },
  },
  {
    id: 'site-ipb-vokasi',
    category: 'governance',
    lat: -6.5887,
    lng: 106.8062,
    coordsLabel: '-6.58870, 106.80620',
    elevation: '256 m mdpl',
    year: '2024',
    photoSrc: '/assets/aistudio/gevatirtha_foto_bersama.jpg',
    galleryCategory: 'governance',
    linkType: 'project',
    linkId: 'proj-gevatirtha',
    idText: {
      name: 'Kampus Sekolah Vokasi IPB · GEVATIRTHA & Ekologi',
      shortName: 'SV IPB · GEVATIRTHA & Praktikum',
      organization: 'Sekolah Vokasi IPB University',
      location: 'Jl. Kumbang, Kota Bogor',
      categoryLabel: 'Tata Lingkungan',
      metricBadge: 'Asisten GIS · Konservasi Air',
      summary:
        'Pusat asistensi praktikum GIS & Perlindungan Tanah–Air, pengabdian konservasi air GEVATIRTHA, dan survei transek vegetasi lapangan.',
    },
    enText: {
      name: 'IPB Vocational School · GEVATIRTHA & Field Ecology',
      shortName: 'IPB Vocational · GEVATIRTHA & Lab',
      organization: 'IPB University Vocational School',
      location: 'Jl. Kumbang, Bogor City',
      categoryLabel: 'Env. Governance',
      metricBadge: 'GIS Teaching Asst · Water Outreach',
      summary:
        'Hub for GIS & Soil-Water Conservation lab assistance, GEVATIRTHA water conservation outreach, and field vegetation transect surveys.',
    },
  },
];

export function getLocalizedFieldSite(site: FieldSiteItem, lang: Language) {
  return lang === 'en' ? site.enText : site.idText;
}
