/* Runs before CSS to restore theme without a flash. Not loaded by checkout. */
(() => {
  const key = "virtech-theme";
  const system = window.matchMedia("(prefers-color-scheme: light)");
  let preference = null;
  try {
    const saved = localStorage.getItem(key);
    if (saved === "light" || saved === "dark") preference = saved;
  } catch {
    /* Storage can be unavailable; the switch still works in memory. */
  }

  function apply() {
    const theme = preference || (system.matches ? "light" : "dark");
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "light" ? "#f5f3eb" : "#171817";
    document.querySelectorAll("[data-theme-switch]").forEach((button) => {
      button.hidden = false;
      button.setAttribute("aria-checked", String(theme === "light"));
      button.title =
        theme === "light"
          ? "Flip the switch: dark mode"
          : "Flip the switch: light mode";
    });
  }
  function bind() {
    document.querySelectorAll("[data-theme-switch]").forEach((button) => {
      button.addEventListener("click", () => {
        preference =
          document.documentElement.dataset.theme === "light" ? "dark" : "light";
        try {
          localStorage.setItem(key, preference);
        } catch {
          /* Optional persistence. */
        }
        apply();
      });
    });
    apply();
  }
  system.addEventListener("change", () => {
    if (!preference) apply();
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== key && event.key !== null) return;
    preference =
      event.newValue === "light" || event.newValue === "dark"
        ? event.newValue
        : null;
    apply();
  });
  apply();
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", bind, { once: true });
  else bind();
})();
