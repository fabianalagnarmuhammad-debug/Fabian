import { Clock } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const WORDS_PER_MINUTE = 180;

export function calculateReadingTime(
  texts: string[],
  formatters: { underOne: string; approx: (m: number) => string }
): {
  words: number;
  minutes: number;
  label: string;
} {
  const combined = texts.join(' ').trim();
  const words = combined ? combined.split(/\s+/).filter(Boolean).length : 0;
  const rawMinutes = words / WORDS_PER_MINUTE;

  if (rawMinutes < 0.75) {
    return {
      words,
      minutes: 1,
      label: formatters.underOne,
    };
  }

  const minutes = Math.max(1, Math.round(rawMinutes));
  return {
    words,
    minutes,
    label: formatters.approx(minutes),
  };
}

interface ReadingTimeBadgeProps {
  texts: string[];
}

export function ReadingTimeBadge({ texts }: ReadingTimeBadgeProps) {
  const { t } = useLanguage();
  const { words, label } = calculateReadingTime(texts, t.readingTime);

  return (
    <span
      title={t.readingTime.tooltip(words)}
      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-white/55 dark:bg-white/[0.06] border border-white/60 dark:border-white/10 backdrop-blur-sm rounded-[8px] px-2 py-0.5 whitespace-nowrap shrink-0 tabular-nums"
    >
      <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
