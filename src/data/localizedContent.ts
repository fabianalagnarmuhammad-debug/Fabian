import {
  CERTIFICATIONS,
  CertificationItem,
  EXPERIENCES,
  ExperienceDomain,
  ExperienceItem,
  HERO_METRICS,
  ORGANIZATIONS,
  OrganizationItem,
  PROFILE,
  PROJECTS,
  ProjectItem,
  SKILLS,
  SkillItem,
} from './portfolioData';
import { getCourseworkByLanguage, SemesterCoursework } from './courseworkData';

export type Language = 'id' | 'en';

export interface PillarNode {
  id: string;
  label: string;
  shortLabel: string;
  detail: string;
  evidence: string;
  domain: ExperienceDomain;
  target: 'experience' | 'projects';
  cx: number;
  cy: number;
}

export interface CareerMilestone {
  year: string;
  tag: string;
  points: string[];
  expId: string;
}

export interface CompetencyApplication {
  unit: string;
  fieldProof: string;
  expId: string;
  expLabel: string;
}

export interface LocalizedPortfolioData {
  profile: typeof PROFILE;
  heroMetrics: typeof HERO_METRICS;
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  organizations: OrganizationItem[];
  certifications: CertificationItem[];
  skills: SkillItem[];
  domainPillars: PillarNode[];
  careerMilestones: CareerMilestone[];
  competencyApplications: CompetencyApplication[];
  coursework: SemesterCoursework[];
}

const DOMAIN_PILLARS_ID: PillarNode[] = [
  {
    id: 'hse',
    label: 'HSE & K3',
    shortLabel: 'HSE',
    detail: 'Mayapada Hospital · PT PLN UPT Bogor',
    evidence: 'Inspeksi K3, izin kerja, risk register MFK, proteksi kebakaran & RKL-RPL',
    domain: 'hse',
    target: 'experience',
    cx: 95,
    cy: 62,
  },
  {
    id: 'water',
    label: 'Water Treatment',
    shortLabel: 'Water',
    detail: 'PT Tirta Asasta Depok · Bioremediasi',
    evidence: 'Operasional IPA, jartest koagulan, gas klor & fitofiltrasi limbah tahu',
    domain: 'water',
    target: 'experience',
    cx: 300,
    cy: 54,
  },
  {
    id: 'gis',
    label: 'GIS & Mitigasi',
    shortLabel: 'GIS',
    detail: 'Tugas Akhir Mulyaharja · Asdos GIS IPB',
    evidence: 'Pemetaan kerentanan longsor QGIS & Desa Tangguh Bencana',
    domain: 'academic',
    target: 'projects',
    cx: 140,
    cy: 132,
  },
  {
    id: 'env',
    label: 'Tata Lingkungan',
    shortLabel: 'Tata',
    detail: 'DLH Kota Bogor · Audit & Ekologi',
    evidence: 'Inventarisasi Bank Sampah Kota Bogor, evaluasi dokumen AMDAL & audit air',
    domain: 'environment',
    target: 'experience',
    cx: 315,
    cy: 128,
  },
];

const DOMAIN_PILLARS_EN: PillarNode[] = [
  {
    id: 'hse',
    label: 'HSE & Safety',
    shortLabel: 'HSE',
    detail: 'Mayapada Hospital · PT PLN UPT Bogor',
    evidence: 'Hospital OHS inspections, work permits, MFK risk register, fire safety & RKL-RPL',
    domain: 'hse',
    target: 'experience',
    cx: 95,
    cy: 62,
  },
  {
    id: 'water',
    label: 'Water Treatment',
    shortLabel: 'Water',
    detail: 'PT Tirta Asasta Depok · Bioremediation',
    evidence: 'WTP operations, coagulant jar testing, chlorine dosing & tofu wastewater phytofiltration',
    domain: 'water',
    target: 'experience',
    cx: 300,
    cy: 54,
  },
  {
    id: 'gis',
    label: 'GIS & Mitigation',
    shortLabel: 'GIS',
    detail: 'Mulyaharja Thesis · IPB GIS Assistant',
    evidence: 'QGIS landslide susceptibility mapping & Disaster-Resilient Village mitigation',
    domain: 'academic',
    target: 'projects',
    cx: 140,
    cy: 132,
  },
  {
    id: 'env',
    label: 'Env. Governance',
    shortLabel: 'Env.',
    detail: 'Bogor Env. Agency (DLH) · Audit & Ecology',
    evidence: 'Bogor City Waste Bank inventory, AMDAL assessment support & internal water audits',
    domain: 'environment',
    target: 'experience',
    cx: 315,
    cy: 128,
  },
];

const CAREER_MILESTONES_ID: CareerMilestone[] = [
  {
    year: '2023',
    tag: 'DLH Kota Bogor',
    points: ['Pendataan Bank Sampah se-Kota Bogor', 'Evaluasi dokumen AMDAL & Analisis Vegetasi'],
    expId: 'exp-dlh-bogor',
  },
  {
    year: '2024',
    tag: 'PT PLN (HSSE) · LIKISTA',
    points: ['Zonasi keamanan gardu induk & laporan RKL-RPL', 'Ketua Pelaksana OMATA 2024'],
    expId: 'exp-pln-bogor',
  },
  {
    year: '2025',
    tag: 'Tirta Asasta Depok',
    points: ['Operasional IPA, Jartest & Audit Air', 'Ketua Pelaksana Bioremediasi Tahu'],
    expId: 'exp-tirta-asasta',
  },
  {
    year: '2026',
    tag: 'Mayapada · IPB · LSP K3',
    points: ['HSE Intern RS (Aktif) · Eks Asisten Dosen IPB (Agu – Sep 2026)', 'Sertifikasi Petugas K3 · IPK 3.52'],
    expId: 'exp-mayapada',
  },
];

const CAREER_MILESTONES_EN: CareerMilestone[] = [
  {
    year: '2023',
    tag: 'Bogor Env. Agency (DLH)',
    points: ['City-wide Waste Bank inventory across Bogor', 'AMDAL evaluation support & Vegetation Analysis'],
    expId: 'exp-dlh-bogor',
  },
  {
    year: '2024',
    tag: 'PT PLN (HSSE) · LIKISTA',
    points: ['Substation safety zoning & RKL-RPL reporting', 'Chief Executive of OMATA 2024'],
    expId: 'exp-pln-bogor',
  },
  {
    year: '2025',
    tag: 'Tirta Asasta Depok',
    points: ['WTP operations, Jar Test & Internal Water Audit', 'Project Lead for Tofu Wastewater Bioremediation'],
    expId: 'exp-tirta-asasta',
  },
  {
    year: '2026',
    tag: 'Mayapada · IPB · LSP OHS',
    points: ['Hospital HSE Intern (Active) · Former IPB Teaching Assistant (Aug – Sep 2026)', 'Certified OHS Officer · GPA 3.52'],
    expId: 'exp-mayapada',
  },
];

const COMPETENCY_APPLICATIONS_ID: CompetencyApplication[] = [
  {
    unit: 'Identifikasi bahaya & penilaian risiko (Risk Register)',
    fieldProof: 'Penyusunan Risk Register, izin kerja & akreditasi RS program MFK di Mayapada Hospital Kuningan.',
    expId: 'exp-mayapada',
    expLabel: 'Mayapada Hospital',
  },
  {
    unit: 'Inspeksi fasilitas, izin kerja & kepatuhan K3',
    fieldProof: 'Monitoring keselamatan operasional, renovasi/konstruksi RS & kampanye K3 listrik PLN.',
    expId: 'exp-mayapada',
    expLabel: 'Mayapada Hospital',
  },
  {
    unit: 'Kesiapsiagaan darurat & sarana proteksi kebakaran',
    fieldProof: 'Inspeksi sarana proteksi kebakaran & pelatihan tanggap darurat rumah sakit.',
    expId: 'exp-mayapada',
    expLabel: 'Mayapada Hospital',
  },
  {
    unit: 'Dokumentasi & pelaporan program K3/Lingkungan',
    fieldProof: 'Pelaporan limbah via SIMPEL (SPEED) & SKL (Pesapakawan) serta RKL-RPL PT PLN UPT Bogor ke DLH.',
    expId: 'exp-pln-bogor',
    expLabel: 'PT PLN UPT Bogor',
  },
];

