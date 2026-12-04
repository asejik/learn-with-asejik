import { test, expect, type Page } from "@playwright/test";
import { TITLES, answer, continueFromFeedback, openLesson, passClosingCards } from "./lessonSteps";

// P16-U06 smoke tests: signup, clearing local data, and 404 pages.
// The signup test answers every signup request in the browser, so it never
// reaches the server or the real pilot roster (see also playwright.config.ts).

const COURSE_CARD = (page: Page) => page.locator("li", { hasText: "How APIs Work" });

async function finishLesson(page: Page) {
  await openLesson(page);
  for (let i = 0; i < TITLES.length; i++) {
    await answer(page, i);
    if (i > 1) await continueFromFeedback(page);
  }
  await passClosingCards(page);
  await expect(page.getByRole("heading", { name: /Join the pilot/ })).toBeVisible();
}

async function fillSignup(page: Page) {
  await page.getByLabel("Full Name").fill("Test Learner");
  await page.getByLabel("Email Address").fill("test.learner@example.com");
  await page.locator("#pilot-age-confirm").check();
  await page.locator("#pilot-ndpa-consent").check();
}

test("signup: a refusal keeps the details and asks again; a success shows once and survives a reload", async ({ page }) => {
  test.setTimeout(120_000); // two whole lesson walks
  // Every signup request is answered here in the browser and never reaches the
  // server, so this test cannot touch the real pilot roster
  const replies: Array<{ status: number; json: object }> = [
    { status: 503, json: { success: false, error: "Pilot signup isn't available right now. Please try again later." } },
    { status: 200, json: { success: true } },
  ];
  let requests = 0;
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/pilot-signup", async (route) => {
    const reply = replies[Math.min(requests, replies.length - 1)];
    requests += 1;
    if (reply.status === 200) await held; // keep the success pending to see the sending state
    await route.fulfill(reply);
  });

  await finishLesson(page);
  const submit = page.locator("form button[type=submit]");

  // 1. Refused: clear error, fields kept, both boxes to tick again
  await fillSignup(page);
  await submit.click();
  await expect(page.locator("form").getByRole("alert")).toContainText("Pilot signup isn't available right now");
  await expect(page.getByLabel("Full Name")).toHaveValue("Test Learner");
  await expect(page.getByLabel("Email Address")).toHaveValue("test.learner@example.com");
  await expect(page.locator("#pilot-age-confirm")).not.toBeChecked();
  await expect(page.locator("#pilot-ndpa-consent")).not.toBeChecked();
  await expect(submit).toHaveText("Try Again");
  await expect(submit).toBeDisabled();

  // 2. Accepted: sent once, button disabled while sending, then the joined message
  await page.locator("#pilot-age-confirm").check();
  await page.locator("#pilot-ndpa-consent").check();
  await submit.click();
  await expect(submit).toHaveText("Joining...");
  await expect(submit).toBeDisabled();
  await submit.click({ force: true }); // a second tap while sending does nothing
  release();
  await expect(page.getByText("You have joined the pilot.")).toBeVisible();
  expect(requests).toBe(2); // one refused, one accepted

  // 3. Saved on the phone: a finished lesson starts again for review, and at its
  //    end the learner is still shown as joined, without being asked again
  await finishLesson(page);
  await expect(page.getByText("You have joined the pilot.")).toBeVisible();
  await expect(page.locator("form")).toHaveCount(0);
  expect(requests).toBe(2);
});

test("Clear local data resets progress and the lesson starts again", async ({ page }) => {
  await openLesson(page);
  await answer(page, 0);
  await answer(page, 1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLES[2]);

  await page.goto("/");
  await expect(COURSE_CARD(page)).toContainText("In progress");
  await page.getByRole("button", { name: "Clear local data" }).click();
  await page.getByRole("button", { name: "Clear All Data" }).click();
  await expect(COURSE_CARD(page)).toContainText("Not started");
  await expect(COURSE_CARD(page)).toContainText("0%");

  await page.reload();
  await expect(COURSE_CARD(page)).toContainText("Not started");
  await page.goto("/courses/how-apis-work/01-what-is-an-api");
  await page.getByRole("button", { name: "Start lesson" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLES[0]);
});

for (const url of ["/courses/no-such-course", "/courses/how-apis-work/no-such-lesson", "/no-such-page"]) {
  test(`unknown address ${url} shows a 404 with a way home`, async ({ page }) => {
    const response = await page.goto(url);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lost in the Architecture?");
    await page.getByRole("link", { name: "Return to Course Catalog" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
}
