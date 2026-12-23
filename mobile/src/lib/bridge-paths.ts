export const WEEK = { x0: 44, x1: 346, deck: 96, control: -72 };
export const FINALE = { x0: 62, x1: 326, deck: 154, control: -126 };

const r = (v: number) => Math.round(v * 10) / 10;

/** One strand per student under the arch, and the arch split where the week has got to. */
export function bridgePaths(total: number, done: number, { x0, x1, deck, control } = WEEK) {
  const mid = (x0 + x1) / 2;
  const at = (t: number) => ({ x: x0 + (x1 - x0) * t, y: deck * ((1 - t) ** 2 + t ** 2) + 2 * (1 - t) * t * control });
  const strands = Array.from({ length: total }, (_, i) => {
    const { x, y } = at((i + 1) / (total + 1));
    return { x: r(x), top: r(Math.min(y + 5, deck)) };
  });
  const t = done <= 0 ? 0 : done >= total ? 1 : (done + 0.5) / (total + 1);
  const { x, y } = at(t);
  return {
    strands,
    built: t > 0 ? `M${x0} ${deck}Q${r(x0 + (mid - x0) * t)} ${r(deck + (control - deck) * t)} ${r(x)} ${r(y)}` : "",
    unbuilt: t < 1 ? `M${r(x)} ${r(y)}Q${r(mid + (x1 - mid) * t)} ${r(control + (deck - control) * t)} ${x1} ${deck}` : "",
  };
}
