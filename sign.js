// Turns a name into notes and art. Used by both the browser and the API.
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export function clean(name) {
  return (String(name || '').trim().slice(0, 24)) || 'Vercel';
}

function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

export function notes(name) {
  return [...clean(name).toLowerCase().replace(/\s/g, '')]
    .map((c, i) => SCALE[(c.codePointAt(0) + i) % SCALE.length]);
}

export function art(name) {
  const text = clean(name);
  const seed = hash(text.toLowerCase());
  const list = notes(text);
  const hue = seed % 360;
  const shapes = list.map((freq, i) => {
    const angle = (i / list.length) * Math.PI * 2 + (seed % 100) / 16;
    const dist = 60 + ((freq - 260) / 400) * 110;
    const x = (250 + Math.cos(angle) * dist).toFixed(1);
    const y = (250 + Math.sin(angle) * dist).toFixed(1);
    const color = `hsl(${(hue + i * 37) % 360} 85% 65%)`;
    return `<line x1="250" y1="250" x2="${x}" y2="${y}" stroke="${color}" stroke-width="2"/>` +
      `<circle id="n${i}" cx="${x}" cy="${y}" r="${14 + (seed >> (i % 16)) % 18}" fill="${color}" fill-opacity="0.8"/>`;
  }).join('');
  const safe = text.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">` +
    `<rect width="500" height="500" fill="hsl(${hue} 40% 10%)"/>${shapes}` +
    `<text x="250" y="475" fill="white" font-family="sans-serif" font-size="28" text-anchor="middle">${safe}</text></svg>`;
}
