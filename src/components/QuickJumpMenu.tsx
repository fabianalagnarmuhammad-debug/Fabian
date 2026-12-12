import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, ListTree } from 'lucide-react';

export interface QuickJumpOption {
  id: string;
  label: string;
  sublabel?: string;
  group?: string;
  badge?: string;
}

interface QuickJumpMenuProps {
  items: QuickJumpOption[];
  activeId?: string | null;
  onSelect: (id: string) => void;
  triggerPrefix: string;
  ariaLabel: string;
  align?: 'left' | 'right';
  compact?: boolean;
}

export function QuickJumpMenu({
  items,
  activeId,
  onSelect,
  triggerPrefix,
  ariaLabel,
  align = 'left',
  compact = false,
}: QuickJumpMenuProps) {
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeItem = useMemo(
    () => items.find((item) => item.id === activeId) ?? null,
    [items, activeId]
  );

  useEffect(() => {
    if (!open) return;
    const currentIdx = items.findIndex((item) => item.id === activeId);
    setFocusedIndex(currentIdx >= 0 ? currentIdx : 0);
  }, [open, items, activeId]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const groupedSections = useMemo(() => {
    const groups: { title?: string; entries: { item: QuickJumpOption; flatIdx: number }[] }[] = [];
    items.forEach((item, flatIdx) => {
      const last = groups[groups.length - 1];
      if (!last || last.title !== item.group) {
        groups.push({ title: item.group, entries: [{ item, flatIdx }] });
      } else {
        last.entries.push({ item, flatIdx });
      }
    });
    return groups;
  }, [items]);

  if (items.length <= 1) return null;

  const handleChoose = (id: string) => {
    setOpen(false);
    onSelect(id);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setOpen(true);
            return;
          }
          if (!open) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setFocusedIndex((prev) => (prev + 1) % items.length);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setFocusedIndex((prev) => (prev - 1 + items.length) % items.length);
          } else if (e.key === 'Enter' && items[focusedIndex]) {
            e.preventDefault();
            handleChoose(items[focusedIndex].id);
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`inline-flex items-center gap-1.5 rounded-[10px] neu-btn cursor-pointer whitespace-nowrap ${
          compact
            ? 'px-2.5 py-1 text-[11px] text-slate-700 dark:text-slate-200'
            : 'px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200'
        }`}
      >
        <ListTree className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
        <span className="font-semibold text-slate-500 dark:text-slate-400">{triggerPrefix}:</span>
        <span className="font-semibold text-slate-900 dark:text-slate-100 max-w-[130px] sm:max-w-[165px] truncate">
          {activeItem ? activeItem.label : `${items.length}`}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            role="listbox"
            aria-label={ariaLabel}
            className={`absolute top-full mt-2 z-40 w-[275px] sm:w-[310px] max-h-[320px] overflow-y-auto ios-glass-modal rounded-[18px] py-1.5 ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            {groupedSections.map((group, gIdx) => (
              <div key={group.title ?? `group-${gIdx}`} className={gIdx > 0 ? 'mt-1 pt-1 border-t border-slate-200/60 dark:border-white/10' : ''}>
                {group.title && (
                  <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                    {group.title}
                  </p>
                )}

                {group.entries.map(({ item, flatIdx }) => {
                  const isActive = item.id === activeId;
                  const isFocused = flatIdx === focusedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setFocusedIndex(flatIdx)}
                      onClick={() => handleChoose(item.id)}
                      className={`w-full text-left px-3 py-2 rounded-[10px] ios-nav-item flex items-center justify-between gap-2.5 cursor-pointer ${
                        isActive
                          ? 'bg-white/85 dark:bg-white/[0.1] border-sky-400/40 dark:border-sky-300/30'
                          : isFocused
                          ? 'bg-white/65 dark:bg-white/[0.06]'
                          : ''
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-[10px] tabular-nums pt-0.5 shrink-0 ${
                            isActive
                              ? 'text-sky-700 dark:text-sky-400 font-bold'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {String(flatIdx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p
                              className={`text-xs font-semibold truncate ${
                                isActive
                                  ? 'text-slate-950 dark:text-white'
                                  : 'text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {item.label}
                            </p>
                            {item.badge && (
                              <span className="text-[10px] font-semibold text-sky-700 dark:text-sky-400 shrink-0">
                                · {item.badge}
                              </span>
                            )}
                          </div>
                          {item.sublabel && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {item.sublabel}
                            </p>
                          )}
                        </div>
                      </div>

                      {isActive && (
                        <Check
                          className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
