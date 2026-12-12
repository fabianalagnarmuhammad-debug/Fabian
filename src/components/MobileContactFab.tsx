import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Copy,
  ExternalLink,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useToast } from '../context/ToastContext';
import { Tooltip } from './Tooltip';

export function MobileContactFab() {
  const { data, t } = useLanguage();
  const toast = useToast();
  const profile = data.profile;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      toast.success(t.nav.emailCopied, profile.email);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <div
      ref={containerRef}
      className="lg:hidden fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="menu"
            aria-label={t.fab.quickContact}
            className="w-[272px] ios-glass-modal rounded-[20px] overflow-hidden"
          >
            <div className="px-4 py-3 bg-white/45 dark:bg-white/[0.04] border-b border-slate-200/60 dark:border-white/10">
              <p className="text-xs font-display font-bold text-slate-900 dark:text-slate-50">
                {t.fab.quickContact}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {profile.fullName}
              </p>
            </div>

            <div className="p-2 space-y-1">
              <div className="flex items-center gap-1.5">
                <a
                  href={`mailto:${profile.email}`}
                  onClick={() => setOpen(false)}
                  role="menuitem"
                  className="flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-[12px] ios-nav-item min-w-0"
                >
                  <span className="w-8 h-8 rounded-[10px] neu-btn text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {t.fab.email}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {profile.email}
                    </p>
                  </div>
                </a>

                <Tooltip content={copied ? t.nav.emailCopied : t.fab.copyEmail} side="left">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={t.fab.copyEmail}
                    className="w-9 h-9 rounded-[10px] neu-btn flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </Tooltip>
              </div>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                role="menuitem"
                className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-[12px] ios-nav-item"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-[10px] neu-btn text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                    <Linkedin className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {t.fab.linkedin}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {t.fab.linkedinSub}
                    </p>
                  </div>
                </div>
                <ExternalLink
                  className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                  aria-hidden="true"
                />
              </a>

              <a
                href={profile.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                role="menuitem"
                className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-[12px] ios-nav-item"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-[10px] neu-btn text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                    <Instagram className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {t.fab.instagram}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {profile.instagramHandle}
                    </p>
                  </div>
                </div>
                <ExternalLink
                  className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                  aria-hidden="true"
                />
              </a>

              <a
                href={profile.phoneHref}
                onClick={() => setOpen(false)}
                role="menuitem"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-[12px] ios-nav-item"
              >
                <span className="w-8 h-8 rounded-[10px] neu-btn text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {t.fab.phone}
                  </p>
                  <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {profile.phone}
                  </p>
                </div>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Tooltip content={open ? t.fab.closeMenu : t.fab.openMenu} side="left">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? t.fab.closeMenu : t.fab.openMenu}
          className="w-13 h-13 rounded-full neu-btn-primary text-white dark:text-slate-950 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
        >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.14 }}
            >
              <X className="w-5 h-5" />
            </motion.span>
          ) : (
            <motion.span
              key="contact"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.14 }}
            >
              <MessageCircle className="w-5 h-5" />
            </motion.span>
          )}
        </AnimatePresence>
        </button>
      </Tooltip>
    </div>
  );
}