const COMPETENCY_APPLICATIONS_EN: CompetencyApplication[] = [
  {
    unit: 'Hazard identification & risk assessment (Risk Register)',
    fieldProof: 'Prepared Risk Registers, work permits & hospital MFK accreditation docs at Mayapada Hospital Kuningan.',
    expId: 'exp-mayapada',
    expLabel: 'Mayapada Hospital',
  },
  {
    unit: 'Facility inspection, work permits & OHS compliance',
    fieldProof: 'Monitored hospital operations/renovation safety & led electrical safety campaigns at PT PLN.',
    expId: 'exp-mayapada',
    expLabel: 'Mayapada Hospital',
  },
  {
    unit: 'Emergency preparedness & fire protection systems',
    fieldProof: 'Inspected fire protection equipment and coordinated hospital emergency response drills.',
    expId: 'exp-mayapada',
    expLabel: 'Mayapada Hospital',
  },
  {
    unit: 'OHS & Environmental program reporting',
    fieldProof: 'Reported hazardous & domestic waste via SIMPEL (SPEED) & SKL (Pesapakawan) and RKL-RPL for PT PLN.',
    expId: 'exp-pln-bogor',
    expLabel: 'PT PLN UPT Bogor',
  },
];

const PROFILE_EN: typeof PROFILE = {
  ...PROFILE,
  headlineRole: 'Environmental Engineering & Management',
  university: 'Vocational School of IPB University',
  shortLocation: 'Bogor City, West Java',
  cvPdfUrl: '/assets/aistudio/CV_ATS_Muhammad_Fabian_Alagnar_EN.pdf',
  cvDownloadName: 'CV_ATS_Muhammad_Fabian_Alagnar_EN.pdf',
  bio: 'Applied Bachelor graduate in Environmental Engineering & Management from IPB University focusing on Hospital/Industrial HSE, water & wastewater treatment, GIS mapping, and environmental governance.',
  languages: [
    { name: 'Indonesian', level: 'Native / Advanced' },
    { name: 'English', level: 'Advanced' },
  ],
};

const HERO_METRICS_EN: typeof HERO_METRICS = [
  { value: '3.52 / 4.00', label: 'IPB University GPA', context: 'S.Tr.T.L. · 2022–2026' },
  { value: '5 Roles', label: 'Work & Internships', context: 'Hospital, PLN, Water, DLH, IPB' },
  { value: '5 Projects', label: 'Research, Field & Event', context: 'GIS, Bioremediation, Fieldwork, OMATA' },
  { value: 'LSP OHS', label: 'Competency Cert.', context: 'LSP Vokasi IPB · Jul 2026' },
];

