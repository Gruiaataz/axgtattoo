/** Placeholder SVG generat local, marcat explicit ca placeholder (nu este lucrare reală). */
export function placeholder(seed: number, w = 800, h = 1000, label = 'PLACEHOLDER') {
  const lines = Array.from({ length: 8 }, (_, i) => {
    const y = (h / 9) * (i + 1);
    const a = ((seed * 37 + i * 53) % 160) - 80;
    return `<path d="M0 ${y} C ${w * 0.3} ${y + a}, ${w * 0.6} ${y - a}, ${w} ${y + a / 2}" stroke="#fff" stroke-opacity="${(0.05 + i * 0.012).toFixed(3)}" fill="none" stroke-width="1.2"/>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#202020"/><stop offset="1" stop-color="#050505"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>${lines}<text x="50%" y="50%" fill="#fff" fill-opacity=".35" font-family="sans-serif" font-size="${Math.round(w / 30)}" letter-spacing="6" text-anchor="middle">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
