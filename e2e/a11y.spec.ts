import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import { TITLES, answer, answerMultiSelectPartly, continueFromFeedback, openLesson, playLastLesson } from "./lessonSteps";

// Serious and critical WCAG A/AA problems fail the test
async function scan(page: Page, label: string) {
  // Judge the settled colours: axe can otherwise sample a colour mid-transition
  await page.addStyleTag({ content: "*{transition:none!important;animation:none!important}" });
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(
    bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(" ")}`),
    label
  ).toEqual([]);
}

test("a wrong multi-select answer with its marked picks", async ({ page }) => {
  await answerMultiSelectPartly(page);
  await scan(page, "multi-select marks");
});

test("catalog, privacy and course pages", async ({ page }) => {
  for (const url of ["/", "/privacy", "/courses/how-apis-work"]) {
    await page.goto(url);
    await scan(page, url);
  }
});

test("every lesson screen and its feedback panel", async ({ page }) => {
  test.setTimeout(120_000); // about 13 axe scans in one test
  await page.goto("/courses/how-apis-work/01-what-is-an-api");
  await scan(page, "opening card");
  await page.getByRole("button", { name: "Start lesson" }).click();
  for (let i = 0; i < TITLES.length; i++) {
    await scan(page, `screen ${i + 1} before answering`);
    await answer(page, i);
    if (i > 1) await scan(page, `screen ${i + 1} feedback`);
    if (i > 1) await continueFromFeedback(page);
  }
  await expect(page.getByRole("heading", { name: "What you learned" })).toBeVisible();
  await scan(page, "lesson recap card");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: /Join the pilot/ })).toBeVisible();
  await scan(page, "completion screen");
});

test("the course's last lesson, its finish card and completion screen", async ({ page }) => {
  test.setTimeout(120_000);
  await playLastLesson(page, (title) => scan(page, title));
  await scan(page, "last lesson recap card");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("The big picture")).toBeVisible();
  await scan(page, "course finish card");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: /Join the pilot/ })).toBeVisible();
  await scan(page, "course completion screen");
});

test("the wrong-answer (amber) feedback panel", async ({ page }) => {
  await openLesson(page);
  await answer(page, 0);
  await answer(page, 1);
  await answer(page, 2, false);
  await scan(page, "amber feedback");
});

test("a reading screen with a prompt card, before and after copying", async ({ page }) => {
  await page.goto("/courses/use-ai-well/07-everyday-jobs");
  await page.getByRole("button", { name: "Start lesson" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Learn, Then Get Quizzed" })).toBeVisible();
  await scan(page, "prompt card");
  await page.getByRole("button", { name: "Copy prompt" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Copied|Copying is blocked/ })).toBeVisible();
  await scan(page, "prompt card after copying");
});
