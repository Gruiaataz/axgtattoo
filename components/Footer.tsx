import { SITE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 py-16 sm:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-3xl tracking-[0.15em] sm:text-4xl">ALEX GRUIA — TATTOO ARTIST</p>
          <p className="mt-3 font-display text-lg italic text-neutral-500">Permanent art. Personal stories.</p>
        </div>
        <nav aria-label="Social" className="flex gap-8 text-sm tracking-[0.2em] text-neutral-400">
          <a href={SITE.instagram.url} target="_blank" rel="noopener noreferrer" className="transition hover:text-white">Instagram</a>
          <span aria-hidden="true" className="text-neutral-700">|</span>
          <a href={SITE.tiktok.url} target="_blank" rel="noopener noreferrer" className="transition hover:text-white">TikTok</a>
        </nav>
      </div>
      <p className="mx-auto mt-14 max-w-7xl text-xs text-neutral-600">© 2027 Alex Gruia Tattoo Artist. All rights reserved.</p>
    </footer>
  );
}
