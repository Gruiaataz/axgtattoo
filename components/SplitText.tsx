'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReduced } from '@/lib/gsap';

type Props = { text: string; as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div'; className?: string; delay?: number; scroll?: boolean };

/** Reveal cuvânt cu cuvânt. */
export default function SplitText({ text, as = 'h2', className = '', delay = 0, scroll = true }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = el.querySelectorAll('.word');
    if (prefersReduced()) { gsap.set(words, { opacity: 1 }); return; }
    const ctx = gsap.context(() => {
      gsap.fromTo(words, { yPercent: 110, opacity: 1 }, {
        yPercent: 0, opacity: 1, duration: 1.15, ease: 'power4.out', stagger: 0.08, delay,
        scrollTrigger: scroll ? { trigger: el, start: 'top 88%', once: true } : undefined,
      });
    }, el);
    return () => ctx.revert();
  }, [delay, scroll]);

  const Tag = as as any;
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.1em] align-bottom">
          <span className="word inline-block">{w}</span>{'\u00A0'}
        </span>
      ))}
    </Tag>
  );
}
