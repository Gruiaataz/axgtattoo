'use client';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MonthGrid, { Legend } from './MonthGrid';
import SplitText from './SplitText';
import Magnetic from './Magnetic';
import { getSupabase } from '@/lib/supabase/client';
import { MONTH_NAMES, YEAR, formatLong } from '@/lib/calendar';
import { goTo } from '@/lib/scroll';
import type { Status } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function PublicAvailability({ selected, onSelect }: { selected: string | null; onSelect: (d: string | null) => void }) {
  const [map, setMap] = useState<Record<string, Status>>({});
  const [state, setState] = useState<'loading' | 'ok' | 'error' | 'off'>('loading');
  const [month, setMonth] = useState(0);

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) { setState('off'); return; }
    const { data, error } = await sb.from('availability_public').select('date,status')
      .gte('date', `${YEAR}-01-01`).lte('date', `${YEAR}-12-31`).limit(1000);
    if (error) { setState('error'); return; }
    const m: Record<string, Status> = {};
    (data as { date: string; status: Status }[]).forEach((r) => { m[r.date] = r.status; });
    setMap(m);
    setState('ok');
  }, []);

  useEffect(() => {
    load();
    const sb = getSupabase();
    const ch = sb?.channel('public-availability')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'availability_public' }, () => load())
      .subscribe();
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    const timer = setInterval(load, 60_000);
    return () => { if (ch) sb?.removeChannel(ch); window.removeEventListener('focus', onFocus); clearInterval(timer); };
  }, [load]);

  // Dacă data aleasă nu mai e disponibilă, o deselectăm.
  useEffect(() => { if (selected && state === 'ok' && map[selected] !== 'available') onSelect(null); }, [map, selected, state, onSelect]);

  return (
    <section id="availability" className="px-6 py-28 sm:px-10 lg:py-40">
      <div className="mx-auto max-w-5xl">
        <SplitText text="CHECK MY AVAILABILITY." className="font-display text-[clamp(3rem,8.5vw,8rem)] font-medium uppercase leading-[0.92] tracking-tight" />
        <p className="mt-8 max-w-lg text-neutral-400">Pick a green date to start your request. A request is not a confirmed appointment — I’ll get back to you to confirm.</p>

        <div className="mt-14">
          <div className="mb-8 flex items-center justify-between">
            <button aria-label="Previous month" onClick={() => setMonth((m) => Math.max(0, m - 1))} disabled={month === 0} className="p-3 text-white/70 transition hover:text-white disabled:opacity-20"><ChevronLeft /></button>
            <h3 className="font-display text-3xl uppercase tracking-wide sm:text-5xl" aria-live="polite">{MONTH_NAMES[month]} {YEAR}</h3>
            <button aria-label="Next month" onClick={() => setMonth((m) => Math.min(11, m + 1))} disabled={month === 11} className="p-3 text-white/70 transition hover:text-white disabled:opacity-20"><ChevronRight /></button>
          </div>
          <div className="mb-8 flex flex-wrap gap-2">
            {MONTH_NAMES.map((n, i) => (
              <button key={n} onClick={() => setMonth(i)} aria-pressed={month === i}
                className={cn('px-3 py-1.5 text-[11px] tracking-[0.18em] transition-colors', month === i ? 'bg-white text-ink' : 'text-neutral-500 hover:text-white')}>
                {n.slice(0, 3).toUpperCase()}
              </button>
            ))}
          </div>

          {state === 'off' || state === 'error' ? (
            <p className="panel p-8 text-neutral-400">Availability is temporarily unavailable. Please contact me on Instagram or TikTok.</p>
          ) : (
            <div className={cn('transition-opacity', state === 'loading' && 'opacity-40')}>
              <AnimatePresence mode="wait">
                <motion.div key={month} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.35 }}>
                  <MonthGrid year={YEAR} month={month} statusOf={(d) => map[d]} selected={selected} onSelect={(d) => onSelect(d === selected ? null : d)} isDisabled={(_, st) => st !== 'available'} />
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          <div className="mt-8"><Legend includeNone /></div>

          <AnimatePresence>
            {selected && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mt-10 flex flex-col items-start justify-between gap-6 border border-white/15 p-6 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs tracking-[0.2em] text-neutral-500">SELECTED DATE</p>
                    <p className="mt-1 font-display text-2xl">{formatLong(selected)}</p>
                  </div>
                  <Magnetic><a href="#booking" onClick={(e) => { e.preventDefault(); goTo('#booking'); }} className="btn btn-solid">Request this date</a></Magnetic>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
