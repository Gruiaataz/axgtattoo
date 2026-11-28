'use client';
import { ArrowUpRight } from 'lucide-react';
import SplitText from './SplitText';
import Reveal from './Reveal';
import { InstagramIcon, TikTokIcon } from './icons';
import { SITE } from '@/lib/site';

const CARDS = [
  { name: 'Instagram', handle: SITE.instagram.handle, url: SITE.instagram.url, Icon: InstagramIcon },
  { name: 'TikTok', handle: SITE.tiktok.handle, url: SITE.tiktok.url, Icon: TikTokIcon },
];

export default function Social() {
  return (
    <section id="social" className="px-6 py-28 sm:px-10 lg:py-40">
      <div className="mx-auto max-w-7xl">
        <SplitText text="FOLLOW THE WORK." className="font-display text-[clamp(3rem,10vw,10rem)] font-medium uppercase leading-[0.9] tracking-tight" />
        <div className="mt-16 grid gap-5 md:grid-cols-2">
          {CARDS.map(({ name, handle, url, Icon }, i) => (
            <Reveal key={name} delay={i * 0.12}>
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${name} ${handle} (opens in a new tab)`}
                className="group relative flex min-h-[18rem] flex-col justify-between overflow-hidden border border-white/15 p-8 transition-colors duration-500 hover:border-white sm:p-10">
                <span className="absolute inset-0 -z-0 translate-y-full bg-white transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0" />
                <div className="relative z-10 flex items-start justify-between transition-colors duration-500 group-hover:text-ink">
                  <Icon className="h-12 w-12 transition-transform duration-700 group-hover:rotate-[360deg]" />
                  <ArrowUpRight className="h-8 w-8 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
                </div>
                <div className="relative z-10 transition-colors duration-500 group-hover:text-ink">
                  <p className="text-xs tracking-[0.3em] text-neutral-500 transition-colors group-hover:text-neutral-600">{name.toUpperCase()}</p>
                  <p className="mt-2 font-display text-4xl sm:text-5xl">{handle}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