const EXPERIENCES_EN: ExperienceItem[] = [
  {
    ...EXPERIENCES[0],
    role: 'Health, Safety, and Environment (HSE)',
    type: 'Magang',
    domainLabel: 'HSE & Safety',
    location: 'South Jakarta',
    period: 'Sep 2026 – Present',
    summary: 'Hospital OHS implementation, hazardous & domestic waste reporting via SIMPEL & SKL, MFK accreditation, and fire safety.',
    responsibilities: [
      'Conducted inspections, monitoring, and evaluations of hospital OHS, ambulance readiness, and environmental safety facilities.',
      'Managed hazardous (B3) and domestic waste inventories, organic composting units, and statutory reporting through SIMPEL (SPEED) and SKL (Pesapakawan).',
      'Prepared work permits, OHS documentation, risk registers, and hospital accreditation compliance under the MFK program.',
      'Monitored safety across daily hospital operations, renovation, and construction works.',
      'Inspected fire protection systems and supported hospital emergency response & assembly-point evacuation drills.',
    ],
    appliedSkills: ['K3/HSE', 'Environmental Monitoring', 'Microsoft Office', 'Wastewater Treatment'],
    keyDeliverable: 'SIMPEL/SKL Waste Reporting & MFK Accreditation Risk Register',
    documentationPhotos: [
      {
        src: '/assets/aistudio/IMG-20261209-WA0037_640ed7bb.jpg',
        caption: 'Fire Safety Training & APAR Extinguisher Demo (RACE & PASS Protocol)',
        context:
          'Delivering rapid fire response protocol (RACE) briefing and live portable fire extinguisher (PASS) operation demonstration for Mayapada Hospital Kuningan staff.',
        category: 'Fire Safety Training',
      },
      {
        src: '/assets/aistudio/IMG_20261206_174418_2228bc01.jpg',
        caption: 'Hospital Ambulance Safety & Emergency Readiness Inspection',
        context:
          'Routine MFK checklist inspection verifying emergency medical gear, safety readiness, and infectious waste containment inside the hospital ambulance fleet.',
        category: 'OHS & MFK Inspection',
      },
      {
        src: '/assets/aistudio/IMG-20261119-WA0032_8bcbdb14.jpg',
        caption: 'Emergency Response Drill & Assembly Point Evacuation Coordination',
        context:
          'Supporting hospital-wide emergency evacuation drills and assembly-point coordination alongside Mayapada Hospital Kuningan staff and the HSE team.',
        category: 'Emergency Drill',
      },
      {
        src: '/assets/aistudio/IMG-20261201-WA0050_c9712914.jpg',
        caption: 'Hospital Utility Water Tank Quality Monitoring',
        context:
          'Testing and logging utility water quality parameters at the hospital storage tank facility with the Safety/HSE team to maintain environmental health compliance.',
        category: 'Env. Monitoring',
      },
      {
        src: '/assets/aistudio/IMG-20261201-WA0045_b0e748ed.jpg',
        caption: 'Technical Utility Tank Inspection & Water Parameter Check',
        context:
          'Direct water parameter verification at building utility tank access points while wearing full hospital safety vest and PPE.',
        category: 'Utility Inspection',
      },
      {
        src: '/assets/aistudio/IMG-20260925-WA0033_f8302f38.jpg',
        caption: 'Hospital Organic Waste Composting & Liquid Fertilizer Harvesting',
        context:
          'Operating on-site organic waste composters and harvesting liquid organic leachate to support sustainable hospital domestic waste reduction.',
        category: 'Waste Management',
      },
    ],
  },
  {
    ...EXPERIENCES[1],
    role: 'Teaching Assistant',
    type: 'Pengalaman Kerja',
    domainLabel: 'Academic & GIS',
    location: 'Bogor City',
    period: 'Aug – Sep 2026',
    summary: 'Guided laboratory practicums and student evaluations for Soil & Water Conservation and GIS courses.',
    responsibilities: [
      'Assisted faculty in conducting Soil and Water Conservation practicum sessions.',
      'Assisted faculty in conducting Geographic Information Systems (GIS) practicum sessions.',
      'Provided hands-on technical guidance and mentorship to students during lab sessions.',
      'Evaluated and graded student practicum assignments and spatial deliverables.',
    ],
    appliedSkills: ['GIS', 'QGIS', 'Spatial Analysis', 'Communication', 'Leadership'],
    keyDeliverable: 'GIS & Soil–Water Conservation Practicum Mentorship',
  },
  {
    ...EXPERIENCES[2],
    role: 'Water Treatment Operations',
    type: 'Magang',
    domainLabel: 'Water Treatment',
    location: 'Depok City',
    period: 'Aug – Dec 2025',
    summary: 'Daily WTP unit maintenance, coagulant jar testing, chlorine gas dosing, and internal water treatment audits.',
    responsibilities: [
      'Maintained WTP processing units: intake, barscreen, flocculator, sedimentation basin (tube settlers), and sand filters.',
      'Measured raw and treated water quality regularly (achieving 0.40 NTU turbidity) and monitored production flow rates.',
      'Produced coagulants and conducted jar tests to determine optimal dosing.',
      'Regulated coagulant dosing, chlorine/hypochlorite disinfection, and distribution pump pressure.',
      'Participated in internal water treatment operational audits with the Internal Oversight and Production teams.',
    ],
    appliedSkills: ['Water Treatment', 'Environmental Audit', 'EPANET', 'Environmental Monitoring'],
    keyDeliverable: 'Coagulant Optimization (Jar Test) & WTP Internal Audit',
    documentationPhotos: [
      {
        src: '/assets/aistudio/IMG-20251005-WA0009_1__7ceea866.jpg',
        caption: 'Coagulant Dosing Control at Rapid-Mixing Hydraulic Cascade',
        context:
          'Adjusting coagulant injection valves at the Water Treatment Plant (WTP) hydraulic jump to maintain optimal rapid mixing with raw water.',
        category: 'WTP Operations',
      },
      {
        src: '/assets/aistudio/IMG-20250822-WA0008_de2e1343.jpg',
        caption: 'Sedimentation Basin Tube Settler Maintenance',
        context:
          'High-pressure jet cleaning of sedimentation tube settler modules to clear settled floc sludge and sustain clarification efficiency.',
        category: 'Unit Maintenance',
      },
      {
        src: '/assets/aistudio/IMG-20250818-WA0014_3e7c8b67.jpg',
        caption: 'Floc Formation Observation During Laboratory Jar Testing',
        context:
          'Assessing floc growth and settling behavior in the WTP laboratory to guide daily operational coagulant dosing.',
        category: 'Jar Test',
      },
      {
        src: '/assets/aistudio/IMG_20250818_151308_014cd4a2.jpg',
        caption: 'Multi-Beaker Coagulant Dosage Trial (60 RPM)',
        context:
          'Comparative jar testing across varying coagulant concentrations to identify the optimal dosage for raw water clarification.',
        category: 'WTP Laboratory',
      },
      {
        src: '/assets/aistudio/IMG_20250904_142405_0078f400.jpg',
        caption: 'Treated Water Turbidity Verification (0.40 NTU)',
        context:
          'Measuring treated clean water turbidity with a Hanna HI98703 Turbidimeter, confirming 0.40 NTU compliance with drinking water standards.',
        category: 'Water Quality',
      },
      {
        src: '/assets/aistudio/IMG_20250924_190502_481e82f8.jpg',
        caption: 'Production Flow Monitoring — Siemens SITRANS F',
        context:
          'Logging real-time clean water production flow rates and cumulative totalizer readings on a calibrated Siemens SITRANS F electromagnetic flowmeter.',
        category: 'Flow Instrumentation',
      },
      {
        src: '/assets/aistudio/IMG_20251017_161823_9076e510.jpg',
        caption: 'Barscreen & Surface Floc/Foam Process Inspection',
        context:
          'Inspecting channel flow conditions and accumulated surface floc/solids across screening grates to keep treatment stages running smoothly.',
        category: 'Process Inspection',
      },
      {
        src: '/assets/aistudio/IMG_20250829_101828_10ba45c3.jpg',
        caption: 'Internal Water Audit with Oversight & Production Teams',
        context:
          'Field walkthrough during the internal water treatment audit covering treatment tanks and hypochlorite disinfection preparation areas.',
        category: 'Internal Audit',
      },
    ],
  },
  {
    ...EXPERIENCES[3],
    role: 'HSSE',
    type: 'Magang',
    domainLabel: 'HSE & Safety',
    location: 'Bogor City',
    period: 'Jul – Aug 2024',
    summary: 'Transmission/substation safety & hazard zoning, RKL-RPL reporting, TSP air sampling, and electrical safety campaigns.',
    responsibilities: [
      'Submitted PT PLN UPT Bogor RKL-RPL environmental compliance reports to Bogor Regency DLH.',
      'Established safety and hazard zoning across transmission units and high-voltage substations (including GITET Cibinong 500 kV).',
      'Monitored, updated restricted-zone safety signage, and maintained substation infrastructure facilities.',
      'Conducted Total Suspended Particulate (TSP) air quality sampling with HVAS units and SUTET line inspections.',
      'Delivered electrical OHS distribution safety campaigns.',
    ],
    appliedSkills: ['K3/HSE', 'RKL-RPL', 'Environmental Monitoring', 'WRPlot'],
    keyDeliverable: 'Substation Safety & Hazard Zoning and RKL-RPL Compliance Report',
    documentationPhotos: [
      {
        src: '/assets/aistudio/ZONA_GITET_CIBINONG_500KV-2_03f7db7c.png',
        caption: 'Security & Safety Zonation Map — GITET Cibinong 500 kV',
        context:
          'Layout classification of extra-high-voltage substation zones: Closed/Critical (Red), Restricted / 500 kV Switchyard (Yellow), Limited Access (Blue), and Controlled Perimeter (Green).',
        category: 'Safety Zonation',
      },
      {
        src: '/assets/aistudio/IMG-20241021-WA0028_4ba8ae4a.jpg',
        caption: 'Restricted Zone Signage Installation at Switchyard Perimeter',
        context:
          'Installing high-risk Restricted Zone safety signage (requiring authorized clearance and yellow visitor passes) on the high-voltage substation perimeter fence.',
        category: 'Substation Signage',
      },
      {
        src: '/assets/aistudio/IMG-20241021-WA0011_671056e8.jpg',
        caption: 'High-Voltage Hazard Signage Deployment with HSSE Team',
        context:
          'Coordinating the placement of Restricted Zone warning boards alongside high-voltage electrical danger signs with the HSSE team near substation transformers.',
        category: 'HSSE Fieldwork',
      },
      {
        src: '/assets/aistudio/IMG-20241021-WA0042_bd81efb8.jpg',
        caption: 'Ambient Air Quality (TSP) Sampling at Transmission Substation',
        context:
          'Operating and monitoring High Volume Air Sampler (HVAS) equipment for Total Suspended Particulate (TSP) ambient air testing within the substation perimeter.',
        category: 'TSP Air Sampling',
      },
      {
        src: '/assets/aistudio/IMG-20241021-WA0014_ce5a34c8.jpg',
        caption: 'RKL-RPL Environmental Compliance Submission at DLH Bogor Regency',
        context:
          'Delivering and coordinating PT PLN (Persero) UPT Bogor periodic Environmental Management & Monitoring (RKL-RPL) compliance reports at Bogor Regency Environmental Agency.',
        category: 'RKL-RPL Reporting',
      },
    ],
  },
  {
    ...EXPERIENCES[4],
    organization: 'Bogor City Environmental Agency (DLH)',
    role: 'Environmental Governance',
    type: 'Magang',
    domainLabel: 'Env. Governance',
    location: 'Bogor City',
    period: 'Nov – Dec 2023',
    summary:
      'City-wide Bogor Waste Bank inventory, environmental approval registration (PDL/KBLI), KLHS RPJPD HPS budgeting, and AMDAL review hearings.',
    responsibilities: [
      'Conducted a comprehensive inventory of all operating Waste Banks across Bogor City.',
      'Logged environmental approval registers (PDL letters, KBLI codes, proponents & PKPLH) and compiled annual Environmental Governance division reports.',
      'Assisted in drafting the Owner-Estimated Cost (HPS) worksheets for Strategic Environmental Assessment (KLHS RPJPD) validation.',
      'Assisted in evaluating environmental assessments and attended AMDAL review hearings (legality/permitting, utilities & construction waste, and site geology–topography).',
      'Authored the official internship report for the Bogor City Environmental Agency.',
    ],
    appliedSkills: ['Environmental Monitoring', 'RKL-RPL', 'Microsoft Office', 'Problem Solving'],
    keyDeliverable: 'Bogor Waste Bank Inventory, PDL/KLHS Registers & AMDAL Hearings',
    documentationPhotos: [
      {
        src: '/assets/aistudio/IMG_20240102_133749_c8787729.jpg',
        caption: 'Environmental Approval Register Book (PDL / PKPLH)',
        context:
          'Manual registry of environmental document applications, PDL reference numbers, KBLI classifications, project proponents, and verification sign-offs.',
        category: 'PDL Registry',
      },
      {
        src: '/assets/aistudio/IMG_20240111_090602_fa5a3cb5.jpg',
        caption: 'KLHS RPJPD Validation Cost Estimate (HPS) Worksheet',
        context:
          'Spreadsheet preparation for direct expert personnel and non-personnel cost estimates supporting the 2024 KLHS RPJPD Validation sub-activity.',
        category: 'KLHS HPS Budget',
      },
      {
        src: '/assets/aistudio/IMG_20240111_143501_bc76d991.jpg',
        caption: 'Environmental Review Hearing: Legality & Existing Permits',
        context:
          'Verification of proponent legal standing (Deed, NIB, NPWP) and existing permits (IPPT, SPPL, Traffic Impact/Andalalin, Siteplan, IMB, PKKPR) at DLH Bogor.',
        category: 'AMDAL Hearing',
      },
      {
        src: '/assets/aistudio/IMG_20240111_143902_567a9ca3.jpg',
        caption: 'Environmental Review Hearing: Utilities & Construction Waste',
        context:
          'Technical review of drainage design, segregated waste stations (TPS), modular stormwater tanks, biotanks, and domestic/construction waste handling.',
        category: 'AMDAL Hearing',
      },
      {
        src: '/assets/aistudio/IMG_20240111_144416_582bed80.jpg',
        caption: 'Environmental Review Hearing: Geology, Topography & Soil',
        context:
          'Baseline site review covering Mount Salak volcanic rock formation mapping (Qvsb), gentle-to-moderate slope gradients (300 masl), and latosol soil profiles.',
        category: 'AMDAL Hearing',
      },
    ],
  },
];

