// Rebuild the readable/printable HTML, text-based PDF, and legacy image download.
// Requires the project's Playwright dev dependency and an installed Chromium.
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const r = require("../data/resume.json");
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const link = (url, text) => `<a href="${esc(url)}">${esc(text)}</a>`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Ryan Kibichiy Lagat — project-led full-stack developer résumé, including offline-first applications, retail workflows, and agricultural web platforms."><title>Ryan Lagat — Developer résumé</title><link rel="icon" href="profile.jpeg"><style>
*{box-sizing:border-box}body{margin:0;color:#202923;background:#e8e9e3;font:10pt/1.38 Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased}a{color:#245d4b;text-decoration:none}a:hover{text-decoration:underline}a:focus-visible{outline:2px solid #245d4b;outline-offset:4px}.resume-toolbar{max-width:210mm;margin:20px auto;display:flex;justify-content:space-between;gap:15px;padding:0 16px;font-size:12px}.resume-toolbar a{padding:8px 0}.resume-sheet{width:210mm;min-height:297mm;background:white;margin:0 auto 30px;padding:12mm 14mm;box-shadow:0 10px 40px #0001}.resume-header{border-bottom:2px solid #245d4b;padding-bottom:11px;margin-bottom:10px}h1{font-size:25pt;line-height:1.05;letter-spacing:-.8px;margin:0 0 5px;font-weight:700}.resume-role{font-size:12pt;font-weight:600;color:#245d4b;margin:0 0 3px}.resume-focus{font-size:8.6pt;color:#59645c;margin:0 0 7px}.contact-line,.link-line{font-size:8.5pt;margin:3px 0;overflow-wrap:anywhere}.contact-line span{padding:0 7px;color:#92978e}h2{text-transform:uppercase;letter-spacing:1.5px;font-size:8.7pt;color:#245d4b;border-bottom:1px solid #dfe5df;padding-bottom:4px;margin:12px 0 6px}h3{font-size:10.4pt;line-height:1.2;margin:0}.resume-summary{font-size:9pt;margin:0;line-height:1.43}.skills{margin:0}.skills>div{display:flex;gap:8px;margin:3px 0;font-size:8.6pt}.skills dt{font-weight:bold;min-width:116px}.skills dd{margin:0}.project{break-inside:avoid;margin:10px 0 0}.project-title{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.project-title>a{font-size:8pt}.project-type{font-size:8pt;color:#59645c;margin:3px 0 4px}ul{margin:3px 0 0;padding-left:13px}li{font-size:8.8pt;line-height:1.4;margin:3px 0}.small-copy{font-size:8.7pt;margin:0;line-height:1.4}.resume-foot{border-top:1px solid #dfe5df;padding-top:7px;margin-top:12px;font-size:7.5pt;color:#59645c} @page{size:A4;margin:0}@media print{body{background:#fff}.resume-toolbar{display:none}.resume-sheet{margin:0;box-shadow:none;min-height:0;width:auto}a{color:#245d4b}h2{break-after:avoid}}@media screen and (max-width:820px){body{background:#fff}.resume-sheet{width:100%;min-height:0;padding:22px;box-shadow:none}h1{font-size:26px}.skills>div{display:block}.skills dt{margin-bottom:2px}.project-title{flex-wrap:wrap}.resume-toolbar{margin:8px auto;flex-wrap:wrap}.resume-focus{line-height:1.5}}
</style></head><body><nav class="resume-toolbar" aria-label="Résumé navigation"><a href="index.html#about">← Portfolio</a><a href="resume.pdf" download>Download PDF ↓</a><a href="${esc(r.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a></nav><main class="resume-sheet"><header class="resume-header"><h1>${esc(r.name)}</h1><p class="resume-role">${esc(r.title)}</p><p class="resume-focus">${esc(r.focus)}</p><p class="contact-line">${esc(r.location)}<span>·</span>${link("mailto:" + r.email, r.email)}<span>·</span>${link("tel:" + r.phone.replace(/\s/g, ""), r.phone)}</p><p class="link-line">${link(r.github, "github.com/rrr810")} &nbsp; | &nbsp; ${link(r.portfolio, "webs-portfolio-delta.vercel.app")} &nbsp; | &nbsp; ${link(r.commandCentre, "Engineering Command Centre")}</p></header><section><h2>Profile</h2><p class="resume-summary">${esc(r.summary)}</p></section><section><h2>Technical skills</h2><dl class="skills">${r.skills.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></section><section><h2>Selected engineering projects</h2>${r.projects.map((p) => `<article class="project"><div class="project-title"><h3>${esc(p.name)}</h3><span>${link(p.url, "Source ↗")} &nbsp; ${link(p.demo, p.name === "SokoShamba" ? "Live site ↗" : "Preview ↗")}</span></div><p class="project-type">${esc(p.type)}</p><ul>${p.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></article>`).join("")}</section><section><h2>Independent development</h2><p class="small-copy">${esc(r.experience)}</p></section><section><h2>Education</h2><p class="small-copy">${esc(r.education)}</p></section><footer class="resume-foot">Project-led résumé · Source code and project previews linked above · Updated December 2026</footer></main></body></html>`;
fs.writeFileSync("resume.html", html);
(async () => {
  const browser = await chromium.launch(
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? {
          executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
          args: [
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
          ],
        }
      : {},
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 900, height: 1200 },
      deviceScaleFactor: 1.5,
    });
    await page.goto("file://" + path.resolve("resume.html"));
    await page.emulateMedia({ media: "print" });
    await page.pdf({
      path: "resume.pdf",
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
    });
    await page.locator(".resume-sheet").screenshot({ path: "resume.png" });
    console.log(
      "Built resume.html, resume.pdf, and resume.png from data/resume.json",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
