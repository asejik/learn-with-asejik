import fs from "fs";
import { gzipSync } from "zlib";
import { describe, expect, it } from "vitest";
import { LOTTIE_PLAYER_KB, readingSeconds } from "./animation";

describe("animation player", () => {
  it("the size on the Play button matches the real compressed player", () => {
    const player = fs.readFileSync("node_modules/lottie-web/build/player/lottie_light.min.js");
    const kb = gzipSync(player, { level: 9 }).length / 1024;
    expect(Math.abs(kb - LOTTIE_PLAYER_KB)).toBeLessThanOrEqual(3);
  });

  it("gives longer captions more time to read, never under 3 seconds", () => {
    expect(readingSeconds("Short one.")).toBe(3);
    expect(readingSeconds("He swaps your card for another one while you look away, then he leaves fast.")).toBeCloseTo(6.5);
  });
});
