// A tiny seeded random generator so every run — and every screenshot —
// paints the same stars, foam and wood grain. Nothing in the game needs
// true randomness; it only needs the same picture twice.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededRange(seed, min, max) {
  const next = mulberry32(seed);
  return min + next() * (max - min);
}

export function scatterPoints(seed, count, x, y, w, h) {
  const next = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({ x: x + next() * w, y: y + next() * h, r: 0.6 + next() * 1.8 });
  }
  return points;
}
