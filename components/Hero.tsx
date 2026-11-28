'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReduced } from '@/lib/gsap';
import SplitText from './SplitText';
import Magnetic from './Magnetic';
import { goTo } from '@/lib/scroll';
import { placeholder } from '@/lib/placeholder';
import { HERO_IMAGE } from '@/lib/site';

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduced = typeof window !== 'undefined' && prefersReduced();
  const base = reduced ? 0 : 2.5;

  useEffect(() => {
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.hero-bg', { yPercent: 18, ease: 'none', scrollTrigger: st });
      gsap.to('.hero-content', { yPercent: -14, opacity: 0.1, ease: 'none', scrollTrigger: st });
      gsap.fromTo('.hero-fade', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.14, duration: 1.1, delay: base + 0.9, ease: 'power3.out' });
    }, root);
    return () => ctx.revert();
  }, [base]);

  return (
    <section id="top" ref={root} className="relative flex min-h-screen items-end overflow-hidden">
      <div className="hero-bg absolute inset-0 -top-[10%] h-[120%]">
        <img src={HERO_IMAGE ?? placeholder(3, 1920, 1080, 'REPLACE WITH YOUR HERO PHOTO')} alt="" className="h-full w-full object-cover grayscale" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/50" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[60vmin] w-[60vmin] -translate-x-1/2 rounded-full bg-white/10 blur-[120px] animate-glow" />

      <div className="hero-content relative z-10 w-full px-6 pb-24 sm:px-10">
        <p className="hero-fade mb-4 text-xs tracking-[0.5em] text-neutral-300 sm:text-sm">TATTOO ARTIST</p>
        <h1 className="font-display text-[clamp(4.5rem,19vw,21rem)] font-medium uppercase leading-[0.82] tracking-tight">
          <SplitText as="span" text="ALEX" className="block" delay={base} scroll={false} />
          <SplitText as="span" text="GRUIA" className="block" delay={base + 0.15} scroll={false} />
        </h1>
        <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p className="hero-fade max-w-sm font-display text-2xl italic text-neutral-300 sm:text-3xl">“Turning ideas into permanent art.”</p>
          <div className="hero-fade flex flex-wrap gap-4">
            <Magnetic><a href="#work" onClick={(e) => { e.preventDefault(); goTo('#work'); }} className="btn btn-solid">Explore my work</a></Magnetic>
            <Magnetic><a href="#availability" onClick={(e) => { e.preventDefault(); goTo('#availability'); }} className="btn">Book a session</a></Magnetic>
          </div>
        </div>
      </div>

      <div className="hero-fade absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 sm:flex" aria-hidden="true">
        <span className="text-[10px] tracking-[0.4em] text-neutral-400">SCROLL</span>
        <span className="relative block h-12 w-px overflow-hidden bg-white/20"><span className="absolute inset-x-0 top-0 h-4 bg-white animate-scrolldot" /></span>
      </div>
    </section>
  );
}
