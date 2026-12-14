import { describe, it, expect, vi } from "vitest";
import {
  MAX_ATTEMPTS_PER_SCREEN,
  attemptNumber,
  isRetryAttempt,
  lessonProgressPosition,
  planRetry,
  readWithTimeout,
  restorePlayerPosition,
  retryLabel,
  shouldRevealAnswer,
  shouldRevealInReview,
} from "./lessonProgress";

const SCREEN_IDS = ["s1", "s2", "s3", "s4", "s5"];

function record(overrides: Record<string, unknown> = {}) {
  return {
    key: "course_lesson",
    courseSlug: "course",
    lessonSlug: "lesson",
    currentScreenIndex: 2,
    completedScreenIds: [],
    retryQueue: [],
    sequence: [...SCREEN_IDS],
    positionSavedAt: 2000,
    ...overrides,
  };
}

describe("restorePlayerPosition", () => {
  it("resumes at the saved screen", () => {
    expect(restorePlayerPosition(SCREEN_IDS, record())).toEqual({
      sequence: SCREEN_IDS,
      currentIndex: 2,
      retryQueue: [],
    });
  });

  it("keeps retry screens queued after a wrong answer", () => {
    const sequence = ["s1", "s2", "s3", "s4", "s5", "s2"];
    expect(
      restorePlayerPosition(
        SCREEN_IDS,
        record({ sequence, currentScreenIndex: 3, retryQueue: ["s2"] })
      )
    ).toEqual({ sequence, currentIndex: 3, retryQueue: ["s2"] });
  });

  it("starts fresh when there is no saved state", () => {
    expect(restorePlayerPosition(SCREEN_IDS, null)).toBeNull();
    expect(restorePlayerPosition(SCREEN_IDS, undefined)).toBeNull();
  });

  it("starts fresh for records saved before positions were stored", () => {
    expect(restorePlayerPosition(SCREEN_IDS, record({ sequence: undefined }))).toBeNull();
  });

  it("starts fresh when a saved screen was removed from the lesson", () => {
    expect(
      restorePlayerPosition(SCREEN_IDS, record({ sequence: ["s1", "s2", "gone", "s4", "s5"] }))
    ).toBeNull();
    expect(
      restorePlayerPosition(SCREEN_IDS, record({ retryQueue: ["gone"] }))
    ).toBeNull();
  });

  it("starts fresh when a screen was added to the lesson", () => {
    expect(
      restorePlayerPosition([...SCREEN_IDS, "s6"], record())
    ).toBeNull();
  });

  it("starts fresh when the saved index is out of bounds or not an integer", () => {
    for (const bad of [-1, 5, 99, 1.5, Number.NaN, "2", null]) {
      expect(restorePlayerPosition(SCREEN_IDS, record({ currentScreenIndex: bad }))).toBeNull();
    }
  });

  it("starts fresh after the lesson was finished", () => {
    expect(
      restorePlayerPosition(SCREEN_IDS, record({ completedAt: 3000, positionSavedAt: 2000 }))
    ).toBeNull();
    expect(
      restorePlayerPosition(SCREEN_IDS, record({ completedAt: 3000, positionSavedAt: undefined }))
    ).toBeNull();
  });

  it("resumes a retake that was started after the lesson was finished", () => {
    expect(
      restorePlayerPosition(SCREEN_IDS, record({ completedAt: 3000, positionSavedAt: 4000 }))
    ).toEqual({ sequence: SCREEN_IDS, currentIndex: 2, retryQueue: [] });
  });

  it("starts fresh for garbled data", () => {
    for (const garbled of ["text", 42, [], { sequence: "s1" }, record({ sequence: [1, 2, 3, 4, 5] }), record({ retryQueue: "s2" })]) {
      expect(restorePlayerPosition(SCREEN_IDS, garbled)).toBeNull();
    }
  });
});

