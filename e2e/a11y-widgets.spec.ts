import { test, expect, type Page } from "@playwright/test";
import { LAST_LESSON_URL, answer, feedback, openLesson } from "./lessonSteps";

// What a screen reader is told on the match, chat, diagram, fill-in and scene screens (template audit B7 to B11)

async function openMatch(page: Page) {
  await page.goto(LAST_LESSON_URL);
  await page.getByRole("button", { name: "Start lesson" }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Match the When and the Do" })).toBeVisible();
}

test("match pairs: picks are pressed, results are announced, focus moves on after a match", async ({ page }) => {
  await openMatch(page);
  const pays = page.getByRole("button", { name: "A customer pays" });
  await pays.click();
  await expect(pays).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Email the order to Kemi" }).click();
  await expect(page.getByRole("status")).toHaveText("Not a match. Try another pair.");
  await expect(pays).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("button", { name: "A customer pays" }).click();
  await page.getByRole("button", { name: "Add the sale to the sales sheet" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Matched: A customer pays with Add the sale to the sales sheet. 1 of 3 matched."
  );
  // The matched buttons are disabled, so focus goes to the next item still to pair
  await expect(page.getByRole("button", { name: "Someone fills in the order form" })).toBeFocused();
  await expect(page.getByRole("button", { name: /^A customer pays\s*, matched$/ })).toBeDisabled();
});

test("chat replies are marked best or not the best, not safe or risky", async ({ page }) => {
  await page.goto("/courses/spot-scams/02-fake-alerts-and-otps");
  await page.getByRole("button", { name: "Start lesson" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Yes, that's me. What should I do?" }).click();
  await expect(page.getByRole("img", { name: "Not the best reply", exact: true })).toBeVisible();
  await feedback(page).getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "No. I'm ending this call." }).click();
  await expect(page.getByRole("img", { name: "Best reply", exact: true })).toBeVisible();
});

test("diagram: the chosen part is pressed and its definition is announced", async ({ page }) => {
  await openLesson(page);
  for (let i = 0; i < 4; i++) {
    await answer(page, i);
    if (i > 1) await feedback(page).getByRole("button", { name: "Continue" }).click();
  }
  const first = page.getByRole("button", { name: /^1\. Request/ });
  const second = page.getByRole("button", { name: /^2\. Server Processing/ });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await second.click();
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  const card = page.locator("[aria-live=polite]").filter({ has: page.getByRole("heading", { level: 3 }) });
  await expect(card).toHaveCount(1);
});

test("fill-in marks the chosen word right or wrong after Check, in words", async ({ page }) => {
  await openLesson(page);
  await answer(page, 0);
  await answer(page, 1);
  await answer(page, 2, false);
  await expect(page.getByRole("button", { name: /^cable/ })).toContainText("Not the answer");
  await feedback(page).getByRole("button", { name: "Continue" }).click();
  await answer(page, 3);
  await feedback(page).getByRole("button", { name: "Continue" }).click();
  await answer(page, 4);
  await feedback(page).getByRole("button", { name: "Continue" }).click();
  await answer(page, 5);
  await feedback(page).getByRole("button", { name: "Continue" }).click();
  // The missed fill-in comes back: answer it right this time
  await page.getByRole("button", { name: "contract", exact: true }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("button", { name: /^contract/ })).toContainText("Right pick");
});

test("a finished scene says so in the blue panel", async ({ page }) => {
  await page.goto("/courses/how-apis-work/02-apis-in-your-day");
  await page.getByRole("button", { name: "Start lesson" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Next moment" }).click();
  await expect(feedback(page)).toContainText("Scene finished");
  await expect(feedback(page)).not.toContainText("All parts explored");
});
