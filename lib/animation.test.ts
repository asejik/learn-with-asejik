import fs from "fs";
import { gzipSync } from "zlib";
import { describe, expect, it } from "vitest";
import { LOTTIE_PLAYER_KB } from "./animation";

describe("animation player", () => {
  it("the size on the Play button matches the real compressed player", () => {
    const player = fs.readFileSync("node_modules/lottie-web/build/player/lottie_light.min.js");
    const kb = gzipSync(player, { level: 9 }).length / 1024;
    expect(Math.abs(kb - LOTTIE_PLAYER_KB)).toBeLessThanOrEqual(3);
  });
});