const PROJECTS_EN: ProjectItem[] = [
  {
    ...PROJECTS[0],
    title: 'Health Safety Environment (HSE) Web Portal — Mayapada Hospital Kuningan',
    shortTitle: 'Mayapada Hospital HSE Web Portal',
    courseOrContext: 'HSE Internship · Mayapada Hospital Kuningan',
    role: 'HSE Intern · UI/UX & Portal Developer',
    domainLabel: 'HSE & Safety System',
    location: 'Kuningan, South Jakarta',
    fundingAgency: 'Mayapada Hospital Kuningan (MHKN)',
    summary:
      'UI/UX design and development of Mayapada Hospital Kuningan’s operational HSE web portal for OHS & environmental compliance tracking, incident reporting, and digital APAR inspections.',
    details: [
      'Designed intuitive information architecture and responsive UI/UX with light/dark mode support to streamline daily HSE monitoring workflows across desktop and field operations.',
      'Built an integrated analytics dashboard tracking OHS compliance (APAR, Hydrant, K3 Boxes), environmental metrics (WWTP flow, SKL, hazardous/domestic waste), P2K3 Committee reminders, and unit verification queues.',
      'Implemented a K3 Incident Reporting module (4-stage PDCA workflow, IGD/PLKK BPJSTK referral, P2K3 statistics export) alongside a digital Fire Protection APAR Inspection Card with barcode tracking.',
    ],
    impact:
      'Digitized HSE compliance monitoring (OHS & Environment), P2K3 incident reporting, and fire protection inspections across Mayapada Hospital Kuningan.',
    appliedSkills: ['UI/UX Design', 'K3/HSE', 'Environmental Monitoring', 'Environmental Audit', 'Problem Solving'],
    evidencePhotos: [
      {
        ...PROJECTS[0].evidencePhotos![0],
        caption: 'Mayapada Hospital Kuningan HSE Portal Main Dashboard',
        locationDetail: 'OHS & Environmental Compliance · Equipment Inspection · P2K3 Reminders',
        coords: 'Mayapada Hospital Kuningan · South Jakarta',
        altitude: 'Analytics Dashboard',
      },
      {
        ...PROJECTS[0].evidencePhotos![1],
        caption: 'HSE Portal Welcome & Access Screen (MHKN)',
        locationDetail: 'Occupational Health & Safety and Environmental Management Pillars',
        coords: 'Jl. H.R. Rasuna Said Kav. C-17, South Jakarta',
        altitude: 'Access Portal',
      },
      {
        ...PROJECTS[0].evidencePhotos![2],
        caption: 'K3 Incident Reporting & 4-Stage Investigation Workflow (Light Mode)',
        locationDetail: 'Workplace Accidents, PAK & Near Miss · PDCA Investigation · BPJSTK PLKK',
        coords: 'OHS Module · Incident Reporting',
        altitude: 'Light Mode',
      },
      {
        ...PROJECTS[0].evidencePhotos![3],
        caption: 'Incident Reporting & 2026 P2K3 Statistics Module (Dark Mode)',
        locationDetail: 'Dark Mode UI · Investigation Queue & P2K3 Statistics Export',
        coords: 'OHS Module · Incident Reporting',
        altitude: 'Dark Mode',
      },
      {
        ...PROJECTS[0].evidencePhotos![4],
        caption: 'Fire Protection Module — 2026 Digital APAR Inspection Card',
        locationDetail: 'Monthly APAR Inspection Checklist · Unit Barcode & PIC History',
        coords: 'OHS Module · Fire Protection',
        altitude: 'APAR Inspection',
      },
    ],
  },
  {
    ...PROJECTS[1],
    title: 'Landslide Susceptibility Mapping & Disaster-Resilient Village Mitigation',
    shortTitle: 'Mulyaharja Landslide Mapping (GIS)',
    courseOrContext: 'Final Thesis · IPB University',
    role: 'Lead Researcher',
    domainLabel: 'Research & GIS',
    location: 'Mulyaharja, Bogor',
    fundingAgency: 'IPB University Vocational School',
    summary: 'QGIS-based landslide susceptibility zonation and practical Disaster-Resilient Village mitigation guidelines.',
    details: [
      'Performed spatial multi-parameter landslide susceptibility analysis using QGIS.',
      'Produced risk zonation maps to support village-level land-use and disaster decisions.',
      'Formulated actionable community mitigation recommendations for Mulyaharja Sub-district.',
    ],
    impact: 'Spatial landslide susceptibility map & community mitigation guide for Mulyaharja.',
    appliedSkills: ['GIS', 'QGIS', 'Spatial Analysis', 'Problem Solving'],
    evidencePhotos: [
      {
        ...PROJECTS[1].evidencePhotos![0],
        caption: 'Mulyaharja Landslide Susceptibility Map (2026)',
        locationDetail: 'Low, Moderate & High Zones · BIG / QGIS',
        altitude: 'Scale 1:25,000',
        date: 'Final Thesis 2026',
      },
      {
        ...PROJECTS[1].evidencePhotos![1],
        caption: 'Mulyaharja Actual Land Use / Land Cover Map (2026)',
        locationDetail: 'Settlements, Rice Fields, Forest, Shrubland, Water Bodies',
        altitude: 'Scale 1:25,000',
        date: 'Final Thesis 2026',
      },
      {
        ...PROJECTS[1].evidencePhotos![2],
        caption: 'Steep Cliff & Slope Stability Field Survey',
        altitude: 'Elevation 427 m',
      },
      {
        ...PROJECTS[1].evidencePhotos![3],
        caption: 'Riverbank Erosion Observation near Settlement',
        altitude: 'Elevation 297 m',
      },
      {
        ...PROJECTS[1].evidencePhotos![4],
        caption: 'Roadside Landslide Deposit Documentation',
        altitude: 'Elevation 427 m',
      },
    ],
  },
  {
    ...PROJECTS[2],
    title: 'Tofu Factory Wastewater Treatment Innovation (Ibu Omi)',
    shortTitle: 'Tofu Wastewater Bioremediation',
    courseOrContext: 'Bioremediation Course',
    role: 'Project Lead & Speaker',
    domainLabel: 'Waste Treatment',
    location: 'Bogor City',
    fundingAgency: 'IPB Env. Engineering & SME Partner',
    summary: 'Designed and fabricated a phytofiltration bioremediation unit for SME tofu liquid waste.',
    details: [
      'Led design, assembly, and field testing of the treatment unit at Ibu Omi Tofu Factory.',
      'Delivered wastewater treatment education sessions directly to SME partners.',
      'Produced cleaner effluent safe for discharge without polluting surrounding waterways.',
    ],
    impact: 'Operational phytofiltration unit reducing liquid waste pollution for local tofu SMEs.',
    appliedSkills: ['Wastewater Treatment', 'Leadership', 'Communication', 'SketchUp'],
    evidencePhotos: [
      {
        ...PROJECTS[2].evidencePhotos![0],
        caption: 'Phytofiltration Unit Handover & Community Outreach with Ibu Omi',
        locationDetail: 'Ibu Omi Tofu Factory · Recover The World by Phytofiltration',
        coords: 'Bogor City, West Java',
        altitude: 'Project Lead & Speaker',
        date: 'May 2024',
      },
      {
        ...PROJECTS[2].evidencePhotos![1],
        caption: 'Bioreactor Drilling & Phytofiltration Media Assembly',
        locationDetail: 'Reactor Tank Fabrication & Water Hyacinth Filter Setup',
        coords: 'Bogor City, West Java',
        altitude: 'Unit Fabrication',
        date: 'May 2024',
      },
    ],
  },
  {
    ...PROJECTS[3],
    title: 'Water Conservation Movement (GEVATIRTHA)',
    shortTitle: 'Water Conservation (GEVATIRTHA)',
    courseOrContext: 'Natural Resource Conservation Course',
    role: '',
    domainLabel: 'Environmental Outreach',
    location: 'Bogor City',
    fundingAgency: 'IPB University Community Service',
    summary: 'Community service program advancing practical water conservation education and plastic upcycling.',
    details: [
      'Coordinated field equipment procurement and smooth event execution.',
      'Supported community outreach campaigns on water efficiency and urban greening.',
    ],
    impact: 'Successfully delivered grassroots community action for water resource preservation.',
    appliedSkills: ['Water Treatment', 'Time Management', 'Teamwork'],
    evidencePhotos: [
      {
        ...PROJECTS[3].evidencePhotos![0],
        caption: 'IPB Committee & Student Participants Group Photo — GEVATIRTHA',
        locationDetail: 'Water Conservation Community Service · Bogor City',
        coords: 'Bogor City, West Java',
        altitude: 'Conservation Action',
        date: 'GEVATIRTHA 2024',
      },
      {
        ...PROJECTS[3].evidencePhotos![1],
        caption: 'Plastic Bottle Upcycling Workshop & Seedling Preparation',
        locationDetail: 'Environmental Education & Student Planting Action',
        coords: 'Bogor City, West Java',
        altitude: 'Field Activity',
        date: 'GEVATIRTHA 2024',
      },
      {
        ...PROJECTS[3].evidencePhotos![2],
        caption: 'Student Group Mentoring & Plastic Bottle Dropbox Initiative',
        locationDetail: 'Group 8 · Plastic Smart Cities & Planting',
        coords: 'Bogor City, West Java',
        altitude: 'Community Outreach',
        date: 'GEVATIRTHA 2024',
      },
    ],
  },
  {
    ...PROJECTS[4],
    title: 'Field Vegetation Analysis',
    shortTitle: 'Field Vegetation Analysis',
    courseOrContext: 'Ecology Course',
    role: '',
    domainLabel: 'Field Survey',
    location: 'Bogor City',
    fundingAgency: 'Ecology Laboratory · IPB University',
    summary: 'Field ecological survey measuring species composition and vegetation structure as ecosystem indicators.',
    details: [
      'Prepared transect/plot survey instruments and field team equipment.',
      'Supported structured biodiversity data collection for ecosystem health evaluation.',
    ],
    impact: 'Baseline vegetation structure dataset for local ecological evaluation.',
    appliedSkills: ['Environmental Monitoring', 'Teamwork', 'Time Management'],
    evidencePhotos: [
      {
        ...PROJECTS[4].evidencePhotos![0],
        caption: 'IPB Field Vegetation Analysis Survey Team Group Photo',
        locationDetail: 'Ecological Field Survey Briefing · IPB University',
        coords: 'Bogor City, West Java',
        altitude: 'Field Team',
        date: 'Vegetation Analysis 2023',
      },
      {
        ...PROJECTS[4].evidencePhotos![1],
        caption: 'Broad-Leaf Specimen Identification & Transect Plot Marking',
        locationDetail: 'Understorey Sampling Plot · Stake & Transect Tape',
        coords: 'Bogor City, West Java',
        altitude: 'Plot Sampling',
        date: 'Vegetation Analysis 2023',
      },
      {
        ...PROJECTS[4].evidencePhotos![2],
        caption: 'Understorey Leaf Morphology Observation Along Transect Line',
        locationDetail: 'Ground-Cover Flora Inventory & Plot Measurement',
        coords: 'Bogor City, West Java',
        altitude: 'Species ID',
        date: 'Vegetation Analysis 2023',
      },
      {
        ...PROJECTS[4].evidencePhotos![3],
        caption: 'In-Situ Ground-Cover Vegetation & Flora Diversity Documentation',
        locationDetail: 'Understorey Species Composition Observation',
        coords: 'Bogor City, West Java',
        altitude: 'Ecological Survey',
        date: 'Vegetation Analysis 2023',
      },
    ],
  },
  {
    ...PROJECTS[5],
    title: 'Likista Student Olympiad (OMATA) 2024',
    shortTitle: 'Likista Student Olympiad (OMATA)',
    courseOrContext: 'LIKISTA Vocational Student Association · IPB',
    role: 'Chief Executive',
    domainLabel: 'Organization & Event',
    location: 'IPB Vocational School, Bogor',
    fundingAgency: 'LIKISTA Student Association · IPB',
    summary:
      'Led the annual IPB Vocational School inter-program sports, arts, and e-sports olympiad themed "Dare to Collaborate in Competition".',
    details: [
      'Directed strategic planning, cross-division committee coordination, and pre-event preparation meetings for OMATA 2024.',
      'Managed end-to-end execution across all competition branches (Futsal, Badminton, Solo Vocal, and Mobile Legends) through the Overall Champion crowning.',
      'Oversaw indoor sports hall operations, fair-play coordination, and the closing trophy & certificate awarding ceremony.',
    ],
    impact:
      'Delivered a well-organized, collaborative annual student olympiad uniting study programs across IPB Vocational School.',
    appliedSkills: ['Leadership', 'Communication', 'Teamwork', 'Time Management'],
    evidencePhotos: [
      {
        ...PROJECTS[5].evidencePhotos![0],
        caption: 'OMATA 2024 Organizing Committee Group Photo at Main Venue',
        locationDetail: 'Indoor Sports Hall · LIKISTA Student Association IPB',
        coords: 'Bogor City, West Java',
        altitude: 'Organizing Committee',
        date: 'OMATA 2024',
      },
      {
        ...PROJECTS[5].evidencePhotos![1],
        caption: 'Trophy Presentation by OMATA 2024 Chief Executive',
        locationDetail: 'Closing & Awarding Ceremony · "Dare to Collaborate in Competition"',
        coords: 'Bogor City, West Java',
        altitude: 'Chief Executive',
        date: 'OMATA 2024',
      },
      {
        ...PROJECTS[5].evidencePhotos![2],
        caption: 'OMATA 2024 Category Winners & Overall Champion Documentation',
        locationDetail: 'Overall Champion, Futsal, Badminton, Solo Vocal & Mobile Legends',
        coords: 'Bogor City, West Java',
        altitude: 'Awarding Session',
        date: 'OMATA 2024',
      },
      {
        ...PROJECTS[5].evidencePhotos![3],
        caption: 'OMATA 2024 Futsal Tournament Participating Squads',
        locationDetail: 'Inter-Department Match · Environmental & Chemical Analysis',
        coords: 'Bogor City, West Java',
        altitude: 'Futsal Branch',
        date: 'OMATA 2024',
      },
      {
        ...PROJECTS[5].evidencePhotos![4],
        caption: 'Cross-Program Vocational Futsal Contingents at OMATA 2024',
        locationDetail: 'Sportsmanship & Inter-Department Student Collaboration',
        coords: 'Bogor City, West Java',
        altitude: 'Futsal Branch',
        date: 'OMATA 2024',
      },
      {
        ...PROJECTS[5].evidencePhotos![5],
        caption: 'LIKISTA Committee Coordination & Pre-Event Preparation Meeting',
        locationDetail: 'Cross-Division Planning Session for OMATA 2024',
        coords: 'IPB Campus, Bogor City',
        altitude: 'Coordination Meeting',
        date: 'May 2024',
      },
    ],
  },
];

