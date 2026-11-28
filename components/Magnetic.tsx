'use client';
import { useRef } from 'react';
import { gsap, prefersReduced } from '@/lib/gsap';

export default function Magnetic({ children, strength = 0.35, className = '' }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const enabled = () => !prefersReduced() && window.matchMedia('(pointer: fine)').matches;
  return (
    <span
      ref={ref}
      className={`inline-block ${className}`}
      onMouseMove={(e) => {
        if (!enabled() || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        gsap.to(ref.current, { x: (e.clientX - (r.left + r.width / 2)) * strength, y: (e.clientY - (r.top + r.height / 2)) * strength, duration: 0.4, ease: 'power3.out' });
      }}
      onMouseLeave={() => ref.current && gsap.to(ref.current, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.4)' })}
    >
      {children}
    </span>
  );
}
