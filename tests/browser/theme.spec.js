const { test, expect } = require("@playwright/test");
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\//, (route) => route.abort());
});

test("theme follows the device until the visitor makes an explicit choice", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(
    page.getByRole("switch", { name: "Light mode" }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("switch", { name: "Light mode" }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    "content",
    "#171817",
  );
});

test("keyboard switching persists across reloads and case studies without touching other preferences", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("bookingData", "test-booking-do-not-change");
    localStorage.setItem("virtech-visual-effects", "off");
  });
  const toggle = page.getByRole("switch", { name: "Light mode" });
  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.locator(".work-card a.case-link").first().click();
  await expect(page).toHaveURL(/work\/tea-farm-ledger.html$/);
  await expect(
    page.getByRole("switch", { name: "Light mode" }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("switch", { name: "Light mode" }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const saved = await page.evaluate(() => ({
    theme: localStorage.getItem("virtech-theme"),
    effects: localStorage.getItem("virtech-visual-effects"),
    booking: localStorage.getItem("bookingData"),
  }));
  expect(saved).toEqual({
    theme: "dark",
    effects: "off",
    booking: "test-booking-do-not-change",
  });
});

test("light mode has readable primary controls and does not affect the legacy checkout", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(245, 243, 235)",
  );
  await expect(page.locator(".hero h1")).toHaveCSS("color", "rgb(37, 43, 34)");
  await expect(page.locator(".hero-buttons .button-primary")).toHaveCSS(
    "color",
    "rgb(255, 250, 242)",
  );
  await expect(page.locator("#booking .submit-button")).toHaveCSS(
    "color",
    "rgb(255, 250, 242)",
  );
  await page.locator(".live-integration>summary").click();
  await expect(
    page.locator(".payment-showcase-grid .project-content h3"),
  ).toHaveCSS("color", "rgb(240, 238, 231)");
  await page.goto("/payment.html");
  await expect(page.locator("[data-theme-switch]")).toHaveCount(0);
  await expect(
    page.locator('script[src="theme.js"],link[href="theme.css"]'),
  ).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(30, 30, 47)",
  );
});

test("switch is usable without storage and hides gracefully if theme JS fails", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw Error("Storage disabled");
    };
    Storage.prototype.setItem = () => {
      throw Error("Storage disabled");
    };
  });
  await page.goto("/");
  await page.getByRole("switch", { name: "Light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".switch-rocker")).toHaveCSS(
    "transition-duration",
    "0s",
  );
  await page.route("**/theme.js", (route) => route.abort());
  await page.reload();
  await expect(page.locator("[data-theme-switch]")).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("both themes fit narrow phones and preserve the mobile menu", async ({
  page,
}, info) => {
  await page.goto("/");
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Toggle navigation" }).click();
    await expect(page.locator("#nav-menu")).toBeVisible();
    await page.getByRole("switch", { name: "Light mode" }).click();
    await expect(page.locator("#nav-menu")).toBeVisible();
    await page.locator('#nav-menu a[href="#skills"]').click();
    await expect(page.locator("#hamburger")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  }
  await page.setViewportSize({ width: 320, height: 844 });
  for (const theme of ["light", "dark"]) {
    if ((await page.locator("html").getAttribute("data-theme")) !== theme)
      await page.getByRole("switch", { name: "Light mode" }).click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const box = await page
      .getByRole("switch", { name: "Light mode" })
      .boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});
test("theme choices synchronize between open portfolio tabs", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const other = await context.newPage();
  await other.emulateMedia({ colorScheme: "dark" });
  await other.route(/^https:\/\//, (route) => route.abort());
  await other.goto("/work/virrtech-pos.html");
  await other.getByRole("switch", { name: "Light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(other.locator("html")).toHaveAttribute("data-theme", "light");
  await other.close();
});
