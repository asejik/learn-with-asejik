import { test, expect } from "@playwright/test";

// P16-S05: the security policy is served and stops the page talking to other sites
test("the page cannot send requests to another site", async ({ page }) => {
  const response = await page.goto("/");
  const csp = response?.headers()["content-security-policy"] ?? "";
  expect(csp).toContain("connect-src 'self'");
  expect(csp).not.toContain("unsafe-eval");

  // Blocked by the browser before any network request is made
  const outcome = await page.evaluate(() =>
    fetch("https://example.com/").then(() => "sent", () => "blocked")
  );
  expect(outcome).toBe("blocked");
});