const ORGANIZATIONS_EN: OrganizationItem[] = [
  {
    ...ORGANIZATIONS[0],
    organization: 'LIKISTA Vocational Student Association',
    institution: 'Vocational School of IPB University',
    location: 'Bogor City',
    period: 'Dec 2023 – Oct 2024',
    programs: [
      {
        name: 'Likista Student Olympiad (OMATA) 2024',
        role: 'Chief Executive',
        year: '2024',
        focus: 'Led strategic planning, cross-division coordination, and execution of the student olympiad.',
        linkedProjectId: 'proj-omata-2024',
        photos: [
          {
            src: '/assets/aistudio/omata_panitia_2024.jpg',
            caption: 'OMATA 2024 Organizing Committee Group Photo at Main Venue',
            context: 'Core organizing committee gathered at the IPB Vocational School sports hall.',
          },
          {
            src: '/assets/aistudio/IMG_20261206_181020_42a64570.jpg',
            caption: 'Trophy Presentation by OMATA 2024 Chief Executive',
            context: 'Closing & Awarding Ceremony themed "Dare to Collaborate in Competition".',
          },
          {
            src: '/assets/aistudio/omata_juara_2024.jpg',
            caption: 'OMATA 2024 Category Winners & Overall Champion Documentation',
            context: 'Overall Champion, Futsal, Badminton, Solo Vocal, and Mobile Legends winners.',
          },
          {
            src: '/assets/aistudio/omata_futsal_tim1_2024.jpg',
            caption: 'OMATA 2024 Futsal Tournament Participating Squads',
            context: 'Inter-department Futsal matches across IPB Vocational School programs.',
          },
          {
            src: '/assets/aistudio/omata_futsal_tim2_2024.jpg',
            caption: 'Cross-Program Vocational Futsal Contingents at OMATA 2024',
            context: 'Sportsmanship and collaboration among OMATA 2024 participating teams.',
          },
          {
            src: '/assets/aistudio/IMG-20240516-WA0031_1e620b10.jpg',
            caption: 'LIKISTA Committee Coordination & Pre-Event Preparation Meeting',
            context: 'Cross-division planning session ahead of OMATA 2024.',
          },
        ],
      },
      {
        name: 'National Environmental Competition 2024',
        role: '',
        year: '2024',
        focus:
          'Contributed to organizing the national environmental competition themed "Optimizing Gen Z\'s Role for the Environment in Society 5.0".',
        photos: [
          {
            src: '/assets/aistudio/IMG_2464_5857d838.JPG',
            caption: 'National Environmental Competition (NEC) 2024 Organizing Committee',
            context:
              'Organizing committee group photo of NEC 2024 hosted by LIKISTA Vocational Student Association, IPB University.',
          },
          {
            src: '/assets/aistudio/Muhammad_Fabian_Alagnar__4__3d01f27e.png',
            caption: 'National Environmental Competition (NEC) 2024 Committee Certificate',
            context:
              'Official committee certificate for NEC themed "Optimizing Gen Z\'s Role for the Environment in Society 5.0" (April 21, 2024).',
            isDocument: true,
          },
        ],
      },
    ],
  },
];

