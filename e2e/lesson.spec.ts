import { test, expect, type Page } from "@playwright/test";
import { LAST_LESSON_URL, TITLES, answer, answerMultiSelectPartly, continueFromFeedback, feedback, openLesson, passClosingCards, playLastLesson, seedFinishedLessons, waitUntilPlaceSaved, waitUntilSavedForOffline } from "./lessonSteps";

const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const TITLES_LESSON_2 = "APIs Hiding in Your Day";

test("catalog: buttons and links are at least 44px", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll("main button:not([disabled]), main a, nav a, nav button"))
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30), h: r.height, w: r.width };
      })
      // Links hidden at this width (display: none) are not tap targets
      .filter((b) => (b.h > 0 || b.w > 0) && (b.h < 44 || b.w < 44))
  );
  expect(small).toEqual([]);
});

test("the logo shows in the header on one line", async ({ page }) => {
  await page.goto("/");
  const logo = page.getByRole("link", { name: "Learn with Asejik, home" });
  await expect(logo).toBeVisible();
  const lineHeight = await logo.locator(".logo-wordmark").evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.height / parseFloat(getComputedStyle(el).fontSize);
  });
  // One line of text is about 1.2 times the font size tall; two lines would be 2.4
  expect(lineHeight).toBeLessThan(1.6);
  await expect(logo.locator(".logo-dot")).toHaveCount(2);
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(sideways).toBe(false);
});

