import SplitText from './SplitText';
import Reveal from './Reveal';
import ParallaxImage from './ParallaxImage';
import { placeholder } from '@/lib/placeholder';
import { ABOUT_IMAGE } from '@/lib/site';

export default function About() {
  return (
    <section id="about" className="mx-auto grid max-w-7xl gap-14 px-6 py-32 sm:px-10 lg:grid-cols-12 lg:gap-20 lg:py-44">
      <div className="lg:col-span-7 lg:pt-10">
        <SplitText text="BEHIND THE INK." className="font-display text-[clamp(3.2rem,9vw,9rem)] font-medium uppercase leading-[0.9] tracking-tight" />
        <Reveal className="mt-12 max-w-xl space-y-6 text-lg leading-relaxed text-neutral-400" delay={0.1}>
          <p>Every tattoo tells a story. My approach combines artistic vision, precision, and attention to detail to create tattoos that become a permanent part of your identity.</p>
          <p className="font-display text-2xl italic text-white">From the first idea to the final result, every detail matters.</p>
        </Reveal>
      </div>
      <div className="lg:col-span-5">
        <ParallaxImage src={ABOUT_IMAGE ?? placeholder(5, 900, 1200, 'REPLACE WITH PORTRAIT')} alt="Portrait of Alex Gruia" className="aspect-[3/4] w-full grayscale" />
      </div>
    </section>
  );
}
