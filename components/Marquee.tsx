const WORDS = ['Black & Grey', 'Realism', 'Fine Line', 'Custom Designs', 'Detailed Work'];
export default function Marquee() {
  const row = [...WORDS, ...WORDS];
  return (
    <div className="overflow-hidden border-y border-white/10 py-6" aria-hidden="true">
      <div className="flex w-max animate-marquee whitespace-nowrap">
        {[0, 1].map((k) => (
          <div key={k} className="flex">
            {row.map((w, i) => (
              <span key={i} className="px-8 font-display text-4xl italic text-neutral-600 sm:text-6xl">{w}<span className="px-8 text-neutral-800">/</span></span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
