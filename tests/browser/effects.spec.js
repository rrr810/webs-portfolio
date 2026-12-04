const { test, expect } = require("@playwright/test");
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.abort());
});

test("effects can be disabled, persist across reloads, and do not affect the checkout page", async ({
  page,
}) => {
  await page.goto("/");
  const toggle = page.locator("#effects-toggle");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("body")).not.toHaveClass(/effects-active/);
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(
    await page.evaluate(() => localStorage.getItem("virtech-visual-effects")),
  ).toBe("off");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.goto("/payment.html");
  await expect(
    page.locator("#sunset-atmosphere, #effects-toggle, .pond-ripples"),
  ).toHaveCount(0);
  expect(
    await page
      .locator('script[src="effects.js"], link[href="effects.css"]')
      .count(),
  ).toBe(0);
});

test("reduced motion disables decoration and responds to a live preference change", async ({
  page,
}) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#effects-toggle")).toBeDisabled();
  await expect(page.locator("#effects-toggle")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(page.locator(".pond-ripples")).toBeHidden();
  await expect(page.locator("body")).not.toHaveClass(/effects-active/);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("#effects-toggle")).toBeEnabled();
  await expect(page.locator("body")).toHaveClass(/effects-active/);
});

test("sunset follows native scrolling and disappears near form/payment areas", async ({
  page,
}) => {
  await page.goto("/");
  await expect
    .poll(() =>
      page
        .locator("#sunset-atmosphere")
        .evaluate((el) => el.style.getPropertyValue("--sunset-warm")),
    )
    .not.toBe("");
  const initial = await page
    .locator("#sunset-atmosphere")
    .evaluate((el) => el.style.getPropertyValue("--sunset-warm"));
  await page.locator("#projects").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator("#sunset-atmosphere")
        .evaluate((el) => el.style.getPropertyValue("--sunset-warm")),
    )
    .not.toBe(initial);
  await page.locator("#booking").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator("#sunset-atmosphere")
        .evaluate((el) => el.style.getPropertyValue("--sunset-strength")),
    )
    .toBe("0");
  await page.locator("#name").click();
  await expect(page.locator(".pond-ripple")).toHaveCount(0);
});

test("missing JS/storage access degrades to a usable static portfolio", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = function () {
      throw new Error("Storage unavailable");
    };
    Storage.prototype.setItem = function () {
      throw new Error("Storage unavailable");
    };
  });
  await page.goto("/");
  await expect(page.locator("#effects-toggle")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator("#effects-toggle").click();
  await expect(page.locator("#effects-toggle")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.route("**/effects.js", (route) => route.abort());
  await page.reload();
  await expect(page.locator("#effects-toggle")).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".work-card")).toHaveCount(3);
});

test("pointer effects are scoped, bounded, and cleaned up", async ({
  page,
}, info) => {
  await page.goto("/");
  if (info.project.name === "desktop") {
    await page.mouse.move(650, 300);
    await expect(page.locator(".hero-glow")).toHaveClass(/visible/);
    await page.mouse.move(350, 50);
    await expect(page.locator(".navbar")).toHaveClass(/glass-lit/);
    await page.locator(".photo-trail-pad").scrollIntoViewIfNeeded();
    const box = await page.locator(".photo-trail-pad").boundingBox();
    await page.mouse.move(box.x + 55, box.y + 55);
    await expect
      .poll(() => page.locator(".trail-snapshot").count())
      .toBeGreaterThan(0);
    await page.mouse.move(box.x + 145, box.y + 70, { steps: 10 });
    expect(await page.locator(".trail-snapshot").count()).toBeLessThanOrEqual(
      5,
    );
    await expect(page.locator(".trail-snapshot")).toHaveCount(0, {
      timeout: 3000,
    });
  } else {
    await expect(page.locator(".photo-trail-pad")).toBeHidden();
    await expect(page.locator(".hero-glow")).toBeHidden();
  }
  // Exercise an empty hero surface, without touching links or buttons.
  await page.locator("#hero").scrollIntoViewIfNeeded();
  await page
    .locator("#hero")
    .dispatchEvent("pointerdown", {
      pointerType: info.project.name === "desktop" ? "mouse" : "touch",
      button: 0,
      isPrimary: true,
      clientX: 20,
      clientY: 200,
    });
  await expect(page.locator(".pond-ripple")).toHaveCount(1);
  await expect(page.locator(".pond-ripple")).toHaveCount(0, { timeout: 3000 });
  // Interactive elements must not create ripples.
  await page
    .locator("#effects-toggle")
    .dispatchEvent("pointerdown", { button: 0, isPrimary: true });
  await expect(page.locator(".pond-ripple")).toHaveCount(0);
});
