import { test, expect } from "@playwright/test";
import { TITLES, answer, continueFromFeedback, openLesson, waitUntilPlaceSaved, waitUntilSavedForOffline } from "./lessonSteps";

const heading = (page: import("@playwright/test").Page) => page.getByRole("heading", { level: 1 });

// US-04: a lesson opened once keeps working offline, and progress survives a reload
test("a lesson reloads offline at the same screen and can be continued", async ({ page, context }) => {
  await openLesson(page);
  await answer(page, 0);
  await answer(page, 1);
  await answer(page, 2);
  await continueFromFeedback(page);
  await expect(heading(page)).toHaveText(TITLES[3]);
  await waitUntilSavedForOffline(page);
  await waitUntilPlaceSaved(page, 3);

  await context.setOffline(true);
  await page.reload();
  await expect(heading(page)).toHaveText(TITLES[3]);
  await expect(page.getByText("Offline Mode")).toBeVisible();

  // Answering still works offline, and the new place is saved on the phone
  await answer(page, 3);
  await continueFromFeedback(page);
  await expect(heading(page)).toHaveText(TITLES[4]);
  await waitUntilPlaceSaved(page, 4);
  await page.reload();
  await expect(heading(page)).toHaveText(TITLES[4]);
  await context.setOffline(false);
});
