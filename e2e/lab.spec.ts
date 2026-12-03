import { test, expect } from "@playwright/test";

// Trial page comparing a Lottie animation with the scene player (remove with the trial)
test("lab: the Lottie animation downloads nothing until tapped, then plays with captions", async ({ page }) => {
  const lottieRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/lab/card-swap.json")) lottieRequests.push(request.url());
  });
  await page.goto("/lab/card-swap");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  const lottie = page.getByRole("region", { name: /Lottie animation/ });
  const play = lottie.getByRole("button", { name: /^Play animation \(about \d+ KB\)$/ });
  await expect(play).toBeVisible();
  expect((await play.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  expect(lottieRequests).toHaveLength(0);

  await play.click();
  const caption = lottie.locator("[aria-live=polite]");
  await expect(caption).toContainText("1 of 5.");
  expect(lottieRequests).toHaveLength(1);
  await expect(caption).toContainText("2 of 5.", { timeout: 6_000 });
  await expect(page.getByText(/Downloaded for this animation: \d+ KB/)).toBeVisible();

  await lottie.getByRole("button", { name: "Pause" }).click();
  await expect(lottie.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(sideways).toBe(false);
});