test.describe("lesson player", () => {
  test("completes the lesson and shows the sign-up form", async ({ page }) => {
    test.setTimeout(60_000); // a whole lesson walk, slower on a busy machine
    await openLesson(page);
    for (let i = 0; i < TITLES.length; i++) {
      await expect(heading(page)).toHaveText(TITLES[i]);
      await answer(page, i);
      if (i > 1) await continueFromFeedback(page);
    }
    await passClosingCards(page);
    await expect(page.getByRole("heading", { name: /Join the pilot/ })).toBeVisible();
    // Feedback goes to the pilot form, in this tab (no rating buttons, no new tab)
    const form = page.getByRole("link", { name: "Give feedback (Google form)" });
    await expect(form).toHaveAttribute("href", "https://forms.gle/LDiWLmzEBmnkKSSS9");
    await expect(form).not.toHaveAttribute("target", /.+/);
    expect((await form.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await expect(page.getByRole("button", { name: /Great lesson|Needs work/ })).toHaveCount(0);
    // Lesson 1 of 6: the next lesson follows, and the catalog shows one sixth done
    await expect(page.getByText("Lesson Completed")).toBeVisible();
    const next = page.getByRole("link", { name: "Next lesson: APIs Hiding in Your Day" });
    await expect(next).toHaveAttribute("href", "/courses/how-apis-work/02-apis-in-your-day");
    // The next step comes before the feedback and signup cards, so it shows without scrolling
    await page.evaluate(() => window.scrollTo(0, 0));
    const nextBox = await next.boundingBox();
    expect(nextBox!.y + nextBox!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    expect(nextBox!.y).toBeLessThan((await form.boundingBox())!.y);
    // Storage works here, so no warning
    await expect(page.getByText(/could not be saved on this device/)).toHaveCount(0);
    await page.goto("/");
    await expect(page.locator("li", { hasText: "How APIs Work" })).toContainText("17%");
  });

  test("the course's last lesson ends with the course finish card, then the completion screen", async ({ page }) => {
    test.setTimeout(60_000);
    await playLastLesson(page);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("The big picture")).toBeVisible();
    // Only the last lesson is done, so the course is not finished
    await expect(page.getByText("You reached the end of the course")).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: /Join the pilot/ })).toBeVisible();
    await expect(page.getByText("Lesson Completed • 17% of course done")).toBeVisible();
    await expect(page.getByText(/Course Completed|100% Progress/)).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Next lesson/ })).toHaveCount(0);
  });

  test("with every earlier lesson done, the last lesson finishes the course at 100%", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/");
    await expect(page.locator("li", { hasText: "How APIs Work" })).toBeVisible(); // the app has opened its storage
    await seedFinishedLessons(page, "how-apis-work", [
      "01-what-is-an-api",
      "02-apis-in-your-day",
      "03-reading-a-request",
      "04-reading-a-reply",
      "05-keys-and-permissions",
    ]);
    await playLastLesson(page);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("You finished the course")).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Course Completed • 100% Progress")).toBeVisible();
    await page.goto("/");
    await expect(page.locator("li", { hasText: "How APIs Work" })).toContainText("100%");
  });

  test("a picked diagram box fades the other shapes but not their words; phones show one progress bar", async ({ page }) => {
    await openLesson(page);
    for (let i = 0; i < 4; i++) {
      await answer(page, i);
      if (i > 1) await continueFromFeedback(page);
    }
    await expect(heading(page)).toHaveText(TITLES[4]);
    await page.getByRole("button", { name: "1. Request" }).click();
    const other = page.locator(".diagram-canvas [data-node='node-server']");
    await expect(other.locator("circle")).toHaveCSS("opacity", "0.55");
    await expect(other.locator("text").first()).toHaveCSS("opacity", "1");
    // Part names wrap instead of being cut off with "...", and learners can pinch-zoom into the drawing
    for (const label of await page.locator("button span.break-words").all()) {
      expect(await label.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await expect(page.locator("meta[name=viewport]")).not.toHaveAttribute("content", /user-scalable=no|maximum-scale/);
    // Steps 1-4 done, step 5 of 7 showing: the phone bar is 5/7 full, the steps show on wider screens
    const rail = page.getByRole("progressbar", { name: "Lesson progress" });
    const phone = (page.viewportSize()?.width ?? 0) < 640;
    const bar = rail.locator("> div").first();
    await expect(bar).toBeVisible({ visible: phone });
    await expect(rail.locator("> div:visible")).toHaveCount(phone ? 1 : 7);
    // The screen count shows at both sizes (from 360px), so phones see how many screens remain
    await expect(page.getByRole("navigation", { name: "Lesson Progress and Tools" }).getByText("5/7", { exact: true })).toBeVisible();
    if (phone) {
      const [track, fill] = await Promise.all([bar.boundingBox(), bar.locator("div").boundingBox()]);
      expect(fill!.width / track!.width).toBeCloseTo(5 / 7, 1);
    }
  });

  test("Continue is hidden until the learner answers, and a wrong answer shows amber feedback", async ({ page }) => {
    await openLesson(page);
    await answer(page, 0);
    await answer(page, 1);
    await expect(heading(page)).toHaveText(TITLES[2]);
    await expect(page.getByRole("button", { name: /^Continue/ })).toHaveCount(0);
    await answer(page, 2, false);
    await expect(feedback(page).getByRole("heading", { name: "Not quite right" })).toBeVisible();
    await expect(feedback(page)).not.toContainText("Correct");
    await expect(feedback(page)).toContainText("This question will come back shortly");
    await expect(page.getByText("Practice", { exact: true })).toBeVisible();
  });

  test("a wrong answer comes back until right, shows the answer from the second miss, and the lesson finishes", async ({ page }) => {
    test.setTimeout(90_000); // a whole lesson walk with two retries, slower on a busy machine
    const progress = page.getByRole("progressbar", { name: "Lesson progress" });
    await openLesson(page);
    for (let i = 0; i <= 2; i++) {
      await answer(page, i);
      if (i === 2) await continueFromFeedback(page);
    }
    // First miss: the pick is marked, the right answer is not shown yet
    await expect(heading(page)).toHaveText(TITLES[3]);
    await answer(page, 3, false);
    await expect(feedback(page)).toContainText("This question will come back shortly");
    await expect(feedback(page)).not.toContainText("The screen now shows what was right.");
    await expect(page.getByText("The right answer", { exact: true })).toHaveCount(0);
    await continueFromFeedback(page);
    for (let i = 4; i <= 6; i++) {
      await expect(heading(page)).toHaveText(TITLES[i]);
      await answer(page, i);
      await continueFromFeedback(page);
    }
    // Second miss on the retry: the right answer is shown and the question comes back next
    await expect(heading(page)).toHaveText(TITLES[3]);
    await expect(page.getByText("Try again: you missed this earlier")).toBeVisible();
    await answer(page, 3, false);
    await expect(feedback(page)).toContainText("The screen now shows what was right.");
    await expect(feedback(page)).toContainText("Comes back next");
    await expect(page.getByRole("button", { name: /^The app sends/ })).toContainText("The right answer");
    // Retries never move the progress bar back or add steps to it
    await expect(progress).toHaveAttribute("aria-valuemax", String(TITLES.length));
    await continueFromFeedback(page);
    // Third try, answered right: the lesson finishes
    await expect(heading(page)).toHaveText(TITLES[3]);
    await answer(page, 3);
    await expect(progress).toHaveAttribute("aria-valuenow", String(TITLES.length));
    await continueFromFeedback(page);
    await passClosingCards(page);
    await expect(page.getByRole("heading", { name: /Join the pilot/ })).toBeVisible();
  });

  test("the opening card shows the course overview and is skipped on a mid-lesson reload", async ({ page }) => {
    await page.goto("/courses/how-apis-work/01-what-is-an-api");
    await expect(heading(page)).toHaveText(/How APIs Work/);
    await expect(page.getByText("What you will learn")).toBeVisible();
    await expect(page.getByText(/You learn by doing here/)).toBeVisible();
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    expect(sideways).toBe(false);
    const start = page.getByRole("button", { name: "Start lesson" });
    expect((await start.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await start.click();
    await answer(page, 0);
    await expect(heading(page)).toHaveText(TITLES[1]);
    await waitUntilPlaceSaved(page, 1);
    await page.reload();
    await expect(heading(page)).toHaveText(TITLES[1]);
    await expect(page.getByRole("button", { name: "Start lesson" })).toHaveCount(0);
    // The overview can be reopened from the list without losing the place
    await page.getByRole("button", { name: "Open the list of lessons" }).click();
    const list = page.getByRole("dialog", { name: "Lessons" });
    await list.getByText("Course overview").click();
    await expect(list.getByText("What you will learn")).toBeVisible();
    await list.getByRole("button", { name: "Back to lesson" }).click();
    await expect(heading(page)).toHaveText(TITLES[1]);
  });

  test("before scripts run, the opening card shows with Start waiting", async ({ browser }) => {
    // What a slow phone shows first: the page's own HTML, before any script arrives
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/courses/how-apis-work/02-apis-in-your-day");
    await expect(heading(page)).toHaveText(TITLES_LESSON_2);
    await expect(page.getByRole("button", { name: "Checking your place…" })).toBeDisabled();
    await expect(page.getByText("Restoring your place")).toHaveCount(0);
    await context.close();
  });

  test("if the phone's storage never answers, Start unlocks and says progress will not be saved", async ({ page }) => {
    // Storage that stays locked: opening it never succeeds or fails
    await page.addInitScript(() => {
      IDBFactory.prototype.open = function () {
        return {} as IDBOpenDBRequest;
      };
    });
    await page.goto("/courses/how-apis-work/02-apis-in-your-day");
    const start = page.getByRole("button", { name: "Start lesson" });
    await expect(start).toBeEnabled({ timeout: 10_000 });
    await expect(page.getByRole("alert").filter({ hasText: /could not be saved on this device/ })).toBeVisible();
    await start.click();
    await expect(heading(page)).not.toHaveText(TITLES_LESSON_2);
  });

  test("the lessons list opens finished lessons and keeps later ones locked", async ({ page }) => {
    // Lesson 1 finished, so lessons 1 and 2 can be opened and the other seven stay locked
    await page.goto("/courses/spot-scams/02-fake-alerts-and-otps");
    await expect(page.getByRole("button", { name: "Start lesson" })).toBeVisible(); // the app has opened its storage
    await seedFinishedLessons(page, "spot-scams", ["01-the-scammers-playbook"]);
    await page.getByRole("button", { name: "Open the list of lessons" }).click();
    const list = page.getByRole("dialog", { name: "Lessons" });
    await expect(page.getByText("Lesson 2 of 9")).toBeVisible();
    await expect(list.getByText("You are here")).toBeVisible();
    await expect(list.getByRole("link", { name: /The Scammer's Playbook/ })).toBeVisible();
    // Later lessons are not reached yet: shown, but not links
    await expect(list.getByRole("link", { name: /Easy Money and Fake Investments/ })).toHaveCount(0);
    await expect(list.getByText(/Locked until you finish/)).toHaveCount(7);
    // Going back to lesson 1 opens it from its first card
    await list.getByRole("link", { name: /The Scammer's Playbook/ }).click();
    await expect(page).toHaveURL(/01-the-scammers-playbook/);
    await expect(heading(page)).toHaveText("Spot Scams Before They Spot You");
  });

  test("a reload resumes at the same screen", async ({ page }) => {
    await openLesson(page);
    await answer(page, 0);
    await answer(page, 1);
    await answer(page, 2);
    await continueFromFeedback(page);
    await expect(heading(page)).toHaveText(TITLES[3]);
    await waitUntilPlaceSaved(page, 3);
    await page.reload();
    await expect(heading(page)).toHaveText(TITLES[3]);
  });

  test("Back looks at an earlier screen without scoring it, and returns to the same place", async ({ page }) => {
    await openLesson(page);
    await answer(page, 0);
    await answer(page, 1);
    await answer(page, 2);
    await continueFromFeedback(page);
    await expect(heading(page)).toHaveText(TITLES[3]);
    await page.getByRole("button", { name: "Go back to the previous screen" }).click();
    await expect(heading(page)).toHaveText(TITLES[2]);
    await expect(page.getByText(/Looking back/)).toBeVisible();
    // A wrong answer while looking back is practice: nothing is queued for retry
    await answer(page, 2, false);
    await page.getByRole("button", { name: "Back to where you were" }).click();
    await expect(heading(page)).toHaveText(TITLES[3]);
    await expect(page.getByText(/Looking back/)).toHaveCount(0);
    // The first screen has no Back button
    await page.getByRole("button", { name: "Go back to the previous screen" }).click();
    await page.getByRole("button", { name: "Go back to the previous screen" }).click();
    await page.getByRole("button", { name: "Go back to the previous screen" }).click();
    await expect(heading(page)).toHaveText(TITLES[0]);
    await expect(page.getByRole("button", { name: "Go back to the previous screen" })).toHaveCount(0);
  });

  test("feedback panel: right-hand on desktop, bottom on phone", async ({ page, viewport }) => {
    await openLesson(page);
    await answer(page, 0);
    await answer(page, 1);
    await answer(page, 2);
    const box = (await feedback(page).boundingBox())!;
    if (viewport!.width >= 1024) {
      expect(box.x + box.width).toBeCloseTo(viewport!.width, 0);
      expect(box.height).toBeGreaterThanOrEqual(viewport!.height - 1);
    } else {
      expect(box.width).toBeCloseTo(viewport!.width, 0);
      expect(box.y + box.height).toBeGreaterThan(viewport!.height * 0.5);
    }
  });

  test("every screen: no sideways scroll, tap targets at least 44px, no console errors", async ({ page }) => {
    test.setTimeout(60_000); // a whole lesson walk, slower on a busy machine
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await openLesson(page);
    for (let i = 0; i < TITLES.length; i++) {
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      expect(sideways, `sideways scroll on screen ${i + 1}`).toBe(false);
      // Answer buttons and nav controls. Inline glossary words are checked
      // separately below: they stay inline, with an invisible 44px hit area.
      const small = await page.evaluate(() =>
        Array.from(document.querySelectorAll("main button:not([disabled]):not([title^='Define:']), nav a, nav button"))
          .map((el) => {
            const r = el.getBoundingClientRect();
            return { text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30), h: r.height, w: r.width };
          })
          .filter((b) => b.h < 44 || b.w < 44)
      );
      expect(small, `small tap targets on screen ${i + 1}`).toEqual([]);
      await answer(page, i);
      if (i > 1) await continueFromFeedback(page);
    }
    expect(errors).toEqual([]);
  });

  test("tells the learner when this phone cannot save progress", async ({ page }) => {
    test.setTimeout(60_000); // a whole lesson walk, slower on a busy machine
    // A phone whose storage is blocked or full has no usable IndexedDB
    await page.addInitScript(() => {
      delete (window as { indexedDB?: unknown }).indexedDB;
    });
    const warning = page.getByRole("alert").filter({ hasText: "could not be saved on this device" });
    await openLesson(page);
    await answer(page, 0);
    await expect(heading(page)).toHaveText(TITLES[1]);
    await expect(warning).toBeVisible(); // shown while learning, as soon as a save fails
    await answer(page, 1);
    for (let i = 2; i < TITLES.length; i++) {
      await answer(page, i);
      await continueFromFeedback(page);
    }
    await passClosingCards(page);
    await expect(page.getByRole("heading", { name: /Join the pilot/ })).toBeVisible();
    await expect(warning).toBeVisible(); // and again on the completion screen
  });

  test("glossary words have a hit area of at least 44 x 44px", async ({ page }) => {
    await openLesson(page);
    const words = page.locator("main button[title^='Define:']");
    expect(await words.count()).toBeGreaterThan(0);
    for (let n = 0; n < (await words.count()); n++) {
      const word = words.nth(n);
      await word.scrollIntoViewIfNeeded();
      const box = (await word.boundingBox())!;
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      // A tap anywhere in a 44px square around the word must land on the word
      for (const [dx, dy] of [[-21, 0], [21, 0], [0, -21], [0, 21]]) {
        const hit = await word.evaluate(
          (el, [x, y]) => el.contains(document.elementFromPoint(x, y)),
          [cx + dx, cy + dy]
        );
        expect(hit, `word ${n} at offset ${dx},${dy}`).toBe(true);
      }
    }
  });
});

test("after a wrong pair, the next pick starts a fresh pair instead of being cleared", async ({ page }) => {
  await page.goto(LAST_LESSON_URL);
  await page.getByRole("button", { name: "Start lesson" }).click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Match the When and the Do" })).toBeVisible();
  await page.getByRole("button", { name: "A customer pays", exact: true }).click();
  await page.getByRole("button", { name: "Email the order to Kemi", exact: true }).click();
  await expect(page.getByText("Not quite a match.")).toBeVisible();
  // Pick a new left item during the warning, then finish the pair after the warning has gone
  await page.getByRole("button", { name: "Someone fills in the order form", exact: true }).click();
  await expect(page.getByText("Not quite a match.")).toBeHidden();
  await page.getByRole("button", { name: "Email the order to Kemi", exact: true }).click();
  await expect(page.getByText("1 of 3 matched", { exact: true })).toBeVisible();
});

test("a conversation gives feedback on every reply, then a result", async ({ page }) => {
  await page.goto("/courses/spot-scams/02-fake-alerts-and-otps");
  await page.getByRole("button", { name: "Start lesson" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click(); // two reading screens
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  const panel = page.getByRole("region", { name: "Answer Feedback" });
  const first = page.getByRole("button", { name: "Yes, that's me. What should I do?" });
  expect((await first.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await first.click(); // a risky reply does not end the call
  await expect(panel).toContainText("You can still hang up now");
  await panel.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "No. I'm ending this call." }).click();
  await panel.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: /^Hang up and call the number/ }).click();
  await panel.getByRole("button", { name: "Finish" }).click();
  // One risky reply: the whole call is marked wrong and comes back later
  await expect(panel).toContainText("You got 2 of 3 right");
  await expect(panel).toContainText("It will come back shortly");
  await expect(panel).not.toContainText("Not quite right");
  // The result moves the learner to Continue, so on a phone it is on screen, not below it
  await expect(panel.getByRole("button", { name: "Continue", exact: true })).toBeInViewport();
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(sideways).toBe(false);
});

test("answers come in a new order each time the question is shown, and the right one stays right", async ({ page }) => {
  // Two fixed draws: the first load always draws high (the order stays as written),
  // the reload always draws low (every item moves), whatever else calls Math.random
  await page.addInitScript(() => {
    const loads = Number(sessionStorage.getItem("loads") ?? 0) + 1;
    sessionStorage.setItem("loads", String(loads));
    Math.random = () => (loads === 1 ? 0.999 : 0);
  });
  const words = () => page.getByRole("button").filter({ hasText: /^(contract|cable|database|firewall)$/ }).allTextContents();
  await openLesson(page);
  await answer(page, 0);
  await answer(page, 1); // now on the fill-in screen
  const first = await words();
  await waitUntilPlaceSaved(page, 2);
  await page.reload(); // resumes on the same question, drawn again
  await expect(page.getByRole("button", { name: "contract", exact: true })).toBeVisible();
  const second = await words();
  expect([...first].sort()).toEqual([...second].sort());
  expect(second).not.toEqual(first);
  await answer(page, 2);
  await expect(feedback(page)).toContainText("Spot on");
});

/** Opens Spot Scams lesson 5 and goes to The Card Swap (screen 7) */
async function openCardSwap(page: Page) {
  await page.goto("/courses/spot-scams/05-buying-selling-paying");
  await page.getByRole("button", { name: "Start lesson" }).click();
  const next = () => page.getByRole("button", { name: "Continue", exact: true }).click();
  await next(); // two reading screens
  await next();
  await page.getByRole("button", { name: "Check my own bank app first" }).click();
  await feedback(page).getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Check my account before sending anything" }).click();
  await feedback(page).getByRole("button", { name: "Finish" }).click();
  await continueFromFeedback(page);
  await next(); // reading
  await page.getByRole("button", { name: /^Keep the slip/ }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await continueFromFeedback(page);
  await next(); // reading
  await expect(heading(page)).toHaveText("The Card Swap");
}

const momentCaption = (page: Page) => page.locator("[aria-live=polite]", { hasText: "of 5." });

test("an animation shows its opening picture, downloads the player only on tap, and finishes at the end", async ({ page }) => {
  await openCardSwap(page);
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(request.url());
  });
  const play = page.getByRole("button", { name: /^Play animation \(\d+ KB\)$/ });
  await expect(play).toBeVisible();
  // On a laptop the drawing is capped, so Play shows without scrolling
  const view = page.viewportSize()!;
  if (view.width >= 1024) {
    const box = (await play.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(view.height);
  }
  await expect(momentCaption(page)).toContainText("1 of 5.");
  // Nothing to answer, but Continue waits until the end
  await expect(page.getByRole("button", { name: "Continue", exact: true })).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(scripts).toHaveLength(0);

  await play.click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  expect(scripts.length).toBeGreaterThan(0);
  await expect(momentCaption(page)).toContainText("2 of 5.", { timeout: 6_000 });
  await page.getByRole("button", { name: "Pause" }).click();

  // The arrows jump between moments
  await page.getByRole("button", { name: "Previous moment" }).click();
  await expect(momentCaption(page)).toContainText("1 of 5.");
  await expect(page.getByRole("button", { name: "Previous moment" })).toBeDisabled();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Next moment" }).click();
  await expect(momentCaption(page)).toContainText("5 of 5.");
  await expect(page.getByRole("button", { name: "Next moment" })).toBeDisabled();
  await expect(feedback(page)).toContainText("refusing help from strangers");
  await expect(page.getByRole("button", { name: "Watch again" })).toBeVisible();
  for (const button of await page.getByRole("button", { name: /moment|Watch again/ }).all()) {
    const box = await button.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.width).toBeGreaterThanOrEqual(44);
  }
});

test("an animation can be read to the end without downloading the player", async ({ page }) => {
  await openCardSwap(page);
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(request.url());
  });
  await expect(page.getByRole("button", { name: "Previous moment" })).toBeDisabled();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Next moment" }).click();
  await expect(momentCaption(page)).toContainText("5 of 5.");
  await expect(feedback(page)).toContainText("refusing help from strangers");
  await expect(feedback(page)).toContainText("All steps seen");
  // The download stays on offer, and nothing was downloaded
  await expect(page.getByRole("button", { name: /^Play animation \(\d+ KB\)$/ })).toBeVisible();
  expect(scripts).toHaveLength(0);
});

test("with reduced motion, an animation steps through still moments", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openCardSwap(page);
  await page.getByRole("button", { name: /^Play animation/ }).click();
  await expect(momentCaption(page)).toContainText("1 of 5.");
  // A moment stays up for its caption's reading time (lib/animation.ts readingSeconds)
  await expect(momentCaption(page)).toContainText("2 of 5.", { timeout: 8_000 });
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();
});

test("an animation plays offline after it has been played once", async ({ page, context }) => {
  await openCardSwap(page);
  await page.getByRole("button", { name: /^Play animation/ }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await waitUntilSavedForOffline(page);

  await context.setOffline(true);
  await page.reload();
  await expect(heading(page)).toHaveText("The Card Swap");
  await page.getByRole("button", { name: /^Play animation/ }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(momentCaption(page)).toContainText("2 of 5.", { timeout: 6_000 });
  await context.setOffline(false);
});

test("a wrong multi-select answer marks each pick and counts what was found", async ({ page }) => {
  await answerMultiSelectPartly(page);
  await expect(feedback(page)).toContainText("Not quite right");
  await expect(feedback(page)).toContainText("You found 1 of the 3 answers. 1 of your picks is not an answer.");
  // Each pick says what it was, in words; lines not picked stay unmarked
  await expect(page.getByRole("button", { name: /managed the administrative office/ })).toContainText("Right pick");
  await expect(page.getByRole("button", { name: /filed records/ })).toContainText("Not one of the answers");
  await expect(page.getByRole("button", { name: /built Excel reports/ })).not.toContainText(/Right pick|Not one of the answers/);
});

test.describe("prompt card", () => {
  const PROMPT_LESSON = "/courses/use-ai-well/07-everyday-jobs";
  const PROMPT =
    "Explain [topic] to me in simple words. Then ask me three questions about it, one at a time, and tell me if each answer is right.";

  async function openPromptScreen(page: Page) {
    await page.goto(PROMPT_LESSON);
    await page.getByRole("button", { name: "Start lesson" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(heading(page)).toHaveText("Learn, Then Get Quizzed");
  }

  test("Copy prompt puts the exact prompt on the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openPromptScreen(page);
    await expect(page.getByTestId("prompt-text")).toHaveText(PROMPT);
    const button = page.getByRole("button", { name: "Copy prompt" });
    expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await button.click();
    await expect(page.getByRole("status").filter({ hasText: "Copied. Paste it into your chatbot." })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(PROMPT);
  });

  test("when copying is blocked, the prompt is selected and the learner is told how to copy it", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }));
    await openPromptScreen(page);
    await page.getByRole("button", { name: "Copy prompt" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Copying is blocked on this browser" })).toBeVisible();
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(PROMPT);
  });
});
