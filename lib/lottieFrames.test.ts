import { describe, it, expect } from "vitest";
import { lottieMomentSvgs, valueAt } from "./lottieFrames";
import { findCrowdedShapes } from "./svgLabelFit";

const still = (k: unknown) => ({ a: 0, k });
const rect = (x: number, y: number, w: number, h: number) => ({
  ty: "gr",
  it: [{ ty: "rc", p: still([x + w / 2, y + h / 2]), s: still([w, h]), r: still(0) }, { ty: "fl" }, { ty: "tr" }],
});
const layer = (ind: number, shapes: unknown[], extra: Record<string, unknown> = {}) => ({
  ind,
  ty: 4,
  nm: `layer ${ind}`,
  ip: 0,
  op: 61,
  ks: { o: still(100), p: still([0, 0, 0]), a: still([0, 0, 0]), s: still([100, 100, 100]) },
  shapes,
  ...extra,
});

describe("valueAt", () => {
  const fade = { a: 1, k: [{ t: 0, s: [0], h: 1 }, { t: 10, s: [0] }, { t: 20, s: [100], h: 1 }, { t: 60, s: [100] }] };
  it("holds, then moves in a straight line, then holds", () => {
    expect(valueAt(fade, 5)).toEqual([0]);
    expect(valueAt(fade, 15)).toEqual([50]);
    expect(valueAt(fade, 40)).toEqual([100]);
  });
});

describe("lottieMomentSvgs", () => {
  const screen = rect(48, 30, 264, 180);
  const markers = [{ tm: 0, dr: 30 }, { tm: 30, dr: 30 }];

  it("draws only what is visible at the end of each moment", () => {
    const late = { a: 1, k: [{ t: 0, s: [0], h: 1 }, { t: 30, s: [0] }, { t: 36, s: [100], h: 1 }, { t: 60, s: [100] }] };
    const anim = { w: 360, h: 262, markers, layers: [layer(1, [rect(48, 70, 200, 30)], { ks: { ...layer(0, []).ks, o: late } }), layer(2, [screen])] };
    const { svgs, problems } = lottieMomentSvgs(anim);
    expect(problems).toEqual([]);
    expect(svgs[0].match(/<rect/g)).toHaveLength(1);
    expect(svgs[1].match(/<rect/g)).toHaveLength(2);
    expect(findCrowdedShapes(svgs[0])).toEqual([]);
    expect(findCrowdedShapes(svgs[1])[0]).toContain("left gap 0");
  });

  it("moves a layer with its parent", () => {
    const parent = layer(1, [], { ks: { ...layer(0, []).ks, p: still([100, 0, 0]) } });
    const child = layer(2, [rect(0, 70, 50, 30)], { parent: 1 });
    const { svgs } = lottieMomentSvgs({ w: 360, h: 262, markers, layers: [child, parent] });
    expect(svgs[0]).toContain("<rect x='100' y='70'");
  });

  it("fails closed on a parent that is missing", () => {
    const { problems } = lottieMomentSvgs({ w: 360, h: 262, markers, layers: [layer(2, [screen], { parent: 9 })] });
    expect(problems[0]).toContain("cannot be found");
  });
});
