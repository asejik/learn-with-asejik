import { expect, type Page } from "@playwright/test";

export const LESSON_URL = "/courses/how-apis-work/01-what-is-an-api";

// Titles of the seven screens in how-apis-work/01-what-is-an-api
export const TITLES = [
  "The Digital Waiter",
  "From Your Phone to the Server",
  "The Contract Between Systems",
  "Real-World API In Action",
  "The Request-Response Lifecycle",
  "API Myths vs. Realities",
  "HTTP Status Code Matching",
];

export const feedback = (page: Page) => page.getByRole("region", { name: "Answer Feedback" });

/** Opens the lesson, passes the opening card, and lands on screen 1 */
export async function openLesson(page: Page) {
  await page.goto(LESSON_URL);
  await page.getByRole("button", { name: "Start lesson" }).click();
  await expect(page.getByRole("heading", { level: 1, name: TITLES[0] })).toBeVisible();
}

/** After the last screen of lesson 1: passes the lesson recap. Lesson 1 is not the
 *  course's last lesson, so no course finish card follows (see LAST_LESSON_URL). */
export async function passClosingCards(page: Page) {
  await expect(page.getByRole("heading", { name: "What you learned" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
}

/** Saves finished lessons for a course straight into the app's storage, as if played earlier */
export async function seedFinishedLessons(page: Page, courseSlug: string, lessonSlugs: string[]) {
  await page.evaluate(
    ({ courseSlug, lessonSlugs }) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("asejik_learning_db", 1);
        open.onerror = () => reject(open.error);
        // Same stores as lib/db.ts, in case the app has not created them yet
        open.onupgradeneeded = () => {
          const d = open.result;
          if (!d.objectStoreNames.contains("user_profile")) d.createObjectStore("user_profile");
          if (!d.objectStoreNames.contains("course_progress")) d.createObjectStore("course_progress", { keyPath: "courseSlug" });
          if (!d.objectStoreNames.contains("lesson_state")) d.createObjectStore("lesson_state", { keyPath: "key" });
        };
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction("course_progress", "readwrite");
          tx.objectStore("course_progress").put({
            courseSlug,
            completedLessonSlugs: lessonSlugs,
            activeLessonSlug: lessonSlugs[lessonSlugs.length - 1],
            lastActiveAt: Date.now(),
            percentage: 0,
          });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        };
      }),
    { courseSlug, lessonSlugs }
  );
}

// The course's last lesson, how-apis-work/06-connect-without-code: its end shows the course finish card
export const LAST_LESSON_URL = "/courses/how-apis-work/06-connect-without-code";

