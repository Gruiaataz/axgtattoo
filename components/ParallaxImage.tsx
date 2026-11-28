'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReduced } from '@/lib/gsap';

/** Imagine cu reveal (clip-path) la scroll + parallax. */
export default function ParallaxImage({ src, alt, className = '', speed = 8 }: { src: string; alt: string; className?: string; speed?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!box.current || !img.current || prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(box.current, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power4.inOut', scrollTrigger: { trigger: box.current, start: 'top 85%', once: true } });
      gsap.fromTo(img.current, { yPercent: -speed }, { yPercent: speed, ease: 'none', scrollTrigger: { trigger: box.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    }, box);
    return () => ctx.revert();
  }, [speed]);
  return (
    <div ref={box} className={`relative overflow-hidden ${className}`}>
      <img ref={img} src={src} alt={alt} loading="lazy" className="absolute -top-[12.5%] left-0 h-[125%] w-full object-cover" />
    </div>
  );
}
