// Torn-paper shapes, generated from a seed so a given tear looks hand-made but
// is identical on every render (no hydration or re-render flicker).

/** Small seeded PRNG (mulberry32): same seed, same sequence. */
export const random = (seed) => {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Offsets along a tear: mostly small jitter with a slow drift and an
 * occasional deeper bite, which is what makes it read as paper.
 * @returns {number[]} values in [-1, 1], one per step (steps + 1 in total)
 */
export const tearProfile = (seed, steps) => {
  const rand = random(seed);
  const out = [];
  let drift = 0;
  for (let i = 0; i <= steps; i++) {
    drift += (rand() - 0.5) * 0.35;
    drift *= 0.85;
    const bite = rand() < 0.08 ? (rand() - 0.5) * 1.4 : 0;
    const v = drift + (rand() - 0.5) * 0.45 + bite;
    out.push(Math.max(-1, Math.min(1, v)));
  }
  return out;
};

const round = (n) => Math.round(n * 100) / 100;

/**
 * SVG path for a horizontal tear across a `width × height` box, filled below
 * the tear. `inset` pulls the tear down (used for the lighter fibre layer).
 */
export const tearPath = (seed, { width = 1000, height = 40, steps = 120, inset = 0 } = {}) => {
  const profile = tearProfile(seed, steps);
  const mid = height / 2;
  const amp = (height / 2) * 0.9;
  const points = profile.map((v, i) => `${round((i / steps) * width)},${round(mid + inset + v * amp)}`);
  return `M0,${height} L${points.join(" L")} L${width},${height} Z`;
};

/**
 * CSS clip-path keeping one side of a tear, in percentages, for splitting an
 * image (the home hero).
 * @param {number} seed
 * @param {{ axis?: "vertical" | "horizontal", at?: number, amplitude?: number, steps?: number, keep?: "start" | "end" }} options
 *   vertical: the tear runs top to bottom at `at`% from the left; keep "start" = the left side.
 *   horizontal: the tear runs left to right at `at`% from the top; keep "start" = the top side.
 */
export const tearClipPath = (
  seed,
  { axis = "vertical", at = 50, amplitude = 2, steps = 60, keep = "start" } = {},
) => {
  const profile = tearProfile(seed, steps);
  const line = profile.map((v, i) => {
    const along = round((i / steps) * 100);
    const across = round(at + v * amplitude);
    return axis === "vertical" ? `${across}% ${along}%` : `${along}% ${across}%`;
  });
  let corners;
  if (axis === "vertical") corners = keep === "start" ? ["0% 100%", "0% 0%"] : ["100% 100%", "100% 0%"];
  else corners = keep === "start" ? ["100% 0%", "0% 0%"] : ["100% 100%", "0% 100%"];
  return `polygon(${[...line, ...corners].join(", ")})`;
};

/** A ragged rectangle as a clip-path, for torn stickers. */
export const raggedRectClipPath = (seed, { jag = 6, perSide = 14 } = {}) => {
  const rand = random(seed);
  const j = () => round(rand() * jag);
  const pts = [];
  for (let i = 0; i < perSide; i++) pts.push(`${round((i / perSide) * 100)}% ${j()}%`);
  for (let i = 0; i < perSide / 3; i++) pts.push(`${round(100 - j() / 2)}% ${round((i / (perSide / 3)) * 100)}%`);
  for (let i = perSide; i > 0; i--) pts.push(`${round((i / perSide) * 100)}% ${round(100 - j())}%`);
  for (let i = Math.ceil(perSide / 3); i > 0; i--) pts.push(`${round(j() / 2)}% ${round((i / (perSide / 3)) * 100)}%`);
  return `polygon(${pts.join(", ")})`;
};
