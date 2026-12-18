import { test, expect, type Page } from "@playwright/test";
import { TITLES, answer, continueFromFeedback, feedback, openLesson } from "./lessonSteps";

// The True/False swipe cards: how-apis-work lesson 1, screen 6 (answers: True, False, True)

async function openSwipeCards(page: Page) {
  await openLesson(page);
  for (let i = 0; i < 5; i++) {
    await answer(page, i);
    if (i > 1) await continueFromFeedback(page);
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLES[5]);
}

/** A real finger drag on the card (Chromium touch events), from its middle by (dx, dy) */
async function dragCard(page: Page, dx: number, dy: number) {
  const box = (await page.getByText("Statement", { exact: true }).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let step = 1; step <= 10; step++) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: x + (dx * step) / 10, y: y + (dy * step) / 10 }],
    });
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

test.describe("swipe cards with a finger", () => {
  test.skip(({ isMobile }) => !isMobile, "touch only");

  test("scrolling down over a card that drifts sideways answers nothing", async ({ page }) => {
    await openSwipeCards(page);
    await dragCard(page, 70, 200); // mostly down, 70px sideways: a scroll, not a swipe
    await page.waitForTimeout(300); // the card would answer at once if it took this as a swipe
    await expect(feedback(page)).toHaveCount(0);
    await expect(page.getByText("Card 1 of 3")).toBeVisible();
  });

  test("a sideways swipe still answers the card", async ({ page }) => {
    await openSwipeCards(page);
    await dragCard(page, 120, 10); // right: True, the right answer for card 1
    await expect(feedback(page)).toContainText("Correct");
  });
});

