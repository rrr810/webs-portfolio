const { test, expect } = require("@playwright/test");
test.beforeEach(async ({ page }) => {
  // No third-party SDK requests or live charges are made during tests.
  await page.route(/^https:\/\//, (route) => route.abort());
});
test("layout, navigation, content, and contact success", async ({
  page,
}, info) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Real-world impact.",
  );
  await expect(page.locator(".work-card")).toHaveCount(3);
  await expect(page.locator(".toolkit-card")).toHaveCount(4);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Toggle navigation" }).click();
    await expect(page.locator("#hamburger")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await page.locator('#nav-menu a[href="#skills"]').click();
    await expect(page.locator("#hamburger")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  }
  await page.route("**/api/contact", (route) =>
    route.fulfill({
      status: 201,
      contentType: "application/json",
      body: '{"success":true}',
    }),
  );
  await page.locator("#contact-name").fill("Test Visitor");
  await page.locator("#contact-email").fill("test@example.com");
  await page
    .locator("#contact-message")
    .fill("I would like a website for my business.");
  await page.locator("#contactForm button").click();
  await expect(page.locator("#contact-status")).toContainText(
    "Message received",
  );
  expect(errors).toEqual([]);
});
test("failed message stays in the form; payment redirect contract is preserved", async ({
  page,
}) => {
  await page.goto("/");
  await page.route("**/api/contact", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: '{"success":false,"message":"Please email me directly."}',
    }),
  );
  await page.locator("#contact-name").fill("Test Visitor");
  await page.locator("#contact-email").fill("test@example.com");
  await page
    .locator("#contact-message")
    .fill("Please keep this message after failure.");
  await page.locator("#contactForm button").click();
  await expect(page.locator("#contact-status")).toContainText(
    "Please email me directly.",
  );
  await expect(page.locator("#contact-message")).toHaveValue(
    "Please keep this message after failure.",
  );
  await page.route("**/api/webhook/booking", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"success":true}',
    }),
  );
  await page.locator("#name").fill("Test Visitor");
  await page.locator("#email").fill("test@example.com");
  await page.locator("#phone").fill("+254740000000");
  await page.locator("#service").selectOption("web-development");
  await page.locator("#date").fill("2027-01-15");
  await page.locator("#time").fill("10:00");
  await page.locator("#bookingForm button").click();
  await expect(page).toHaveURL(/payment.html\?.*amount=100/);
  await expect(page.locator("#payment-info")).toContainText("KES 1");
});
test("reduced motion removes decorative glow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-glow")).toBeHidden();
});
test("case studies expose evidence and clearly labelled external demos", async ({
  page,
}) => {
  for (const slug of ["tea-farm-ledger", "virrtech-pos", "sokoshamba"]) {
    await page.goto(`/work/${slug}.html`);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".decision")).toHaveCount(3);
    await expect(page.locator(".source-links a")).toHaveCount(3);
    await expect(page.locator(".case-notice")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(
      await page
        .locator(".case-figure img")
        .evaluate((img) => img.complete && img.naturalWidth > 0),
    ).toBe(true);
  }
});
test("résumé is readable on screen and the downloadable PDF is available", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('.hero-buttons a[href="resume.html"]').click();
  await expect(page).toHaveURL(/resume.html$/);
  await expect(
    page.getByRole("heading", { name: "Ryan Kibichiy Lagat" }),
  ).toBeVisible();
  await expect(page.locator(".project")).toHaveCount(3);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const pdf = await page.request.get("/resume.pdf");
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
});
test("live integration stays opt-in and payment controls are still available", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#payButton")).toBeHidden();
  await page.locator(".live-integration > summary").click();
  await expect(page.locator("#payButton")).toBeVisible();
  // Never click a payment control or invoke a provider SDK in tests.
});