/** Plays the last lesson from its opening card to its lesson recap card */
export async function playLastLesson(page: Page, onScreen: (label: string) => Promise<void> = async () => {}) {
  await page.goto(LAST_LESSON_URL);
  await page.getByRole("button", { name: "Start lesson" }).click();
  const readings = ["When This Happens, Do That", "Webhooks: The Service Calls You", "No-Code Tools"];
  for (const title of readings) {
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await onScreen(title);
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Match the When and the Do" })).toBeVisible();
  const pairs: Array<[string, string]> = [
    ["A customer pays", "Add the sale to the sales sheet"],
    ["Someone fills in the order form", "Email the order to Kemi"],
    ["A shoe size runs low in stock", "Remind Kemi to reorder it"],
  ];
  for (const [left, right] of pairs) {
    await page.getByRole("button", { name: left, exact: true }).click();
    await page.getByRole("button", { name: right, exact: true }).click();
  }
  await continueFromFeedback(page);
  await expect(page.getByRole("heading", { level: 1, name: "Reading a Developer Page" })).toBeVisible();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kemi's Flow in Order" })).toBeVisible();
  await page
    .getByRole("button", {
      name: "The customer pays, the payment service sends a webhook, then the no-code tool adds a row and emails Kemi.",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await continueFromFeedback(page);
  await expect(page.getByRole("heading", { name: "What you learned" })).toBeVisible();
}

/** Answers screen `index` (wrongly if `correct` is false, cloze and choice only). Stops before Continue. */
export async function answer(page: Page, index: number, correct = true) {
  switch (index) {
    case 0:
    case 1:
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      return;
    case 2:
      await page.getByRole("button", { name: correct ? "contract" : "cable", exact: true }).click();
      await page.getByRole("button", { name: "Check answer", exact: true }).click();
      break;
    case 3:
      await page.getByRole("button", { name: correct ? /^The app sends/ : /^Your smartphone/ }).click();
      await page.getByRole("button", { name: "Check answer" }).click();
      break;
    case 5:
      // Each card gets its own feedback; the button moves to the next card
      const deck = [true, false, true];
      for (let i = 0; i < deck.length; i++) {
        const isTrue = deck[i];
        await page.getByRole("button", { name: isTrue ? "True / Yes" : "False / No" }).click();
        await expect(feedback(page)).toBeVisible();
        if (i < 2) await feedback(page).getByRole("button", { name: "Next card" }).click();
        else await feedback(page).getByRole("button", { name: "See results" }).click();
      }
      break;
    case 4:
      for (const label of ["1. Request", "2. Server Processing", "3. Response"]) {
        await page.getByRole("button", { name: label }).click();
      }
      // The last step explored completes the screen by itself
      break;
    case 6: {
      const pairs: Array<[string, string]> = [
        ["200 OK", "Request succeeded and data was returned"],
        ["401 Unauthorized", "API key or user login is missing or wrong"],
        ["404 Not Found", "What you asked for (the page or item) does not exist"],
        ["500 Internal Server Error", "The remote server crashed or failed internally"],
      ];
      for (const [left, right] of pairs) {
        await page.getByRole("button", { name: left, exact: true }).click();
        await page.getByRole("button", { name: right, exact: true }).click();
      }
      break;
    }
  }
  await expect(feedback(page)).toBeVisible();
}

// The one multi-select question: use-ai-at-work lesson 4, screen 3 (answers: lines 1, 3 and 5)
export const MULTI_SELECT_URL = "/courses/use-ai-at-work/04-cv-and-interviews";

/** Opens the multi-select question, picks one answer and one line that is not an answer, and checks */
export async function answerMultiSelectPartly(page: Page) {
  await page.goto(MULTI_SELECT_URL);
  await page.getByRole("button", { name: "Start lesson" }).click();
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Spot the Problems" })).toBeVisible();
  await page.getByRole("button", { name: /managed the administrative office/ }).click();
  await page.getByRole("button", { name: /filed records/ }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(feedback(page)).toBeVisible();
}

export async function continueFromFeedback(page: Page) {
  await feedback(page).getByRole("button", { name: /Continue|Complete Lesson/ }).click();
}

/** Waits until this lesson's place, at screen `screenIndex`, is in the phone's storage.
 *  The app saves just after each screen shows, so a reload any sooner can lose the last step. */
export async function waitUntilPlaceSaved(page: Page, screenIndex: number) {
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            new Promise<unknown>((resolve) => {
              const [, , courseSlug, lessonSlug] = location.pathname.replace(/\.html$/, "").split("/");
              const open = indexedDB.open("asejik_learning_db", 1);
              open.onerror = () => resolve(`storage did not open: ${open.error?.name}`);
              open.onsuccess = () => {
                const db = open.result;
                if (!db.objectStoreNames.contains("lesson_state")) {
                  db.close();
                  return resolve("no lesson store yet");
                }
                const tx = db.transaction("lesson_state");
                tx.oncomplete = tx.onabort = () => db.close();
                const get = tx.objectStore("lesson_state").get(`${courseSlug}_${lessonSlug}`);
                get.onsuccess = () => resolve(get.result?.currentScreenIndex ?? "nothing saved yet");
                get.onerror = () => resolve(`read failed: ${get.error?.name}`);
              };
            })
        ),
      { timeout: 10_000 }
    )
    .toBe(screenIndex);
}

/** Waits until the service worker has saved this page and every build file it loaded */
export async function waitUntilSavedForOffline(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const files = performance
            .getEntriesByType("resource")
            .map((e) => e.name)
            .filter((n) => n.includes("/_next/static/") && n.endsWith(".js"));
          if (files.length === 0) return ["(no build files loaded yet)"];
          const wanted = [location.pathname, ...files];
          const saved = await Promise.all(wanted.map((f) => caches.match(f)));
          // Lists what is still missing, so a failure names the file
          return wanted.filter((_, i) => !saved[i]);
        }),
      { timeout: 20_000 }
    )
    .toEqual([]);
}
