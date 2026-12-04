/* Decorative, progressive enhancement. Never attaches to checkout or forms. */
document.addEventListener("DOMContentLoaded", () => {
  const hero = document.getElementById("hero");
  const control = document.getElementById("effects-toggle");
  if (!hero || !control) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const key = "virtech-visual-effects";
  const body = document.body;
  const label = control.querySelector(".effects-label");
  const glow = hero.querySelector(".hero-glow");
  const rings = document.getElementById("pond-ripples");
  const atmosphere = document.getElementById("sunset-atmosphere");
  const nav = document.querySelector(".navbar");
  const pad = document.querySelector(".photo-trail-pad");
  const trail = pad?.querySelector(".project-photo-trail");
  const sources = pad
    ? [...pad.querySelectorAll("img")].map((img) => img.getAttribute("src"))
    : [];
  const skills = document.getElementById("skills");
  const protectedSections = [
    ...document.querySelectorAll("#payment-showcase, #booking, #contact"),
  ];
  let preference = true;
  try {
    preference = localStorage.getItem(key) !== "off";
  } catch {
    /* Storage may be unavailable in private browsing. */
  }
  let active = false;
  let frame = 0;
  let heroPoint = null;
  let navPoint = null;
  let trailPoint = null;
  let scrollDirty = true;
  let lastTrail = null;
  let sourceIndex = 0;
  let lastRipple = -Infinity;

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  function clearTransient() {
    glow.classList.remove("visible");
    nav.classList.remove("glass-lit");
    rings.replaceChildren();
    trail?.replaceChildren();
    heroPoint = navPoint = trailPoint = lastTrail = null;
    atmosphere.style.setProperty("--sunset-strength", "0");
  }

  // Single, demand-driven frame; no perpetual animation or scroll interception.
  function schedule() {
    if (active && !document.hidden && !frame)
      frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    if (!active || document.hidden) return;
    if (scrollDirty) {
      scrollDirty = false;
      const start = hero.getBoundingClientRect();
      const end = skills.getBoundingClientRect();
      const center = innerHeight * 0.5;
      const progress = clamp(
        (center - start.top) / Math.max(1, end.bottom - start.top),
        0,
        1,
      );
      // Atmosphere disappears before a form or live payment area enters view.
      const protectedVisible = protectedSections.some((section) => {
        const r = section.getBoundingClientRect();
        return r.top < innerHeight && r.bottom > 0;
      });
      atmosphere.style.setProperty(
        "--sunset-strength",
        protectedVisible ? "0" : "1",
      );
      atmosphere.style.setProperty(
        "--sunset-hue",
        `${Math.round(23 - progress * 34)}deg`,
      );
      atmosphere.style.setProperty(
        "--sunset-warm",
        (0.035 + progress * 0.11).toFixed(3),
      );
      atmosphere.style.setProperty(
        "--sunset-y",
        `${Math.round(22 + progress * 58)}%`,
      );
    }
    if (heroPoint) {
      hero.style.setProperty("--light-x", `${heroPoint.x}px`);
      hero.style.setProperty("--light-y", `${heroPoint.y}px`);
      glow.classList.add("visible");
      heroPoint = null;
    }
    if (navPoint) {
      nav.style.setProperty("--glass-x", `${navPoint.x}px`);
      nav.style.setProperty("--glass-y", `${navPoint.y}px`);
      nav.classList.add("glass-lit");
      navPoint = null;
    }
    if (trailPoint) {
      const point = trailPoint;
      trailPoint = null;
      const moved =
        !lastTrail ||
        Math.hypot(point.x - lastTrail.x, point.y - lastTrail.y) >= 30;
      if (moved && (!lastTrail || now - lastTrail.time >= 90)) {
        const img = document.createElement("img");
        img.className = "trail-snapshot";
        img.alt = "";
        img.src = sources[sourceIndex++ % sources.length];
        img.width = 1280;
        img.height = 840;
        img.style.setProperty("--trail-x", `${point.x}px`);
        img.style.setProperty("--trail-y", `${point.y}px`);
        img.style.setProperty(
          "--trail-angle",
          `${sourceIndex % 2 ? -9 : 8}deg`,
        );
        while (trail.children.length >= 5) trail.firstElementChild.remove();
        trail.append(img);
        img.addEventListener("animationend", () => img.remove(), {
          once: true,
        });
        lastTrail = { ...point, time: now };
      }
    }
  }
  function applyPreference() {
    active = preference && !reduced.matches;
    body.classList.toggle("effects-active", active);
    control.hidden = false;
    control.disabled = reduced.matches;
    control.setAttribute("aria-pressed", String(active));
    label.textContent = reduced.matches
      ? "Effects paused · reduced motion"
      : active
        ? "Visual effects on"
        : "Visual effects off";
    control.title = reduced.matches
      ? "Your device’s reduced-motion preference is respected."
      : "Toggle decorative effects. Your choice is saved on this device.";
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    clearTransient();
    scrollDirty = true;
    schedule();
  }
  control.addEventListener("click", () => {
    preference = !preference;
    try {
      localStorage.setItem(key, preference ? "on" : "off");
    } catch {
      /* Keep the in-memory choice. */
    }
    applyPreference();
  });
  reduced.addEventListener("change", applyPreference);
  fine.addEventListener("change", () => {
    clearTransient();
    scrollDirty = true;
    schedule();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      clearTransient();
    } else {
      scrollDirty = true;
      schedule();
    }
  });
  window.addEventListener(
    "scroll",
    () => {
      scrollDirty = true;
      schedule();
    },
    { passive: true },
  );
  window.addEventListener(
    "resize",
    () => {
      scrollDirty = true;
      schedule();
    },
    { passive: true },
  );

  hero.addEventListener(
    "pointermove",
    (event) => {
      if (!active || !fine.matches || event.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      heroPoint = { x: event.clientX - r.left, y: event.clientY - r.top };
      schedule();
    },
    { passive: true },
  );
  hero.addEventListener("pointerleave", () => {
    heroPoint = null;
    glow.classList.remove("visible");
  });
  nav.addEventListener(
    "pointermove",
    (event) => {
      if (!active || !fine.matches || event.pointerType === "touch") return;
      const r = nav.getBoundingClientRect();
      navPoint = { x: event.clientX - r.left, y: event.clientY - r.top };
      schedule();
    },
    { passive: true },
  );
  nav.addEventListener("pointerleave", () => {
    navPoint = null;
    nav.classList.remove("glass-lit");
  });

  // Ripples only respond to empty/decorative hero surfaces; never links or controls.
  hero.addEventListener(
    "pointerdown",
    (event) => {
      if (
        !active ||
        event.button !== 0 ||
        event.isPrimary === false ||
        event.target.closest(
          "a, button, input, textarea, select, summary, label",
        ) ||
        performance.now() - lastRipple < 240
      )
        return;
      lastRipple = performance.now();
      const r = hero.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "pond-ripple";
      ripple.style.left = `${event.clientX - r.left}px`;
      ripple.style.top = `${event.clientY - r.top}px`;
      while (rings.children.length >= 3) rings.firstElementChild.remove();
      rings.append(ripple);
      ripple.addEventListener("animationend", (event) => {
        if (event.target === ripple) ripple.remove();
      });
    },
    { passive: true },
  );

  pad?.addEventListener(
    "pointermove",
    (event) => {
      if (
        !active ||
        !fine.matches ||
        event.pointerType === "touch" ||
        !sources.length
      )
        return;
      const r = pad.getBoundingClientRect();
      trailPoint = {
        x: clamp(event.clientX - r.left, 48, r.width - 48),
        y: clamp(event.clientY - r.top, 32, r.height - 32),
      };
      schedule();
    },
    { passive: true },
  );
  pad?.addEventListener("pointerleave", () => {
    trailPoint = lastTrail = null;
  });
  applyPreference();
});
