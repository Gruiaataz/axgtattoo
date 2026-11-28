'use client';
import { useState } from 'react';
import PublicAvailability from './PublicAvailability';
import BookingForm from './BookingForm';
import SplitText from './SplitText';
import Reveal from './Reveal';
import Magnetic from './Magnetic';
import { InstagramIcon, TikTokIcon } from './icons';
import { SITE } from '@/lib/site';

export default function Booking() {
  const [date, setDate] = useState<string | null>(null);
  return (
    <>
      <PublicAvailability selected={date} onSelect={setDate} />
      <section id="booking" className="border-t border-white/10 px-6 py-28 sm:px-10 lg:py-40">
        <div className="mx-auto max-w-5xl">
          <SplitText text="LET'S CREATE SOMETHING PERMANENT." className="font-display text-[clamp(2.8rem,8vw,8rem)] font-medium uppercase leading-[0.92] tracking-tight" />
          <Reveal className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md font-display text-2xl italic text-neutral-300">Have an idea in mind? Let’s turn it into something unique.</p>
            <div className="flex flex-wrap gap-4">
              <Magnetic><a href={SITE.instagram.url} target="_blank" rel="noopener noreferrer" className="btn"><InstagramIcon className="h-4 w-4" /> Instagram</a></Magnetic>
              <Magnetic><a href={SITE.tiktok.url} target="_blank" rel="noopener noreferrer" className="btn"><TikTokIcon className="h-4 w-4" /> TikTok</a></Magnetic>
            </div>
          </Reveal>
          <div className="relative mt-20"><BookingForm date={date} onClearDate={() => setDate(null)} /></div>
        </div>
      </section>
    </>
  );
}
