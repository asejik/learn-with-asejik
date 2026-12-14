/**
 * Resume rules for the lesson player (US-04).
 *
 * Takes the saved lesson state (read back from IndexedDB, so treated as
 * untrusted) and decides where the learner should resume. Returns null when
 * the lesson should start from the first screen instead.
 */

export interface RestoredPosition {
  sequence: string[];
  currentIndex: number;
  retryQueue: string[];
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function restorePlayerPosition(
  lessonScreenIds: string[],
  saved: unknown
): RestoredPosition | null {
  if (typeof saved !== "object" || saved === null || Array.isArray(saved)) {
    return null;
  }
  const record = saved as Record<string, unknown>;
  const { sequence, retryQueue, currentScreenIndex, completedAt, positionSavedAt } = record;

  // Finished lessons start again from the top, unless a retake has been
  // saved since the finish.
  if (typeof completedAt === "number") {
    if (typeof positionSavedAt !== "number" || positionSavedAt <= completedAt) {
      return null;
    }
  }

  if (!isStringArray(sequence) || !isStringArray(retryQueue)) {
    return null;
  }

  // The saved order must still match the lesson: every saved screen exists,
  // and every lesson screen is in the saved order. Extra entries can only be
  // retry repeats. Anything else means the content changed after a redeploy.
  const known = new Set(lessonScreenIds);
  if (!sequence.every((id) => known.has(id)) || !retryQueue.every((id) => known.has(id))) {
    return null;
  }
  const savedIds = new Set(sequence);
  if (!lessonScreenIds.every((id) => savedIds.has(id))) {
    return null;
  }

  if (
    typeof currentScreenIndex !== "number" ||
    !Number.isInteger(currentScreenIndex) ||
    currentScreenIndex < 0 ||
    currentScreenIndex >= sequence.length
  ) {
    return null;
  }

  return { sequence, currentIndex: currentScreenIndex, retryQueue };
}

/**
 * Active-recall retry rules. A wrongly answered question comes back three
 * screens later (or at the end if fewer remain), until it is answered right
 * or has been tried MAX_ATTEMPTS_PER_SCREEN times. From the second miss the
 * answer is shown (see shouldRevealAnswer), so the next try can always be
 * passed; the cap still guarantees every lesson can be finished (OWN-01).
 */
export const RETRY_GAP_SCREENS = 3;
export const MAX_ATTEMPTS_PER_SCREEN = 4;

export interface RetryPlan {
  /** The screen order with the retry inserted */
  sequence: string[];
  /** How many screens come before the retry (0 means it is next) */
  screensBefore: number;
  /** A copy was already waiting, so this miss is a repeat miss (the answer can be shown) */
  alreadyQueued?: boolean;
}

export function planRetry(
  sequence: string[],
  currentIndex: number,
  screenId: string
): RetryPlan | null {
  // Already queued ahead (a reload while the feedback was open): keep that copy
  const queued = sequence.indexOf(screenId, currentIndex + 1);
  if (queued !== -1) return { sequence, screensBefore: queued - currentIndex - 1, alreadyQueued: true };

  const timesScheduled = sequence.filter((id) => id === screenId).length;
  if (timesScheduled >= MAX_ATTEMPTS_PER_SCREEN) return null;

  const insertIndex = Math.min(currentIndex + RETRY_GAP_SCREENS + 1, sequence.length);
  const next = [...sequence];
  next.splice(insertIndex, 0, screenId);
  return { sequence: next, screensBefore: insertIndex - currentIndex - 1 };
}

/** Badge text for a queued retry, e.g. "Comes back next" or "Comes back after 3 screens". */
export function retryLabel(screensBefore: number): string {
  if (screensBefore === 0) return "Comes back next";
  return `Comes back after ${screensBefore} screen${screensBefore === 1 ? "" : "s"}`;
}

/** True when the screen at this position is a retry, not the first attempt. */
export function isRetryAttempt(sequence: string[], index: number): boolean {
  return index > sequence.indexOf(sequence[index]);
}

/** Which try of its question the screen at this position is: 1 for the first. */
export function attemptNumber(sequence: string[], index: number): number {
  return sequence.slice(0, index + 1).filter((id) => id === sequence[index]).length;
}

/** A wrong answer on the second try or later shows the right answer. */
export function shouldRevealAnswer(sequence: string[], index: number): boolean {
  return attemptNumber(sequence, index) >= 2;
}

/**
 * Looking back at an earlier screen: a wrong answer shows the right one only
 * if that question's next scored try (at or after the learner's place) would
 * show it anyway, so looking back never spoils a pending first retry.
 */
export function shouldRevealInReview(sequence: string[], currentIndex: number, screenId: string): boolean {
  const pending = sequence.indexOf(screenId, currentIndex);
  return pending === -1 || attemptNumber(sequence, pending) >= 3;
}

/**
 * Progress through the lesson's own screens, not its retries: how many
 * different screens have been reached up to this position (1-based), and
 * how many screens the lesson has. Retries never move the bar backwards.
 */
export function lessonProgressPosition(sequence: string[], index: number): { position: number; total: number } {
  return {
    position: new Set(sequence.slice(0, index + 1)).size,
    total: new Set(sequence).size,
  };
}

/** How long to wait for saved progress before starting the lesson fresh. */
export const RESTORE_TIMEOUT_MS = 3000;

export type TimedRead<T> = { timedOut: false; value: T } | { timedOut: true };

/** Resolves with the read's value, or `{ timedOut: true }` if it takes too long. */
export function readWithTimeout<T>(read: Promise<T>, ms: number): Promise<TimedRead<T>> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve({ timedOut: true }), ms);
    read.then(
      (value) => {
        clearTimeout(timer);
        resolve({ timedOut: false, value });
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}
