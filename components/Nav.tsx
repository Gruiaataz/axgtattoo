'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Magnetic from './Magnetic';
import { goTo } from '@/lib/scroll';

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Availability', href: '#availability' },
  { label: 'Book a session', href: '#booking' },
  { label: 'Follow', href: '#social' },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const go = (href: string) => {
    setOpen(false);
    setTimeout(() => goTo(href), 450);
  };
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[9500] flex items-center justify-between px-6 py-6 mix-blend-difference sm:px-10">
        <a href="#top" onClick={(e) => { e.preventDefault(); goTo('#top'); }} className="font-display text-lg tracking-[0.25em]">ALEX GRUIA</a>
        <Magnetic>
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu" className="px-3 py-2 text-xs tracking-[0.3em]">
            {open ? 'CLOSE' : 'MENU'}
          </button>
        </Magnetic>
      </header>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu" aria-label="Main"
            initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[9400] flex flex-col justify-center bg-ink px-6 sm:px-16"
          >
            <ul className="space-y-2">
              {LINKS.map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <motion.a
                    href={l.href}
                    onClick={(e) => { e.preventDefault(); go(l.href); }}
                    initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }}
                    transition={{ duration: 0.8, delay: 0.25 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                    className="block font-display text-5xl uppercase leading-[1.05] text-neutral-500 transition-colors duration-300 hover:text-white sm:text-8xl"
                  >
                    {l.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <p className="absolute bottom-8 left-6 text-xs text-neutral-500 sm:left-16">@axg.tattoo</p>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
