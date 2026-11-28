export function goTo(hash: string) {
  const el = document.querySelector(hash) as HTMLElement | null;
  if (!el) return;
  const lenis = (window as any).__lenis;
  if (lenis) lenis.scrollTo(el, { duration: 1.5 });
  else el.scrollIntoView({ behavior: 'smooth' });
}
