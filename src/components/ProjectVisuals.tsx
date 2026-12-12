import { ProjectItem } from '../data/portfolioData';

interface ProjectVisualProps {
  motif: ProjectItem['visualMotif'];
  compact?: boolean;
}

export function ProjectVisual({ motif, compact = false }: ProjectVisualProps) {
  const heightClass = compact ? 'h-32' : 'h-48 sm:h-52';

  switch (motif) {
    case 'contour':
      return (
        <div
          className={`w-full ${heightClass} bg-[#EDF6FC] dark:bg-[#0C1D2E] overflow-hidden relative transition-colors`}
        >
          <svg
            viewBox="0 0 560 220"
            className="w-full h-full object-cover"
            aria-hidden="true"
          >
            <g fill="none" className="stroke-sky-300 dark:stroke-sky-800/80" strokeWidth="1.2">
              <path d="M-20,185 C80,145 140,175 235,120 C330,65 420,90 580,35" />
              <path d="M-20,155 C75,115 150,145 245,92 C335,40 430,64 580,15" />
              <path d="M-20,210 C90,175 165,195 260,148 C350,102 445,122 580,75" />
            </g>
            <g fill="none" className="stroke-sky-600 dark:stroke-sky-400">
              <ellipse cx="265" cy="112" rx="115" ry="52" strokeOpacity="0.35" strokeWidth="1.2" />
              <ellipse cx="265" cy="112" rx="76" ry="33" strokeOpacity="0.6" strokeWidth="1.3" />
              <ellipse cx="265" cy="112" rx="38" ry="16" strokeWidth="1.7" />
            </g>
            <g
              className="stroke-sky-400/70 dark:stroke-sky-600/60"
              strokeWidth="0.9"
              strokeDasharray="3 4"
            >
              <line x1="265" y1="18" x2="265" y2="202" />
              <line x1="60" y1="112" x2="490" y2="112" />
            </g>
            <circle cx="265" cy="112" r="4.5" className="fill-sky-600 dark:fill-sky-400" />
            <text
              x="278"
              y="108"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
              className="fill-[#0C1D2E] dark:fill-sky-100"
            >
              Mulyaharja · Elevasi &amp; Lereng
            </text>
          </svg>
        </div>
      );

    case 'bioreactor':
      return (
        <div
          className={`w-full ${heightClass} bg-[#EEF7FC] dark:bg-[#0C1D2E] overflow-hidden relative transition-colors`}
        >
          <svg viewBox="0 0 420 200" className="w-full h-full" aria-hidden="true">
            <g fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.5">
              <rect x="48" y="56" width="84" height="90" rx="6" />
              <rect x="168" y="42" width="84" height="104" rx="6" />
              <rect x="288" y="64" width="84" height="82" rx="6" />
              <path d="M132,94 L168,94" />
              <path d="M252,98 L288,98" />
              <path d="M56,112 Q90,104 124,112" strokeOpacity="0.5" />
              <path d="M176,96 Q210,88 244,96" strokeOpacity="0.65" />
              <path d="M296,118 Q330,112 364,118" strokeOpacity="0.8" />
            </g>
            <g
              fontSize="9.5"
              fontFamily="IBM Plex Mono, monospace"
              className="fill-[#325067] dark:fill-sky-200/80"
              textAnchor="middle"
            >
              <text x="90" y="164">Influen</text>
              <text x="210" y="164">Bioremediasi</text>
              <text x="330" y="164">Efluen Aman</text>
            </g>
          </svg>
        </div>
      );

    case 'wastewater':
      return (
        <div
          className={`w-full ${heightClass} bg-[#EEF7FC] dark:bg-[#0C1D2E] overflow-hidden transition-colors`}
        >
          <svg viewBox="0 0 360 150" className="w-full h-full" aria-hidden="true">
            <g fill="none" className="stroke-sky-300 dark:stroke-sky-800" strokeWidth="1.2">
              <path d="M24,48 H336" />
              <path d="M24,78 H336" />
              <path d="M24,108 H336" />
            </g>
            <g className="fill-white dark:fill-[#11253A] stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.3">
              <rect x="52" y="34" width="52" height="88" rx="4" />
              <rect x="154" y="34" width="52" height="88" rx="4" />
              <rect x="256" y="34" width="52" height="88" rx="4" />
            </g>
            <g className="fill-sky-500/25 dark:fill-sky-400/25">
              <rect x="58" y="64" width="40" height="52" rx="2" />
              <rect x="160" y="76" width="40" height="40" rx="2" />
              <rect x="262" y="88" width="40" height="28" rx="2" />
            </g>
          </svg>
        </div>
      );

    case 'audit':
      return (
        <div
          className={`w-full ${heightClass} bg-[#EEF7FC] dark:bg-[#0C1D2E] overflow-hidden transition-colors`}
        >
          <svg viewBox="0 0 360 150" className="w-full h-full" aria-hidden="true">
            <g fill="none" className="stroke-sky-300 dark:stroke-sky-800" strokeWidth="1.1">
              <circle cx="180" cy="75" r="52" />
              <circle cx="180" cy="75" r="34" />
              <circle cx="180" cy="75" r="16" />
              <line x1="180" y1="18" x2="180" y2="132" />
              <line x1="122" y1="75" x2="238" y2="75" />
            </g>
            <polygon
              points="180,31 220,66 206,112 146,104 142,58"
              className="fill-sky-500/20 dark:fill-sky-400/20 stroke-sky-600 dark:stroke-sky-400"
              strokeWidth="1.6"
            />
          </svg>
        </div>
      );

    case 'sanitation':
      return (
        <div
          className={`w-full ${heightClass} bg-[#EEF7FC] dark:bg-[#0C1D2E] overflow-hidden transition-colors`}
        >
          <svg viewBox="0 0 360 150" className="w-full h-full" aria-hidden="true">
            <g fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.5">
              <path
                d="M180,26 C180,26 144,68 144,92 C144,112 160,126 180,126 C200,126 216,112 216,92 C216,68 180,26 180,26 Z"
                className="fill-sky-500/15 dark:fill-sky-400/15"
              />
              <path d="M164,95 C164,104 171,111 180,111" strokeOpacity="0.65" />
            </g>
            <g className="stroke-sky-300 dark:stroke-sky-800" strokeWidth="1" fill="none">
              <circle cx="180" cy="86" r="56" strokeDasharray="3 5" />
            </g>
          </svg>
        </div>
      );

    case 'hydrology':
      return (
        <div
          className={`w-full ${heightClass} bg-[#EEF7FC] dark:bg-[#0C1D2E] overflow-hidden transition-colors`}
        >
          <svg viewBox="0 0 360 150" className="w-full h-full" aria-hidden="true">
            <g fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.4">
              <path d="M20,58 Q90,34 180,58 T340,58" strokeOpacity="0.35" />
              <path d="M20,78 Q90,54 180,78 T340,78" strokeOpacity="0.65" />
              <path d="M20,98 Q90,74 180,98 T340,98" />
            </g>
          </svg>
        </div>
      );

    case 'ecology':
    default:
      return (
        <div
          className={`w-full ${heightClass} bg-[#EEF7FC] dark:bg-[#0C1D2E] overflow-hidden transition-colors`}
        >
          <svg viewBox="0 0 360 150" className="w-full h-full" aria-hidden="true">
            <g fill="none" className="stroke-sky-300 dark:stroke-sky-800" strokeWidth="1">
              <rect x="65" y="24" width="230" height="102" />
              <line x1="142" y1="24" x2="142" y2="126" />
              <line x1="218" y1="24" x2="218" y2="126" />
              <line x1="65" y1="75" x2="295" y2="75" />
            </g>
            <g
              className="fill-sky-500/20 dark:fill-sky-400/20 stroke-sky-600 dark:stroke-sky-400"
              strokeWidth="1.3"
            >
              <circle cx="104" cy="50" r="14" />
              <circle cx="180" cy="52" r="18" />
              <circle cx="256" cy="48" r="11" />
              <circle cx="104" cy="100" r="10" />
              <circle cx="180" cy="102" r="13" />
              <circle cx="256" cy="98" r="16" />
            </g>
          </svg>
        </div>
      );
  }
}
