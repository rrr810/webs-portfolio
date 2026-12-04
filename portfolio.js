document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hero = document.querySelector("#hero");
  const glow = hero.querySelector(".hero-glow");
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener(
      "pointermove",
      (event) => {
        if (reducedMotion.matches) return;
        const bounds = hero.getBoundingClientRect();
        glow.style.setProperty(
          "--pointer-x",
          `${event.clientX - bounds.left}px`,
        );
        glow.style.setProperty(
          "--pointer-y",
          `${event.clientY - bounds.top}px`,
        );
        glow.classList.add("visible");
      },
      { passive: true },
    );
    hero.addEventListener("pointerleave", () =>
      glow.classList.remove("visible"),
    );
  }
  const menu = document.getElementById("nav-menu");
  const toggle = document.getElementById("hamburger");
  const syncMenu = () =>
    toggle.setAttribute(
      "aria-expanded",
      String(menu.classList.contains("active")),
    );
  new MutationObserver(syncMenu).observe(menu, {
    attributes: true,
    attributeFilter: ["class"],
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("active")) {
      menu.classList.remove("active");
      toggle.classList.remove("active");
      toggle.focus();
    }
  });
  document.getElementById("year").textContent = new Date().getFullYear();

  // Independent from the existing booking and payment event handlers.
  const form = document.getElementById("contactForm");
  const status = document.getElementById("contact-status");
  const button = form.querySelector('button[type="submit"]');
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity() || button.disabled) return;
    button.disabled = true;
    status.dataset.state = "pending";
    status.textContent = "Sending your message…";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok || !data.success)
        throw new Error(
          data.message ||
            "Your message could not be sent. Please email me instead.",
        );
      status.dataset.state = "success";
      status.textContent =
        "Message received. Thanks for reaching out—I’ll get back to you by email.";
      form.reset();
    } catch (error) {
      status.dataset.state = "error";
      status.textContent =
        error.name === "AbortError"
          ? "The connection timed out. Your message may have arrived; please email me if you’re unsure."
          : error instanceof TypeError
            ? "Couldn’t connect. Your message is still here—try again or email me directly."
            : error.message;
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
    }
  });
});
