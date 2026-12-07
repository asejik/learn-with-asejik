import { describe, expect, it } from "vitest";
import { copyText } from "./copyText";

describe("copyText", () => {
  it("resolves true and passes the exact text when the clipboard accepts it", async () => {
    let written = "";
    const ok = await copyText("Explain [topic] simply.\nThen quiz me.", {
      writeText: async (t) => {
        written = t;
      },
    });
    expect(ok).toBe(true);
    expect(written).toBe("Explain [topic] simply.\nThen quiz me.");
  });

  it("resolves false when there is no clipboard", async () => {
    expect(await copyText("x", undefined)).toBe(false);
    expect(await copyText("x", {})).toBe(false);
  });

  it("resolves false when the browser refuses", async () => {
    expect(await copyText("x", { writeText: () => Promise.reject(new DOMException("Denied", "NotAllowedError")) })).toBe(false);
  });

  it("resolves false when writeText throws instead of rejecting", async () => {
    expect(
      await copyText("x", {
        writeText: () => {
          throw new Error("blocked");
        },
      })
    ).toBe(false);
  });

  it("resolves false when the clipboard never answers", async () => {
    expect(await copyText("x", { writeText: () => new Promise<void>(() => {}) }, 20)).toBe(false);
  });
});