const CERTIFICATIONS_EN: CertificationItem[] = [
  {
    ...CERTIFICATIONS[0],
    title: 'Occupational Health & Safety (OHS) Officer',
    issuer: 'LSP Vokasi IPB',
    location: 'Bogor City',
    date: 'Jul 2026',
    schemeType: 'OHS Competency Certification',
    summary: 'Certified competency in workplace OHS implementation, risk assessment, safety inspections, and emergency response.',
    competencyAreas: [
      'Hazard identification & risk assessment (Risk Register)',
      'Facility inspection, work permits & OHS compliance',
      'Emergency preparedness & fire protection systems',
      'OHS & Environmental program reporting',
    ],
  },
];

const SKILLS_EN: SkillItem[] = [
  {
    ...SKILLS[0],
    categoryLabel: 'Technical & Software',
    description: 'Thematic mapping, landslide susceptibility modeling, and spatial data processing.',
  },
  {
    ...SKILLS[1],
    categoryLabel: 'Technical & Software',
    description: '2D/3D engineering drafting, facility layouts, and environmental technical modeling.',
  },
  {
    ...SKILLS[2],
    categoryLabel: 'Technical & Software',
    description: 'Water distribution pipe network hydraulic modeling and pump pressure analysis.',
  },
  {
    ...SKILLS[3],
    categoryLabel: 'Technical & Software',
    description: 'Wind rose visualization and atmospheric dispersion analysis.',
  },
  {
    ...SKILLS[4],
    categoryLabel: 'Technical & Software',
    description: '3D conceptual modeling for wastewater treatment units.',
  },
  {
    ...SKILLS[5],
    categoryLabel: 'Technical & Software',
    description: 'Hazardous/domestic waste inventories, SIMPEL/SKL reporting, annual reports & MFK docs.',
  },
  {
    ...SKILLS[6],
    categoryLabel: 'Technical & Software',
    description: 'Environmental outreach materials, campaign posters, and technical presentations.',
  },
  {
    ...SKILLS[7],
    categoryLabel: 'Environmental Engineering',
    description: 'OHS inspections, work permits, risk registers, fire protection & hospital/electrical safety.',
  },
  {
    ...SKILLS[8],
    categoryLabel: 'Environmental Engineering',
    description: 'Spatial hazard analysis for landslide mitigation & GIS laboratory instruction.',
  },
  {
    ...SKILLS[9],
    categoryLabel: 'Environmental Engineering',
    description: 'WTP operations (intake to filtration), coagulant jar tests, chlorine dosing & water conservation.',
  },
  {
    ...SKILLS[10],
    categoryLabel: 'Environmental Engineering',
    description: 'Phytofiltration tofu wastewater bioremediation & hazardous/domestic waste management.',
  },
  {
    ...SKILLS[11],
    categoryLabel: 'Environmental Engineering',
    description: 'TSP air sampling, water quality testing, waste bank inventories & vegetation surveys.',
  },
  {
    ...SKILLS[12],
    categoryLabel: 'Environmental Engineering',
    description: 'RKL-RPL statutory reporting to environmental agencies and AMDAL document evaluations.',
  },
  {
    ...SKILLS[13],
    categoryLabel: 'Environmental Engineering',
    description: 'Internal water treatment audits and environmental compliance evaluations.',
  },
  {
    ...SKILLS[14],
    name: 'Leadership',
    categoryLabel: 'Soft Skill',
    description: 'Project Lead for bioremediation, Chief Executive of OMATA 2024 & IPB teaching assistant.',
  },
  {
    ...SKILLS[15],
    name: 'Communication',
    categoryLabel: 'Soft Skill',
    description: 'Technical speaker, electrical safety campaigns & laboratory mentorship.',
  },
  {
    ...SKILLS[16],
    name: 'Problem Solving',
    categoryLabel: 'Soft Skill',
    description: 'OHS risk analysis, jar test coagulant optimization & landslide mitigation planning.',
  },
  {
    ...SKILLS[17],
    name: 'Teamwork',
    categoryLabel: 'Soft Skill',
    description: 'Cross-functional collaboration across industrial internships, fieldwork & student orgs.',
  },
  {
    ...SKILLS[18],
    name: 'Time Management',
    categoryLabel: 'Soft Skill',
    description: 'Delivered concurrent internships, teaching assistance & engineering fieldwork on schedule.',
  },
];

export function getLocalizedPortfolioData(lang: Language): LocalizedPortfolioData {
  if (lang === 'en') {
    return {
      profile: PROFILE_EN,
      heroMetrics: HERO_METRICS_EN,
      experiences: EXPERIENCES_EN,
      projects: PROJECTS_EN,
      organizations: ORGANIZATIONS_EN,
      certifications: CERTIFICATIONS_EN,
      skills: SKILLS_EN,
      domainPillars: DOMAIN_PILLARS_EN,
      careerMilestones: CAREER_MILESTONES_EN,
      competencyApplications: COMPETENCY_APPLICATIONS_EN,
      coursework: getCourseworkByLanguage('en'),
    };
  }

  return {
    profile: PROFILE,
    heroMetrics: HERO_METRICS,
    experiences: EXPERIENCES,
    projects: PROJECTS,
    organizations: ORGANIZATIONS,
    certifications: CERTIFICATIONS,
    skills: SKILLS,
    domainPillars: DOMAIN_PILLARS_ID,
    careerMilestones: CAREER_MILESTONES_ID,
    competencyApplications: COMPETENCY_APPLICATIONS_ID,
    coursework: getCourseworkByLanguage('id'),
  };
}

