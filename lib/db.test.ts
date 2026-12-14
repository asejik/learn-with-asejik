import { describe, expect, it } from "vitest";
import { getCourseProgress, openWithTimeout, saveCourseProgress, saveLessonState } from "./db";

// Vitest runs in Node, where there is no IndexedDB: the same situation as a
// phone whose storage is blocked or full.
describe("when the phone's storage is unavailable", () => {
  it("still counts progress but says it was not saved to storage", async () => {
    const result = await saveCourseProgress("course-a", "lesson-1", 4);
    expect(result).toEqual({ percentage: 25, persisted: false });
    expect((await getCourseProgress("course-a"))?.completedLessonSlugs).toEqual(["lesson-1"]);
  });

  it("reports a lesson-position save as not saved", async () => {
    expect(await saveLessonState("course-a", "lesson-1", { currentScreenIndex: 2 })).toBe(false);
  });
});

describe("opening storage", () => {
  const connection = () => ({ closed: false, close() { this.closed = true; } });

  it("passes a connection that opens in time straight through", async () => {
    const db = connection();
    expect(await openWithTimeout(Promise.resolve(db), 50)).toBe(db);
    expect(db.closed).toBe(false);
  });

  it("gives up on storage that never opens, so saves fail instead of waiting forever", async () => {
    const neverOpens = new Promise<ReturnType<typeof connection>>(() => undefined);
    await expect(openWithTimeout(neverOpens, 10)).rejects.toMatchObject({ name: "TimeoutError" });
  });

  it("closes a connection that opens after it gave up", async () => {
    const db = connection();
    let open: (value: typeof db) => void = () => undefined;
    const late = new Promise<typeof db>((resolve) => (open = resolve));
    await expect(openWithTimeout(late, 10)).rejects.toMatchObject({ name: "TimeoutError" });
    open(db);
    await late;
    await Promise.resolve();
    expect(db.closed).toBe(true);
  });

  it("passes on an error from opening", async () => {
    await expect(openWithTimeout(Promise.reject(new Error("QuotaExceeded")), 50)).rejects.toThrow("QuotaExceeded");
  });
});
