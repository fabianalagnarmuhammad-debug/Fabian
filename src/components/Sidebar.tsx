import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Compass,
  Copy,
  FileText,
  FolderKanban,
  GraduationCap,
  Instagram,
  Layers,
  Linkedin,
  MapPin,
  Menu,
  Moon,
  PanelLeftClose,
  Phone,
  Sun,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useToast } from '../context/ToastContext';
import { Tooltip } from './Tooltip';

export type PortalTab =
  | 'overview'
  | 'experience'
  | 'projects'
  | 'certifications'
  | 'education'
  | 'skills';

interface SidebarProps {
  activeTab: PortalTab;
  onSelectTab: (tab: PortalTab) => void;
  onJumpToActiveRole: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenCv: () => void;
  desktopOpen: boolean;
  onToggleDesktopSidebar: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  onJumpToActiveRole,
  isDark,
  onToggleTheme,
  onOpenCv,
  desktopOpen,
  onToggleDesktopSidebar,
}: SidebarProps) {
  const { lang, data, t } = useLanguage();
  const toast = useToast();
  const profile = data.profile;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [mobileOpen]);

  const themeToggleTooltip = isDark
    ? lang === 'en'
      ? 'Switch to Light Mode'
      : 'Beralih ke Light Mode'
    : lang === 'en'
    ? 'Switch to Dark Mode'
    : 'Beralih ke Dark Mode';

  const navItems: {
    id: PortalTab;
    label: string;
    subtitle: string;
    count?: string;
    shortcut: string;
    icon: typeof Compass;
  }[] = [
    {
      id: 'overview',
      label: t.nav.overview,
      subtitle: t.nav.overviewSub,
      shortcut: '1',
      icon: Compass,
    },
    {
      id: 'experience',
      label: t.nav.experience,
      subtitle: t.nav.experienceSub,
      count: String(data.experiences.length),
      shortcut: '2',
      icon: Briefcase,
    },
    {
      id: 'projects',
      label: t.nav.projects,
      subtitle: t.nav.projectsSub,
      count: String(data.projects.length),
      shortcut: '3',
      icon: FolderKanban,
    },
    {
      id: 'certifications',
      label: t.nav.certifications,
      subtitle: t.nav.certificationsSub,
      count: t.nav.certBadge,
      shortcut: '4',
      icon: Award,
    },
    {
      id: 'education',
      label: t.nav.education,
      subtitle: t.nav.educationSub,
      count: profile.gpa,
      shortcut: '5',
      icon: GraduationCap,
    },
    {
      id: 'skills',
      label: t.nav.skills,
      subtitle: t.nav.skillsSub,
      count: String(data.skills.length),
      shortcut: '6',
      icon: Layers,
    },
  ];

  const handleSelect = (tab: PortalTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      toast.success(t.nav.emailCopied, profile.email);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const renderSidebarBody = (layoutPrefix: string) => (
    <div className="flex flex-col h-full ios-glass-sidebar transition-colors duration-200">
      {/* Top Executive Profile Header */}
      <div className="px-4 pt-5 pb-4 border-b border-white/50 dark:border-white/10">
        {/* Location Micro-Bar + Desktop Collapse Toggle */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-3">
          <span className="inline-flex items-center gap-1 min-w-0 truncate">
            <MapPin className="w-3 h-3 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            <span className="truncate">{profile.shortLocation}</span>
          </span>
          {layoutPrefix === 'desktop-nav' && (
            <Tooltip
              content={lang === 'en' ? 'Hide sidebar' : 'Tutup sidebar'}
              shortcut="Ctrl+B"
              side="right"
            >
              <button
                type="button"
                onClick={onToggleDesktopSidebar}
                aria-label={t.nav.closeSidebar}
                className="w-7 h-7 rounded-[9px] neu-btn flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 shrink-0 cursor-pointer active:scale-[0.96]"
              >
                <PanelLeftClose className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </Tooltip>
          )}
        </div>

        {/* Interactive Portrait + Name */}
        <div className="flex items-center gap-3.5">
          <Tooltip
            content={lang === 'en' ? 'Back to Overview' : 'Kembali ke Ringkasan'}
            side="right"
          >
            <button
              type="button"
              onClick={() => handleSelect('overview')}
              aria-label={t.nav.overview}
              className="group relative w-14 h-16 rounded-[14px] overflow-hidden bg-white/80 dark:bg-slate-800/80 ring-1 ring-white/80 dark:ring-white/15 hover:ring-sky-400/75 shadow-[0_6px_14px_-6px_rgba(15,23,42,0.18)] hover:shadow-[0_10px_22px_-6px_rgba(14,165,233,0.28)] hover:-translate-y-0.5 hover:scale-[1.03] active:scale-[0.97] shrink-0 cursor-pointer"
            >
              {!imgFailed ? (
                <img
                  src={profile.portraitUrl}
                  alt={`Foto ${profile.fullName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-display font-bold text-slate-700 dark:text-slate-200 text-sm">
                  MFA
                </div>
              )}
            </button>
          </Tooltip>

          <div className="min-w-0">
            <p className="font-display text-[15px] font-bold tracking-[-0.015em] text-slate-900 dark:text-slate-50 leading-tight">
              Muhammad Fabian Alagnar
            </p>
            <p className="text-xs font-semibold text-sky-700 dark:text-sky-400 mt-1 leading-snug">
              {profile.degree} · {profile.headlineRole}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {profile.university}
            </p>
          </div>
        </div>

        {/* Clickable Academic & Credential Micro-Strip */}
        <div className="mt-3.5 px-3 py-2 rounded-[12px] ios-grouped-inset flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => handleSelect('education')}
            className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <span className="font-semibold text-slate-900 dark:text-slate-100">{profile.gpa}</span>{' '}
            <span>{t.certifications.gpaLabel}</span>
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <button
            type="button"
            onClick={() => handleSelect('certifications')}
            className="font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
          >
            {t.nav.certBadge}
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <button
            type="button"
            onClick={() => handleSelect('skills')}
            className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            HSE / GIS
          </button>
        </div>
      </div>

      {/* Primary Sidebar Navigation (iOS Settings-Style Grouped Section) */}
      <nav
        aria-label="Navigasi portal portofolio"
        className="flex-1 px-3.5 py-4 overflow-y-auto flex flex-col justify-between gap-3.5"
      >
        <div className="space-y-1.5">
          <p className="px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
            {t.nav.menuHeading}
          </p>

          <div className="ios-grouped-inset rounded-[16px] p-1.5 space-y-1">

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isDesktopNav = layoutPrefix === 'desktop-nav';
            return (
              <Tooltip
                key={item.id}
                content={`${item.label} · ${item.subtitle}`}
                shortcut={item.shortcut}
                side={isDesktopNav ? 'right' : 'top'}
                disabled={!isDesktopNav}
              >
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-[12px] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                    isActive
                      ? 'text-white dark:text-slate-950 active:scale-[0.98]'
                      : 'ios-nav-item text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${layoutPrefix}-active-pill`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-[12px] bg-gradient-to-br from-slate-800 to-slate-950 dark:from-white dark:to-slate-200 shadow-[0_6px_16px_-6px_rgba(15,23,42,0.42)]"
                      aria-hidden="true"
                    />
                  )}

                  <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 transition-all duration-[250ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
                        isActive
                          ? 'bg-white/15 dark:bg-slate-950/10 text-white dark:text-slate-950'
                          : 'neu-btn text-slate-600 dark:text-slate-300 group-hover:text-sky-700 dark:group-hover:text-sky-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>

                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold leading-tight truncate whitespace-nowrap">
                        {item.label}
                      </span>
                      <span
                        className={`block text-[11px] leading-tight truncate mt-0.5 ${
                          isActive
                            ? 'text-slate-300 dark:text-slate-600'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.subtitle}
                      </span>
                    </span>
                  </span>

                  <span className="relative z-10 flex items-center gap-1.5 shrink-0">
                    {item.count && (
                      <span
                        className={`text-[11px] font-mono tabular-nums font-semibold ${
                          isActive
                            ? 'text-slate-300 dark:text-slate-700'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                    <kbd
                      className={`hidden lg:inline-flex items-center justify-center w-4 h-4 text-[10px] font-mono rounded transition-opacity ${
                        isActive
                          ? 'bg-white/15 dark:bg-slate-950/12 text-slate-200 dark:text-slate-800 opacity-95'
                          : 'bg-white/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {item.shortcut}
                    </kbd>
                  </span>
                </button>
              </Tooltip>
            );
          })}
          </div>
        </div>

        {/* Interactive Active Role Spotlight (Soft UI Quick-Action Tile) */}
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onJumpToActiveRole();
          }}
          className="group w-full text-left p-3.5 rounded-[16px] neu-tile cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-sky-700 dark:text-sky-400">
            <span>{t.nav.currentRoleTag}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
          <p className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-1 truncate">
            {t.nav.currentRoleTitle}
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 truncate">
            {t.nav.currentRoleSub}
          </p>
        </button>
      </nav>

      {/* Bottom Compact Utility Dock */}
      <div className="p-3.5 border-t border-white/50 dark:border-white/10 bg-white/35 dark:bg-slate-950/35 space-y-2.5">
        {/* Soft UI Neumorphic Theme Toggle Switch with Explicit State-Aware Hover Tooltip */}
        <Tooltip content={themeToggleTooltip} side="top" delayMs={180}>
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label={themeToggleTooltip}
            onClick={onToggleTheme}
            className="w-full grid grid-cols-2 gap-1 p-1 rounded-[12px] neu-well active:scale-[0.97] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <span
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-[9px] text-xs font-semibold transition-all duration-[250ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
                !isDark
                  ? 'neu-thumb text-slate-900'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.nav.light}</span>
            </span>
            <span
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-[9px] text-xs font-semibold transition-all duration-[250ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
                isDark
                  ? 'neu-thumb text-slate-50'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.nav.dark}</span>
            </span>
          </button>
        </Tooltip>

        {/* Primary Action: Preview & Download CV PDF */}
        <Tooltip
          content={lang === 'en' ? 'Open & download CV PDF' : 'Buka pratinjau & unduh CV PDF'}
          side="top"
        >
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenCv();
            }}
            className="group w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 neu-btn-primary rounded-[12px] cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.nav.previewCv}</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </Tooltip>

        {/* Quick Connect Bar: Soft UI Tactile Buttons */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <Tooltip
            content={copiedEmail ? t.nav.emailCopied : t.nav.copyEmailTitle}
            side="top"
          >
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={t.nav.copyEmailTitle}
              className="flex-1 min-w-0 flex items-center gap-1.5 px-2.5 py-2 rounded-[10px] neu-btn text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white cursor-pointer"
            >
              {copiedEmail ? (
                <Check className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              )}
              <span className="truncate">{copiedEmail ? t.nav.emailCopied : profile.email}</span>
            </button>
          </Tooltip>

          <Tooltip content={t.nav.openLinkedInTitle} side="top">
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.nav.openLinkedInTitle}
              className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 shrink-0"
            >
              <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </Tooltip>

          <Tooltip content={t.nav.openInstagramTitle} side="top">
            <a
              href={profile.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.nav.openInstagramTitle}
              className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 shrink-0"
            >
              <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </Tooltip>

          <Tooltip content={t.nav.callPhoneTitle} side="top">
            <a
              href={profile.phoneHref}
              aria-label={t.nav.callPhoneTitle}
              className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 shrink-0"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </Tooltip>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Compact Thumb-Friendly Mobile Header (hidden on desktop lg+) */}
      <div className="lg:hidden sticky top-0 z-40 h-12 px-3 sm:px-4 ios-glass-header flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label={t.nav.openSidebar}
          className="inline-flex items-center gap-2 text-[13.5px] font-display font-bold text-slate-900 dark:text-slate-50 cursor-pointer min-w-0 active:scale-[0.98]"
        >
          <span className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center shrink-0">
            <Menu className="w-4 h-4 text-slate-700 dark:text-slate-200" />
          </span>
          <span className="truncate whitespace-nowrap">Muhammad Fabian Alagnar</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <Tooltip content={themeToggleTooltip} side="bottom" delayMs={180}>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeToggleTooltip}
              className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer active:scale-[0.98]"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </Tooltip>
          <Tooltip
            content={lang === 'en' ? 'Open & download CV PDF' : 'Buka pratinjau & unduh CV PDF'}
            side="bottom"
          >
            <button
              type="button"
              onClick={onOpenCv}
              className="px-3 py-1.5 text-[11.5px] font-semibold text-white dark:text-slate-950 neu-btn-primary rounded-[10px] whitespace-nowrap cursor-pointer active:scale-[0.98]"
            >
              {t.nav.viewCvShort}
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Desktop Collapsible Left Sidebar */}
      <aside
        aria-hidden={!desktopOpen}
        className={`hidden lg:block shrink-0 sticky top-0 h-screen overflow-hidden transition-[width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          desktopOpen ? 'w-[292px] opacity-100' : 'w-0 opacity-0 pointer-events-none'
        }`}
      >
        <div className="w-[292px] h-full">{renderSidebarBody('desktop-nav')}</div>
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.openSidebar}
        >
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[4px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[296px] max-w-[86vw] h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label={t.nav.closeSidebar}
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-[12px] neu-btn flex items-center justify-center text-slate-800 dark:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarBody('mobile-nav')}
          </div>
        </div>
      )}
    </>
  );
}
