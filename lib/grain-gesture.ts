export type PointerSample = { x: number; y: number; t: number };

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function cutStrength(path: readonly PointerSample[]) {
  if (path.length < 2) return 0;
  const first = path[0], last = path[path.length - 1];
  const dx = last.x - first.x, dy = last.y - first.y;
  const chord = Math.hypot(dx, dy), elapsed = last.t - first.t;
  if (chord < 48 || elapsed <= 0 || elapsed > 150) return 0;
  let length = 0, bend = 0;
  for (let i = 1; i < path.length; i++) {
    const p = path[i], prev = path[i - 1];
    length += Math.hypot(p.x - prev.x, p.y - prev.y);
    bend = Math.max(bend, Math.abs(dx * (p.y-first.y) - dy * (p.x-first.x)) / chord);
  }
  const speed = clamp((chord / elapsed - .65) / .48);
  const straightness = clamp(1 - (bend - 2) / Math.min(6, chord * .04));
  return speed * straightness * clamp(1 - (length / chord - 1) * 12);
}
