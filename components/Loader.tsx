'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReduced } from '@/lib/gsap';

export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (prefersReduced()) { setDone(true); return; }
    document.body.style.overflow = 'hidden';
    const obj = { v: 0 };
    const ctx = gsap.context(() => {
      gsap.timeline({ onComplete: () => { document.body.style.overflow = ''; setDone(true); } })
        .fromTo('.ld-char', { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 0.9, ease: 'power4.out' })
        .to(obj, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { if (counter.current) counter.current.textContent = String(Math.round(obj.v)).padStart(3, '0'); } }, 0.2)
        .to('.ld-inner', { yPercent: -80, opacity: 0, duration: 0.6, ease: 'power3.in' }, '+=0.1')
        .to(root.current, { yPercent: -100, duration: 1, ease: 'power4.inOut' }, '-=0.25');
    }, root);
    return () => { ctx.revert(); document.body.style.overflow = ''; };
  }, []);

  if (done) return null;
  const letters = 'ALEX GRUIA'.split('');
  return (
    <div ref={root} className="fixed inset-0 z-[10000] flex items-center justify-center bg-ink" aria-hidden="true">
      <div className="ld-inner text-center">
        <div className="flex justify-center font-display text-4xl font-medium tracking-[0.2em] sm:text-6xl">
          {letters.map((c, i) => (
            <span key={i} className="inline-block overflow-hidden"><span className="ld-char inline-block">{c === ' ' ? '\u00A0' : c}</span></span>
          ))}
        </div>
        <p className="mt-3 text-[10px] tracking-[0.5em] text-neutral-500">TATTOO ARTIST</p>
        <span ref={counter} className="mt-10 block font-display text-sm tabular-nums text-neutral-400">000</span>
      </div>
    </div>
  );
}
