'use client';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import SplitText from './SplitText';
import { getSupabase } from '@/lib/supabase/client';
import { galleryUrl } from '@/lib/media';
import { placeholder } from '@/lib/placeholder';
import { CATEGORIES, type Category, type GalleryImage } from '@/lib/types';
import { cn } from '@/lib/utils';

type Item = { id: string; src: string; title: string; category: Category; ratio?: number };

const DIMS = [[800, 1000], [800, 800], [800, 1200], [800, 900], [800, 1100], [800, 1000], [800, 850], [800, 1250], [800, 950]];
const PLACEHOLDERS: Item[] = DIMS.map(([w, h], i) => ({
  id: `ph-${i}`, src: placeholder(i + 1, w, h, 'PLACEHOLDER'), title: 'Placeholder — upload your work in the admin panel',
  category: CATEGORIES[i % CATEGORIES.length], ratio: w / h,
}));

export default function Gallery() {
  const [items, setItems] = useState<Item[]>(PLACEHOLDERS);
  const [filter, setFilter] = useState<'All' | Category>('All');
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.from('gallery_images').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data && data.length) {
          setItems((data as GalleryImage[]).map((g) => ({ id: g.id, src: galleryUrl(g.image_path), title: g.title || g.category, category: g.category })));
        }
      });
  }, []);

  const filtered = useMemo(() => (filter === 'All' ? items : items.filter((i) => i.category === filter)), [items, filter]);

  useEffect(() => {
    if (open === null) return;
    (window as any).__lenis?.stop();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : (o + 1) % filtered.length));
      if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : (o - 1 + filtered.length) % filtered.length));
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); (window as any).__lenis?.start(); };
  }, [open, filtered.length]);

  const current = open !== null ? filtered[open] : null;

  return (
    <section id="work" className="px-6 py-28 sm:px-10 lg:py-40">
      <div className="mx-auto max-w-7xl">
        <SplitText text="SELECTED WORK." className="font-display text-[clamp(3.2rem,10vw,10rem)] font-medium uppercase leading-[0.9] tracking-tight" />
        <div className="mt-12 flex flex-wrap gap-3" role="tablist" aria-label="Filter by category">
          {(['All', ...CATEGORIES] as const).map((c) => (
            <button key={c} role="tab" aria-selected={filter === c} onClick={() => { setFilter(c); setOpen(null); }}
              className={cn('border px-5 py-2.5 text-xs tracking-[0.18em] transition-colors duration-300', filter === c ? 'border-white bg-white text-ink' : 'border-white/20 text-neutral-400 hover:border-white hover:text-white')}>
              {c.toUpperCase()}
            </button>
          ))}
        </div>

        <motion.div key={filter} className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {filtered.map((it, i) => (
            <motion.button
              key={it.id} type="button" data-cursor onClick={() => setOpen(i)}
              initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group relative mb-4 block w-full break-inside-avoid overflow-hidden bg-neutral-900 text-left"
              aria-label={`Open ${it.title}`}
            >
              <img src={it.src} alt={it.title} loading="lazy" style={it.ratio ? { aspectRatio: it.ratio } : undefined}
                className="block h-auto w-full object-cover grayscale-[40%] transition-all duration-[900ms] ease-out group-hover:scale-[1.06] group-hover:grayscale-0" />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-transparent to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <span className="text-xs tracking-[0.2em]">{it.category.toUpperCase()}</span>
              </div>
            </motion.button>
          ))}
        </motion.div>
        {filtered.length === 0 && <p className="mt-12 text-neutral-500">No pieces in this category yet.</p>}
      </div>

      <AnimatePresence>
        {current && (
          <motion.div role="dialog" aria-modal="true" aria-label={current.title}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[9600] flex items-center justify-center bg-black/95 p-4 sm:p-10" onClick={() => setOpen(null)}>
            <button aria-label="Close" onClick={() => setOpen(null)} className="absolute right-5 top-5 p-3 text-white/70 transition hover:text-white"><X /></button>
            {filtered.length > 1 && (
              <>
                <button aria-label="Previous" onClick={(e) => { e.stopPropagation(); setOpen((open! - 1 + filtered.length) % filtered.length); }} className="absolute left-3 p-3 text-white/70 transition hover:text-white sm:left-8"><ChevronLeft size={36} /></button>
                <button aria-label="Next" onClick={(e) => { e.stopPropagation(); setOpen((open! + 1) % filtered.length); }} className="absolute right-3 p-3 text-white/70 transition hover:text-white sm:right-8"><ChevronRight size={36} /></button>
              </>
            )}
            <motion.figure key={current.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex max-h-full max-w-5xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <img src={current.src} alt={current.title} className="max-h-[80vh] w-auto max-w-full object-contain" />
              <figcaption className="mt-4 text-xs tracking-[0.2em] text-neutral-400">{current.category.toUpperCase()}</figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
