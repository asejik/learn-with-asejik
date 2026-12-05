// Draws the settled frame of each moment of a Lottie animation as a plain SVG
// of rectangles, circles and text, so the same spacing and label checks that
// run on lesson diagrams also run on animations (owner report, 2026-12-05).
// The frame checked is the last frame of each marker: what the learner sees
// when a moment finishes, and what the arrows and reduced motion show.
//
// Limits: only rectangles ("rc"), ellipses drawn as circles ("el") and text
// layers are drawn; paths are skipped, as paths are in lesson diagrams.
// Between two keyframes a value is interpolated in a straight line, ignoring
// easing; settled frames sit on or after a keyframe, so this is exact there.

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

/** The value of a Lottie property ({a, k}) at a frame, as an array of numbers */
export function valueAt(prop: unknown, frame: number): number[] | null {
  if (!isObject(prop)) return null;
  const asArray = (v: unknown) => (Array.isArray(v) ? v : [v]).map(Number);
  if (prop.a !== 1) return asArray(prop.k);
  const keys = prop.k;
  if (!Array.isArray(keys) || keys.length === 0) return null;
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= frame) i++;
  const now = asArray(keys[i].s);
  const next = keys[i + 1];
  if (frame <= keys[i].t || !next || keys[i].h === 1) return now;
  const share = (frame - keys[i].t) / (next.t - keys[i].t);
  const target = asArray(next.s);
  return now.map((v, n) => v + (target[n] - v) * share);
}

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function shapeItems(items: unknown[], place: (x: number, y: number) => [number, number], scale: number[], frame: number): string {
  let out = "";
  for (const group of items) {
    if (!isObject(group) || group.ty !== "gr" || !Array.isArray(group.it)) continue;
    const stroke = group.it.find((it) => isObject(it) && it.ty === "st") as Json | undefined;
    const width = stroke ? valueAt(stroke.w, frame)?.[0] ?? 0 : 0;
    const strokeAttr = stroke ? ` stroke='#000' stroke-width='${width}'` : "";
    for (const it of group.it) {
      if (!isObject(it)) continue;
      const p = valueAt(it.p, frame);
      const s = valueAt(it.s, frame);
      if (!p || !s) continue;
      const [cx, cy] = place(p[0], p[1]);
      const w = (s[0] * scale[0]) / 100;
      const h = (s[1] * scale[1]) / 100;
      if (it.ty === "rc" && w > 0 && h > 0) {
        out += `<rect x='${cx - w / 2}' y='${cy - h / 2}' width='${w}' height='${h}' fill='#fff'${strokeAttr}/>`;
      } else if (it.ty === "el" && w > 0) {
        out += `<circle cx='${cx}' cy='${cy}' r='${w / 2}' fill='#fff'${strokeAttr}/>`;
      }
    }
  }
  return out;
}

type Place = (x: number, y: number) => [number, number];

/** Maps a point in a layer to the canvas, following its parent layers (which move it but do not hide it). */
function placer(layer: Json, frame: number, byIndex: Map<number, Json>, problems: string[], depth = 0): { place: Place; scale: number[] } | null {
  const ks = layer.ks as Json;
  const pos = valueAt(ks.p, frame) ?? [0, 0];
  const anchor = valueAt(ks.a, frame) ?? [0, 0];
  const own = valueAt(ks.s, frame) ?? [100, 100];
  const local: Place = (x, y) => [pos[0] + ((x - anchor[0]) * own[0]) / 100, pos[1] + ((y - anchor[1]) * own[1]) / 100];
  if (layer.parent === undefined) return { place: local, scale: own };
  const parent = typeof layer.parent === "number" ? byIndex.get(layer.parent) : undefined;
  if (!parent || !isObject(parent.ks) || depth > 10) {
    problems.push(`Animation layer "${String(layer.nm)}" has a parent layer that cannot be found, so it cannot be checked.`);
    return null;
  }
  const up = placer(parent, frame, byIndex, problems, depth + 1);
  if (!up) return null;
  return {
    place: (x, y) => up.place(...local(x, y)),
    scale: [(own[0] * up.scale[0]) / 100, (own[1] * up.scale[1]) / 100],
  };
}

/** One SVG per marker, showing what is visible on the marker's last frame. */
export function lottieMomentSvgs(animation: { w: number; h: number; layers: unknown[]; markers: Array<{ tm: number; dr: number }> }): {
  svgs: string[];
  problems: string[];
} {
  const problems: string[] = [];
  const byIndex = new Map<number, Json>();
  for (const layer of animation.layers) if (isObject(layer) && typeof layer.ind === "number") byIndex.set(layer.ind, layer);
  const svgs = animation.markers.map((marker) => {
    const frame = marker.tm + marker.dr - 1;
    let body = "";
    // Lottie lists the top layer first; SVG draws later elements on top
    for (const layer of [...animation.layers].reverse()) {
      if (!isObject(layer) || !isObject(layer.ks)) {
        problems.push("An animation layer has no transform, so its drawing cannot be checked.");
        continue;
      }
      if (typeof layer.ip === "number" && frame < layer.ip) continue;
      if (typeof layer.op === "number" && frame >= layer.op) continue;
      const opacity = valueAt(layer.ks.o, frame)?.[0] ?? 100;
      if (opacity < 50) continue;
      const placed = placer(layer, frame, byIndex, problems);
      if (!placed) continue;
      const { place, scale } = placed;
      if (layer.ty === 4 && Array.isArray(layer.shapes)) {
        body += shapeItems(layer.shapes, place, scale, frame);
      } else if (layer.ty === 5 && isObject(layer.t)) {
        const doc = (layer.t as Json).d;
        const first = isObject(doc) && Array.isArray(doc.k) && isObject(doc.k[0]) ? (doc.k[0].s as Json) : null;
        if (!first || typeof first.t !== "string" || typeof first.s !== "number") {
          problems.push(`Animation text layer "${String(layer.nm)}" cannot be read, so it cannot be checked.`);
          continue;
        }
        const [x, y] = place(0, 0);
        const anchorName = first.j === 2 ? "middle" : first.j === 1 ? "end" : "start";
        const size = first.s;
        const lineHeight = typeof first.lh === "number" ? first.lh : size * 1.2;
        first.t.split("\r").forEach((line, n) => {
          body += `<text x='${x}' y='${y + n * lineHeight}' font-size='${size}' text-anchor='${anchorName}'>${esc(line)}</text>`;
        });
      }
    }
    return `<svg viewBox='0 0 ${animation.w} ${animation.h}'>${body}</svg>`;
  });
  return { svgs, problems };
}