export const UI_COPY = {
  id: {
    nav: {
      overview: 'Ringkasan',
      overviewSub: 'Profil & bidang keahlian',
      experience: 'Riwayat Kerja',
      experienceSub: '5 peran industri & kampus',
      projects: 'Proyek & Riset',
      projectsSub: '6 proyek & organisasi',
      certifications: 'Sertifikasi',
      certificationsSub: 'LSP K3 & unit kompetensi',
      education: 'Studi & Kuliah',
      educationSub: 'IPB University · 52 MK',
      skills: 'Matriks Keahlian',
      skillsSub: '19 kompetensi terapan',
      menuHeading: 'Eksplorasi Portal',
      currentRoleTag: 'Peran Aktif',
      currentRoleTitle: 'HSE Intern · Mayapada Hospital',
      currentRoleSub: 'Jakarta Selatan · Sep 2026 – Kini',
      certBadge: 'LSP K3',
      light: 'Terang',
      dark: 'Gelap',
      previewCv: 'CV & Portofolio',
      viewCvShort: 'CV & Portofolio',
      emailCopied: 'Email tersalin',
      copyEmailTitle: 'Salin alamat email',
      openLinkedInTitle: 'Buka profil LinkedIn',
      openInstagramTitle: 'Buka Instagram @alagnarr',
      callPhoneTitle: 'Hubungi via telepon',
      openSidebar: 'Buka menu sidebar',
      closeSidebar: 'Tutup menu sidebar',
      langGroupLabel: 'Pilih bahasa tampilan',
      themeGroupLabel: 'Pengaturan tema tampilan',
    },
    header: {
      portal: 'Portal',
      tabs: {
        overview: 'Ringkasan',
        experience: 'Riwayat Kerja & Magang',
        projects: 'Proyek & Riset',
        certifications: 'Sertifikasi',
        education: 'Riwayat Studi & Mata Kuliah',
        skills: 'Matriks Keahlian',
      },
      searchPlaceholder: 'Cari proyek, keahlian, mata kuliah...',
      searchAria: 'Pencarian global portofolio',
      clearQuery: 'Hapus kata kunci',
      quickKeywords: 'Kata kunci cepat',
      shortcutHint: 'Tekan 1–6 pindah tab',
      noResultsTitle: (q: string) => `Tidak ada hasil untuk "${q}"`,
      noResultsHint: 'Coba kata kunci lain seperti QGIS, HSE, Mayapada, AMDAL, atau Hidrologi.',
      types: {
        experience: 'Riwayat Kerja',
        project: 'Proyek & Riset',
        organization: 'Organisasi',
        certification: 'Sertifikasi',
        coursework: 'Mata Kuliah',
        skill: 'Keahlian',
      },
    },
    overview: {
      ctaExperience: 'Riwayat Kerja',
      ctaProjects: 'Lihat Proyek',
      ctaCv: 'CV & Portofolio',
      domainMapTitle: 'Peta Bidang Keahlian',
      openPrefix: 'Buka',
      timelineTitle: 'Linimasa Singkat (2023 – 2026)',
      viewRoleDetail: 'Lihat Detail Peran',
      prevYear: 'Tahun sebelumnya',
      nextYear: 'Tahun berikutnya',
      achievementsHeading: 'Ringkasan Pencapaian Utama',
      achievementsSub: 'Data terverifikasi dari riwayat studi, magang & proyek lapangan',
      achievements: {
        projectsLabel: 'Proyek & Riset',
        projectsContext: 'Portal HSE, GIS Longsor & Bioremediasi',
        experienceLabel: 'Pengalaman & Instansi',
        experienceContext: 'Mayapada, PLN, Tirta Asasta, DLH & IPB',
        certLabel: 'Sertifikasi LSP K3',
        certContext: 'Petugas K3 · LSP Vokasi IPB (2026)',
        gpaLabel: 'IPK IPB University',
        gpaContext: 'S.Tr.T.L. · Skala 4.00',
      },
    },
    experience: {
      title: 'Riwayat Kerja & Magang',
      filters: {
        all: (n: number) => `Semua (${n})`,
        hse: 'HSE & K3',
        water: 'Water Treatment',
        environment: 'Tata Lingkungan',
        academic: 'Akademik',
      },
      newest: 'Terbaru',
      oldest: 'Terlama',
      active: 'Aktif',
      typeLabel: {
        Magang: 'Magang',
        'Pengalaman Kerja': 'Pengalaman Kerja',
      },
      keyDeliverable: 'Keluaran Utama:',
      competencies: 'Kompetensi:',
      prev: 'Sebelumnya',
      next: 'Berikutnya',
      documentationTitle: 'Dokumentasi Kegiatan',
      photoCount: (n: number) => `${n} Foto`,
      expandPhoto: 'Perbesar foto',
      closePreview: 'Tutup pratinjau',
      prevPhoto: 'Foto sebelumnya',
      nextPhoto: 'Foto berikutnya',
    },
    projects: {
      title: 'Proyek & Organisasi',
      filters: {
        all: (n: number) => `Semua (${n})`,
        researchGis: 'Riset & GIS',
        wasteTreatment: 'Limbah',
        conservation: 'Proyek Lapangan',
        organization: (n: number) => `Organisasi (${n})`,
      },
      searchPlaceholder: 'Cari proyek...',
      notFound: 'Proyek tidak ditemukan.',
      resetFilter: 'Reset Filter',
      evidenceMapAndPhoto: (n: number) => `${n} Bukti (Peta GIS & Foto)`,
      evidencePhotosOnly: (n: number) => `${n} Foto Dokumentasi`,
      detail: 'Detail',
      keyImpact: 'Hasil Utama',
      skillsLabel: 'Keahlian:',
      prev: 'Sebelumnya',
      next: 'Berikutnya',
      closeDetail: 'Tutup detail proyek',
      zoomIn: 'Perbesar tampilan',
      zoomOut: 'Perkecil tampilan',
      sortFilterLabel: 'Urutkan & Filter',
      sortByHeading: 'Urutkan Proyek',
      filterYearHeading: 'Tahun',
      filterAgencyHeading: 'Instansi / Lembaga Pendukung',
      allYears: 'Semua Tahun',
      allAgencies: 'Semua Instansi',
      fundingAgencyLabel: 'Instansi Pendukung',
      sortOptions: {
        yearDesc: 'Tahun (Terbaru)',
        yearAsc: 'Tahun (Terlama)',
        agencyAsc: 'Instansi Pendukung (A–Z)',
        agencyDesc: 'Instansi Pendukung (Z–A)',
      },
    },
    certifications: {
      title: 'Sertifikasi Kompetensi',
      badge: 'LSP Vokasi IPB · Terverifikasi',
      unitPrefix: 'Unit',
      competencyHeading: 'Ruang Lingkup Unit Kompetensi',
      degreeFull: (deg: string) => `Sarjana Terapan Teknik & Manajemen Lingkungan (${deg})`,
      gpaLabel: 'IPK',
      thesisHeader: 'Tugas Akhir · Bukti Survei Lapangan',
      openDetail: 'Buka Detail',
      thesisTitle:
        'Pemetaan Kerentanan Tanah Longsor & Mitigasi Desa Tangguh Bencana (Kel. Mulyaharja, Bogor).',
      courseworkTitle: 'Daftar Mata Kuliah Ditempuh',
      courseworkMeta: (count: number) => `${count} Mata Kuliah · 8 Semester`,
      courseworkSearchPlaceholder: 'Cari mata kuliah (mis. K3, GIS, AMDAL)...',
      semesterShort: (n: number) => `Sem ${n}`,
      semesterFull: (n: number) => `Semester ${n}`,
      allSemesters: 'Semua',
      noCourseMatch: 'Mata kuliah tidak ditemukan.',
      resetCourseFilter: 'Tampilkan semua',
    },
    education: {
      title: 'Riwayat Studi & Mata Kuliah',
      badge: (gpa: string) => `IPB University · IPK ${gpa}`,
    },
    skills: {
      title: 'Matriks Keahlian',
      tabs: {
        all: (n: number) => `Semua (${n})`,
        technical: 'Software',
        environmental: 'Lingkungan',
        soft: 'Soft Skill',
      },
      searchPlaceholder: 'Cari QGIS, AutoCAD...',
      evidenceCount: (n: number) => `${n} bukti`,
      expCoverage: 'Penerapan di Riwayat Kerja',
      projCoverage: 'Penerapan di Proyek & Riset',
      relatedExp: 'Riwayat Kerja Terkait',
      relatedProj: 'Proyek Terkait',
    },
    readingTime: {
      underOne: '< 1 mnt baca',
      approx: (m: number) => `~${m} mnt baca`,
      tooltip: (w: number) => `Perkiraan waktu baca berdasarkan ${w} kata`,
    },
    cvModal: {
      subtitle: (uni: string) => `Dokumen resmi CV (PDF) · ${uni}`,
      downloadPdf: 'Unduh PDF',
      close: 'Tutup pratinjau CV',
      emailCopied: 'Email disalin ke papan klip',
      phoneCopied: 'Nomor telepon disalin ke papan klip',
    },
    fab: {
      quickContact: 'Kontak Cepat',
      email: 'Email',
      copyEmail: 'Salin alamat email',
      linkedin: 'LinkedIn',
      linkedinSub: 'Profil Muhammad Fabian Alagnar',
      instagram: 'Instagram',
      phone: 'Telepon',
      openMenu: 'Buka menu kontak cepat',
      closeMenu: 'Tutup menu kontak cepat',
    },
    scrollProgress: {
      ariaLabel: 'Progres gulir bagian saat ini',
    },
    quickJump: {
      label: 'Lompat ke',
      stickyLabel: 'Lompat',
      experienceAria: 'Navigasi cepat riwayat kerja & magang',
      projectsAria: 'Navigasi cepat proyek & organisasi',
      certificationsAria: 'Navigasi cepat sertifikasi kompetensi',
      educationAria: 'Navigasi cepat studi & mata kuliah',
      skillsAria: 'Navigasi cepat matriks keahlian',
      groupExperience: 'Riwayat Kerja & Magang',
      groupProjects: 'Proyek & Riset',
      groupOrg: 'Organisasi',
      groupCertUnits: 'Sertifikasi Kompetensi',
      certItemTitle: 'Sertifikasi Petugas K3',
      certItemSub: 'LSP Vokasi IPB · 4 Unit Kompetensi',
      groupEducation: 'Studi & Kurikulum',
      educationTitle: 'IPB University · S.Tr.T.L.',
      educationSub: 'IPK 3.52 · Tugas Akhir Longsor',
      courseworkItemTitle: 'Daftar Mata Kuliah (52 MK)',
      courseworkItemSub: 'Semester 1 – 8',
    },
  },
  en: {
    nav: {
      overview: 'Overview',
      overviewSub: 'Profile & core expertise',
      experience: 'Work Experience',
      experienceSub: '5 industry & campus roles',
      projects: 'Projects & Research',
      projectsSub: '6 projects & leadership',
      certifications: 'Certifications',
      certificationsSub: 'LSP OHS & competencies',
      education: 'Education',
      educationSub: 'IPB University · 52 Courses',
      skills: 'Skills Matrix',
      skillsSub: '19 applied competencies',
      menuHeading: 'Portal Navigation',
      currentRoleTag: 'Active Role',
      currentRoleTitle: 'HSE Intern · Mayapada Hospital',
      currentRoleSub: 'South Jakarta · Sep 2026 – Present',
      certBadge: 'LSP OHS',
      light: 'Light',
      dark: 'Dark',
      previewCv: 'CV & Portfolio',
      viewCvShort: 'CV & Portfolio',
      emailCopied: 'Email copied',
      copyEmailTitle: 'Copy email address',
      openLinkedInTitle: 'Open LinkedIn profile',
      openInstagramTitle: 'Open Instagram @alagnarr',
      callPhoneTitle: 'Call phone number',
      openSidebar: 'Open sidebar menu',
      closeSidebar: 'Close sidebar menu',
      langGroupLabel: 'Select display language',
      themeGroupLabel: 'Display theme switcher',
    },
    header: {
      portal: 'Portal',
      tabs: {
        overview: 'Overview',
        experience: 'Work & Internship History',
        projects: 'Projects & Research',
        certifications: 'Certifications',
        education: 'Education & Coursework',
        skills: 'Skills Matrix',
      },
      searchPlaceholder: 'Search projects, skills, courses...',
      searchAria: 'Global portfolio search',
      clearQuery: 'Clear search query',
      quickKeywords: 'Quick keywords',
      shortcutHint: 'Press 1–6 to switch tabs',
      noResultsTitle: (q: string) => `No matches for "${q}"`,
      noResultsHint: 'Try keywords like QGIS, HSE, Mayapada, AMDAL, or Hydrology.',
      types: {
        experience: 'Experience',
        project: 'Project & Research',
        organization: 'Organization',
        certification: 'Certification',
        coursework: 'Coursework',
        skill: 'Skill',
      },
    },
    overview: {
      ctaExperience: 'Work History',
      ctaProjects: 'Explore Projects',
      ctaCv: 'CV & Portfolio',
      domainMapTitle: 'Expertise Domain Map',
      openPrefix: 'Open',
      timelineTitle: 'Career Snapshot (2023 – 2026)',
      viewRoleDetail: 'View Role Details',
      prevYear: 'Previous year',
      nextYear: 'Next year',
      achievementsHeading: 'Key Achievements Summary',
      achievementsSub: 'Verified metrics across internships, research & certifications',
      achievements: {
        projectsLabel: 'Projects & Research',
        projectsContext: 'HSE Portal, Landslide GIS & Bioremediation',
        experienceLabel: 'Field & Industry Roles',
        experienceContext: 'Mayapada, PLN, Tirta Asasta, DLH & IPB',
        certLabel: 'Certifications Earned',
        certContext: 'LSP OHS Officer · IPB Vocational (2026)',
        gpaLabel: 'IPB University GPA',
        gpaContext: 'S.Tr.T.L. · 4.00 Scale',
      },
    },
    experience: {
      title: 'Work & Internship History',
      filters: {
        all: (n: number) => `All (${n})`,
        hse: 'HSE & Safety',
        water: 'Water Treatment',
        environment: 'Env. Governance',
        academic: 'Academic',
      },
      newest: 'Newest',
      oldest: 'Oldest',
      active: 'Active',
      typeLabel: {
        Magang: 'Internship',
        'Pengalaman Kerja': 'Work Experience',
      },
      keyDeliverable: 'Key Deliverable:',
      competencies: 'Competencies:',
      prev: 'Previous',
      next: 'Next',
      documentationTitle: 'Activity Documentation',
      photoCount: (n: number) => `${n} Photos`,
      expandPhoto: 'Expand photo',
      closePreview: 'Close preview',
      prevPhoto: 'Previous photo',
      nextPhoto: 'Next photo',
    },
    projects: {
      title: 'Projects & Organizations',
      filters: {
        all: (n: number) => `All (${n})`,
        researchGis: 'Research & GIS',
        wasteTreatment: 'Wastewater',
        conservation: 'Field Projects',
        organization: (n: number) => `Organizations (${n})`,
      },
      searchPlaceholder: 'Search projects...',
      notFound: 'No matching projects found.',
      resetFilter: 'Reset Filter',
      evidenceMapAndPhoto: (n: number) => `${n} Evidence Items (GIS Maps & Photos)`,
      evidencePhotosOnly: (n: number) => `${n} Field Photos`,
      detail: 'Details',
      keyImpact: 'Key Outcome',
      skillsLabel: 'Skills:',
      prev: 'Previous',
      next: 'Next',
      closeDetail: 'Close project details',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      sortFilterLabel: 'Sort & Filter',
      sortByHeading: 'Sort Projects',
      filterYearHeading: 'Year',
      filterAgencyHeading: 'Funding Agency / Sponsor',
      allYears: 'All Years',
      allAgencies: 'All Agencies',
      fundingAgencyLabel: 'Funding Agency',
      sortOptions: {
        yearDesc: 'Year (Newest)',
        yearAsc: 'Year (Oldest)',
        agencyAsc: 'Funding Agency (A–Z)',
        agencyDesc: 'Funding Agency (Z–A)',
      },
    },
    certifications: {
      title: 'Certifications',
      badge: 'LSP Vokasi IPB · Verified',
      unitPrefix: 'Unit',
      competencyHeading: 'Competency Scope & Units',
      degreeFull: (deg: string) => `Applied Bachelor of Environmental Engineering & Management (${deg})`,
      gpaLabel: 'GPA',
      thesisHeader: 'Final Thesis · Field Survey Evidence',
      openDetail: 'Open Details',
      thesisTitle:
        'Landslide Susceptibility Mapping & Disaster-Resilient Village Mitigation (Mulyaharja, Bogor).',
      courseworkTitle: 'Completed University Coursework',
      courseworkMeta: (count: number) => `${count} Courses · 8 Semesters`,
      courseworkSearchPlaceholder: 'Search courses (e.g. OHS, GIS, AMDAL)...',
      semesterShort: (n: number) => `Sem ${n}`,
      semesterFull: (n: number) => `Semester ${n}`,
      allSemesters: 'All',
      noCourseMatch: 'No matching courses found.',
      resetCourseFilter: 'Show all',
    },
    education: {
      title: 'Education & Coursework',
      badge: (gpa: string) => `IPB University · GPA ${gpa}`,
    },
    skills: {
      title: 'Skills Matrix',
      tabs: {
        all: (n: number) => `All (${n})`,
        technical: 'Software',
        environmental: 'Environmental',
        soft: 'Soft Skills',
      },
      searchPlaceholder: 'Search QGIS, AutoCAD...',
      evidenceCount: (n: number) => `${n} proof${n === 1 ? '' : 's'}`,
      expCoverage: 'Applied in Work History',
      projCoverage: 'Applied in Projects & Research',
      relatedExp: 'Related Work History',
      relatedProj: 'Related Projects',
    },
    readingTime: {
      underOne: '< 1 min read',
      approx: (m: number) => `~${m} min read`,
      tooltip: (w: number) => `Estimated reading time based on ${w} words`,
    },
    cvModal: {
      subtitle: (uni: string) => `Official CV Document (PDF) · ${uni}`,
      downloadPdf: 'Download PDF',
      close: 'Close CV preview',
      emailCopied: 'Email copied to clipboard',
      phoneCopied: 'Phone number copied to clipboard',
    },
    fab: {
      quickContact: 'Quick Contact',
      email: 'Email',
      copyEmail: 'Copy email address',
      linkedin: 'LinkedIn',
      linkedinSub: 'Muhammad Fabian Alagnar Profile',
      instagram: 'Instagram',
      phone: 'Phone',
      openMenu: 'Open quick contact menu',
      closeMenu: 'Close quick contact menu',
    },
    scrollProgress: {
      ariaLabel: 'Current section scroll progress',
    },
    quickJump: {
      label: 'Jump to',
      stickyLabel: 'Jump',
      experienceAria: 'Quick jump to work or internship role',
      projectsAria: 'Quick jump to project or organization',
      certificationsAria: 'Quick jump to certifications',
      educationAria: 'Quick jump to education or coursework',
      skillsAria: 'Quick jump to skill',
      groupExperience: 'Work & Internship Roles',
      groupProjects: 'Projects & Research',
      groupOrg: 'Organizations',
      groupCertUnits: 'Certifications',
      certItemTitle: 'OHS Officer Certification',
      certItemSub: 'LSP Vokasi IPB · 4 Competency Units',
      groupEducation: 'Education & Curriculum',
      educationTitle: 'IPB University · S.Tr.T.L.',
      educationSub: 'GPA 3.52 · Landslide Thesis',
      courseworkItemTitle: 'University Coursework (52)',
      courseworkItemSub: 'Semesters 1 – 8',
    },
  },
} as const;

export type UiCopy = (typeof UI_COPY)['id'] | (typeof UI_COPY)['en'];
