const fs = require("node:fs");
const path = require("node:path");
const projects = require("../data/projects.json");
const themeSwitch = require("../lib/theme-switch-markup");
const escape = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const external = (url, label, cls = "") =>
  `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${escape(label)} <span aria-hidden="true">↗</span></a>`;
const tags = (values) =>
  `<div class="tool-tags">${values.map((t) => `<span>${escape(t)}</span>`).join("")}</div>`;
const evidenceURL = (p, file) =>
  `${p.repo}/${file.includes(".") ? "blob" : "tree"}/${p.commit}/${file}`;

const cards = projects
  .map(
    (p) => `<article class="work-card">
  <a class="project-art product-capture ${p.accent}" href="work/${p.slug}.html" aria-label="Read the ${escape(p.title)} case study">
    <div class="capture-chrome"><span class="window-dots" aria-hidden="true">● ● ●</span><span>${escape(p.title)} / UI capture</span><span aria-hidden="true">↗</span></div>
    <img src="assets/screenshots/${p.image}" alt="${escape(p.imageAlt)}" width="1280" height="840" loading="lazy">
    <span class="capture-caption">ACTUAL PROJECT UI · LOCAL CAPTURE</span>
  </a>
  <div class="work-body"><p class="eyebrow">${p.number} / ${escape(p.category)}</p><h3>${escape(p.title)}</h3><p class="project-thesis">${escape(p.headline)}</p><p>${escape(p.summary)}</p>${tags(p.stack.slice(0, 4))}
    <div class="project-actions"><a class="case-link" href="work/${p.slug}.html">Read case study <span aria-hidden="true">→</span></a>${external(p.demo, p.demoLabel, "demo-link")}</div>
    <p class="project-status"><span class="status-dot"></span>${escape(p.status)}</p>
  </div>
</article>`,
  )
  .join("\n");
let html = fs.readFileSync("index.html", "utf8");
const start = "<!-- SELECTED_PROJECTS_START -->",
  end = "<!-- SELECTED_PROJECTS_END -->";
if (!html.includes(start) || !html.includes(end))
  throw new Error("Project markers not found");
html =
  html.slice(0, html.indexOf(start) + start.length) +
  '\n<div class="work-grid">' +
  cards +
  "</div>\n" +
  html.slice(html.indexOf(end));
fs.writeFileSync("index.html", html);
fs.mkdirSync("work", { recursive: true });
for (const p of projects) {
  const next = projects.find((item) => item.slug === p.next);
  const body = `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${escape(p.summary)}"><meta name="theme-color" content="#171817"><title>${escape(p.title)} — Case study / Ryan Lagat</title><script src="../theme.js"></script><link rel="icon" href="../profile.jpeg"><link rel="stylesheet" href="../styles.css"><link rel="stylesheet" href="../portfolio.css"><link rel="stylesheet" href="../case-study.css"><link rel="stylesheet" href="../theme.css"></head>
<body class="portfolio case-page"><a class="skip-link" href="#case-main">Skip to case study</a><header class="case-nav"><div class="container"><a class="brand" href="../index.html">r<span>.</span><small>RYAN LAGAT</small></a><nav aria-label="Case study navigation"><a href="../index.html#projects">← All work</a><a href="../resume.html">Résumé ↗</a>${themeSwitch}</nav></div></header>
<main id="case-main"><section class="case-hero"><div class="container"><p class="eyebrow">SELECTED WORK / ${p.number} / ${escape(p.category)}</p><h1>${escape(p.title)}<span>${escape(p.headline)}</span></h1><p class="case-intro">${escape(p.summary)}</p><div class="case-actions">${external(p.demo, p.demoLabel, "button-primary")}${external(p.repo, "View source", "button-text")}</div><p class="case-notice">${escape(p.notice)}</p></div></section>
<figure class="case-figure container"><div class="capture-chrome"><span aria-hidden="true">● ● ●</span><span>ACTUAL PROJECT INTERFACE</span><span>${p.number}</span></div><img src="../assets/screenshots/${p.image}" alt="${escape(p.imageAlt)}" width="1280" height="840"><figcaption>${escape(p.imageNote)}</figcaption></figure>
<div class="container case-content"><aside class="case-facts"><div><p class="eyebrow">CONTRIBUTION</p><p>${escape(p.role)}</p></div><div><p class="eyebrow">STACK</p>${tags(p.stack)}</div><div><p class="eyebrow">PROJECT STATE</p><p>${escape(p.status)}</p></div><a href="#evidence">Jump to source evidence ↓</a></aside>
<div class="case-story"><section><p class="eyebrow">01 / THE PROBLEM</p><h2>Start with the workflow.</h2><p>${escape(p.problem)}</p></section><section><p class="eyebrow">02 / ENGINEERING DECISIONS</p><h2>The choices behind the interface.</h2>${p.decisions.map((d, i) => `<article class="decision"><span>0${i + 1}</span><div><h3>${escape(d.title)}</h3><p>${escape(d.text)}</p></div></article>`).join("")}</section>
<section id="evidence"><p class="eyebrow">03 / INSPECT THE WORK</p><h2>Evidence, not adjectives.</h2><div class="source-links">${p.evidence.map((e) => `<a href="${escape(evidenceURL(p, e.path))}" target="_blank" rel="noopener noreferrer"><h3>${escape(e.title)} ↗</h3><p>${escape(e.detail)}</p><code>${escape(e.path)}</code></a>`).join("")}</div><p class="source-note">Source references are pinned to commit <code>${p.commit.slice(0, 7)}</code>. Product availability and current UI can change.</p></section>
<section><p class="eyebrow">04 / EXPLORE IT</p><h2>A short walkthrough.</h2><ol class="walkthrough">${p.walkthrough.map((step) => `<li>${escape(step)}</li>`).join("")}</ol>${external(p.demo, p.demoLabel, "button-primary")}<div class="scope-note"><h3>What this does—and doesn’t—claim</h3><p>${escape(p.boundary)}</p></div></section></div></div>
<section class="case-next"><div class="container"><p class="eyebrow">NEXT PROJECT</p><a href="${next.slug}.html"><h2>${escape(next.title)} <span aria-hidden="true">↗</span></h2></a><a class="button-text" href="../index.html#contact">Have a similar challenge? Let’s talk →</a></div></section></main><footer class="site-footer"><div class="container"><p>Ryan Kibichiy Lagat / Virtech · Kenya</p><a href="../index.html#projects">BACK TO SELECTED WORK ↑</a></div></footer></body></html>`;
  fs.writeFileSync(path.join("work", p.slug + ".html"), body);
}
console.log(
  `Built ${projects.length} project cards and case studies from data/projects.json`,
);
