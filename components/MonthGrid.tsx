'use client';
import { WEEKDAYS, formatLong, iso, monthGrid } from '@/lib/calendar';
import { STATUS_LABEL, STATUS_STYLE, type Status } from '@/lib/types';
import { cn } from '@/lib/utils';

type Props = {
  year: number;
  month: number;
  statusOf: (date: string) => Status | undefined;
  selected: string | null;
  onSelect: (date: string) => void;
  isDisabled?: (date: string, status: Status | undefined) => boolean;
  compact?: boolean;
};

export default function MonthGrid({ year, month, statusOf, selected, onSelect, isDisabled, compact }: Props) {
  const cells = monthGrid(year, month);
  return (
    <div className={cn('grid grid-cols-7', compact ? 'gap-0.5' : 'gap-1.5 sm:gap-2')}>
      {WEEKDAYS.map((d) => (
        <div key={d} className={cn('text-center text-neutral-500', compact ? 'py-1 text-[9px]' : 'py-2 text-[10px] tracking-[0.2em] sm:text-xs')}>
          {compact ? d[0] : d.toUpperCase()}
        </div>
      ))}
      {cells.map((d, i) => {
        if (d === null) return <div key={i} />;
        const key = iso(year, month, d);
        const st = statusOf(key);
        const disabled = isDisabled?.(key, st) ?? false;
        const sel = selected === key;
        return (
          <button
            key={i}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(key)}
            aria-pressed={sel}
            aria-label={`${formatLong(key)} — ${st ? STATUS_LABEL[st] : 'Not set'}`}
            className={cn(
              'flex aspect-square items-center justify-center font-medium transition-all duration-300',
              compact ? 'rounded-sm text-[10px]' : 'rounded-md text-sm sm:text-base',
              STATUS_STYLE[st ?? 'none'],
              disabled ? 'cursor-not-allowed' : 'hover:scale-110 hover:brightness-110',
              sel && 'z-10 scale-110 ring-2 ring-white ring-offset-2 ring-offset-black'
            )}
          >
            {d}
          </button>
        );
      })}
    </div>
  );
}

export function Legend({ includeNone = true }: { includeNone?: boolean }) {
  const items: [Status | 'none', string][] = [
    ['available', 'Available'], ['booked', 'Booked'], ['unavailable', 'Unavailable'], ['pending', 'Pending request'],
  ];
  if (includeNone) items.push(['none', 'Not set']);
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-3 text-xs text-neutral-400" aria-label="Legend">
      {items.map(([k, label]) => (
        <li key={k} className="flex items-center gap-2">
          <span className={cn('h-3.5 w-3.5 rounded-sm', STATUS_STYLE[k])} /> {label}
        </li>
      ))}
    </ul>
  );
}