describe("planRetry", () => {
  const LESSON = ["s1", "s2", "s3", "s4", "s5", "s6"];

  it("brings a wrong answer back after three other screens", () => {
    expect(planRetry(LESSON, 1, "s2")).toEqual({
      sequence: ["s1", "s2", "s3", "s4", "s5", "s2", "s6"],
      screensBefore: 3,
    });
  });

  it("puts the retry at the end, and says how close it is, when fewer screens remain", () => {
    expect(planRetry(LESSON, 4, "s5")).toEqual({
      sequence: ["s1", "s2", "s3", "s4", "s5", "s6", "s5"],
      screensBefore: 1,
    });
    expect(planRetry(LESSON, 5, "s6")).toEqual({
      sequence: [...LESSON, "s6"],
      screensBefore: 0,
    });
  });

  it("queues a missed retry again, until the question has had 4 tries", () => {
    expect(MAX_ATTEMPTS_PER_SCREEN).toBe(4);
    // s2 missed on its first try (index 1), then on its retry (index 5)
    const second = ["s1", "s2", "s3", "s4", "s5", "s2", "s6"];
    expect(planRetry(second, 5, "s2")).toEqual({
      sequence: ["s1", "s2", "s3", "s4", "s5", "s2", "s6", "s2"],
      screensBefore: 1,
    });
    // The fourth try missed: nothing more is queued
    const fourth = [...LESSON, "s2", "s2", "s2"];
    expect(planRetry(fourth, fourth.length - 1, "s2")).toBeNull();
  });

  it("does not queue a second copy when one is already waiting (a reload while the feedback was open)", () => {
    const queued = ["s1", "s2", "s3", "s4", "s5", "s2", "s6"];
    expect(planRetry(queued, 1, "s2")).toEqual({ sequence: queued, screensBefore: 3, alreadyQueued: true });
  });

  it("never grows an old saved sequence that already holds the most copies", () => {
    const oldSave = [...LESSON, "s2", "s2", "s2", "s2"];
    expect(planRetry(oldSave, oldSave.length - 1, "s2")).toBeNull();
  });

  it("finishes even if every try of every question is wrong", () => {
    let sequence = [...LESSON];
    for (let index = 0; index < sequence.length; index++) {
      sequence = planRetry(sequence, index, sequence[index])?.sequence ?? sequence;
    }
    expect(sequence).toHaveLength(LESSON.length * MAX_ATTEMPTS_PER_SCREEN);
  });

  it("a last-screen question missed every time comes back next, up to its cap", () => {
    let sequence = [...LESSON];
    for (let index = LESSON.length - 1; index < sequence.length; index++) {
      const plan = planRetry(sequence, index, "s6");
      if (plan) expect(plan.screensBefore).toBe(0);
      sequence = plan?.sequence ?? sequence;
    }
    expect(sequence).toHaveLength(LESSON.length + MAX_ATTEMPTS_PER_SCREEN - 1);
  });
});

describe("attemptNumber and shouldRevealAnswer", () => {
  const SEQ = ["s1", "s2", "s3", "s2", "s4", "s2"];

  it("counts which try of its question each position is", () => {
    expect(attemptNumber(SEQ, 1)).toBe(1);
    expect(attemptNumber(SEQ, 3)).toBe(2);
    expect(attemptNumber(SEQ, 5)).toBe(3);
  });

  it("shows the answer from the second miss, not the first", () => {
    expect(shouldRevealAnswer(SEQ, 1)).toBe(false);
    expect(shouldRevealAnswer(SEQ, 3)).toBe(true);
    expect(shouldRevealAnswer(SEQ, 5)).toBe(true);
  });
});

describe("shouldRevealInReview", () => {
  it("does not spoil a first retry that is still to come", () => {
    // s2 missed once (index 1), its retry waits at index 5; the learner is at index 3
    const seq = ["s1", "s2", "s3", "s4", "s5", "s2", "s6"];
    expect(shouldRevealInReview(seq, 3, "s2")).toBe(false);
  });

  it("shows the answer once the waiting try would show it, or when none is waiting", () => {
    // Missed twice: the third try (index 7) will show the answer anyway
    const twice = ["s1", "s2", "s3", "s4", "s5", "s2", "s6", "s2"];
    expect(shouldRevealInReview(twice, 7, "s2")).toBe(true);
    // Answered right on its retry: nothing waiting
    const done = ["s1", "s2", "s3", "s4", "s5", "s2", "s6"];
    expect(shouldRevealInReview(done, 6, "s2")).toBe(true);
  });
});

describe("lessonProgressPosition", () => {
  it("counts the lesson's own screens, so retries never move the bar back", () => {
    const seq = ["s1", "s2", "s3", "s2", "s4", "s2"];
    expect(lessonProgressPosition(seq, 0)).toEqual({ position: 1, total: 4 });
    expect(lessonProgressPosition(seq, 2)).toEqual({ position: 3, total: 4 });
    // On the retry of s2 the bar stays where it was
    expect(lessonProgressPosition(seq, 3)).toEqual({ position: 3, total: 4 });
    expect(lessonProgressPosition(seq, 5)).toEqual({ position: 4, total: 4 });
  });
});

describe("retryLabel", () => {
  it("says how far away the retry is", () => {
    expect(retryLabel(0)).toBe("Comes back next");
    expect(retryLabel(1)).toBe("Comes back after 1 screen");
    expect(retryLabel(3)).toBe("Comes back after 3 screens");
  });
});

describe("isRetryAttempt", () => {
  it("is false on the first attempt and true on the retry", () => {
    const sequence = ["s1", "s2", "s3", "s2"];
    expect(isRetryAttempt(sequence, 1)).toBe(false);
    expect(isRetryAttempt(sequence, 3)).toBe(true);
    expect(isRetryAttempt(sequence, 0)).toBe(false);
  });
});

describe("readWithTimeout", () => {
  it("returns the value when the read is fast", async () => {
    expect(await readWithTimeout(Promise.resolve("saved"), 3000)).toEqual({ timedOut: false, value: "saved" });
  });

  it("gives up when the read never finishes", async () => {
    vi.useFakeTimers();
    const result = readWithTimeout(new Promise<string>(() => undefined), 3000);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await result).toEqual({ timedOut: true });
    vi.useRealTimers();
  });

  it("passes a read error on", async () => {
    await expect(readWithTimeout(Promise.reject(new Error("boom")), 3000)).rejects.toThrow("boom");
  });
});
