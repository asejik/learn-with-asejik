import { test, expect, type Page } from "@playwright/test";
import { TITLES, answer, feedback, openLesson } from "./lessonSteps";

// Keyboard and screen-reader focus (P16-U01)

/** Presses Tab `times` times and checks focus never leaves `dialog` */
async function expectTabStaysIn(page: Page, dialogName: string | RegExp, times: number) {
  const dialog = page.getByRole("dialog", { name: dialogName });
  for (let i = 0; i < times; i++) {
    await page.keyboard.press(i % 2 ? "Shift+Tab" : "Tab");
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
}

test("each new screen moves focus to its heading", async ({ page }) => {
  await openLesson(page);
  await expect(page.getByRole("heading", { level: 1, name: TITLES[0] })).toBeFocused();
  await page.getByRole("button", { name: "Continue", exact: true }).press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: TITLES[1] })).toBeFocused();
  // The new screen starts at the top, so the heading is not hidden under the sticky bar
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("feedback moves focus to its Continue button", async ({ page }) => {
  await openLesson(page);
  await answer(page, 0);
  await answer(page, 1);
  await answer(page, 2);
  const next = feedback(page).getByRole("button", { name: "Continue" });
  await expect(next).toBeFocused();
  // Screen readers read the focused button's description, so it carries the verdict and why
  await expect(next).toHaveAccessibleDescription(/^Spot on! Correct answer\. .*An API is an agreed contract/);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: TITLES[3] })).toBeFocused();
});

test("a wrong answer's verdict and retry note are read with the focused button", async ({ page }) => {
  await openLesson(page);
  await answer(page, 0);
  await answer(page, 1);
  await answer(page, 2, false);
  const next = feedback(page).getByRole("button", { name: "Continue" });
  await expect(next).toBeFocused();
  await expect(next).toHaveAccessibleDescription(/^Not quite right .*come back shortly.*An API is an agreed contract/);
  // The bonus fact goes with right answers only
  await expect(feedback(page)).not.toContainText("Bonus Insight");
  await expect(next).not.toHaveAccessibleDescription(/Bonus Insight/);
});

test("a right answer shows its bonus fact", async ({ page }) => {
  await openLesson(page);
  await answer(page, 0);
  await answer(page, 1);
  await answer(page, 2);
  await expect(feedback(page)).toContainText("Bonus Insight: Because the contract stays the same");
});

test("each swipe card's verdict is read with the focused Next card button", async ({ page }) => {
  await openLesson(page);
  for (let i = 0; i < 5; i++) {
    await answer(page, i);
    if (i > 1) await feedback(page).getByRole("button", { name: "Continue" }).click();
  }
  await page.getByRole("button", { name: "True / Yes" }).click();
  const next = feedback(page).getByRole("button", { name: "Next card" });
  await expect(next).toBeFocused();
  await expect(next).toHaveAccessibleDescription(/^Spot on! Correct answer\. The API acts as a guard/);
});

test("a drawer keeps focus inside and returns it on close", async ({ page }) => {
  await openLesson(page);
  const opener = page.getByRole("button", { name: /^Open AI Tutor/ });
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button").first()).toBeFocused();
  const name = (await dialog.getAttribute("aria-labelledby")) ?? "";
  await expectTabStaysIn(page, (await page.locator(`#${name}`).innerText()).trim(), 6);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("the clear-data box keeps focus inside and returns it on close", async ({ page }) => {
  await page.goto("/");
  const opener = page.getByRole("button", { name: "Clear local data" });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  await expectTabStaysIn(page, "Clear Local Progress?", 5);
  await page.getByRole("button", { name: "Cancel" }).press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(opener).toBeFocused();
});

// P16-U05: the first Tab shows "Skip to content", and Enter moves focus to the page's main content
for (const url of ["/", "/courses/how-apis-work/01-what-is-an-api"]) {
  test(`skip link jumps to the main content on ${url}`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator("main")).toBeVisible();
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main-content")).toBeFocused();
  });
}
