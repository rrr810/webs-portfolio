const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  readFileSync,
  existsSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
} = require("node:fs");
const { tmpdir } = require("node:os");
const { execFileSync } = require("node:child_process");
const { resolve, dirname } = require("node:path");
const projects = require("../data/projects.json");
const resume = require("../data/resume.json");
const read = (file) => readFileSync(file, "utf8");

test("featured projects have real captures, pinned evidence, demo boundaries, and matching résumé entries", () => {
  assert.deepEqual(
    projects.map((p) => p.slug),
    ["tea-farm-ledger", "virrtech-pos", "sokoshamba"],
  );
  assert.equal(projects.length, resume.projects.length);
  assert.ok(!JSON.stringify(resume).includes("ELVARE"));
  for (const p of projects) {
    assert.match(p.commit, /^[a-f0-9]{40}$/);
    assert.ok(existsSync(`assets/screenshots/${p.image}`));
    assert.ok(resume.projects.some((item) => item.url === p.repo));
    assert.ok(p.notice.length > 50);
    const html = read(`work/${p.slug}.html`);
    assert.ok(html.includes(p.demo));
    for (const evidence of p.evidence)
      assert.ok(html.includes(`${p.commit}/${evidence.path}`));
  }
});
test("project generation is repeatable without changing protected markup", () => {
  const files = ["index.html", ...projects.map((p) => `work/${p.slug}.html`)];
  const before = files.map(read);
  const temp = mkdtempSync(resolve(tmpdir(), "portfolio-generation-"));
  try {
    writeFileSync(resolve(temp, "index.html"), before[0]);
    execFileSync(process.execPath, [resolve("scripts/build-projects.js")], {
      cwd: temp,
    });
    assert.deepEqual(
      files.map((file) => read(resolve(temp, file))),
      before,
    );
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
test("new pages have no missing local links, stylesheets, or image references", () => {
  for (const file of [
    "index.html",
    "resume.html",
    ...projects.map((p) => `work/${p.slug}.html`),
  ]) {
    const html = read(file);
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|tel:|#)/.test(url)) continue;
      assert.ok(
        existsSync(resolve(dirname(file), url.split("#")[0])),
        `${file}: ${url}`,
      );
    }
  }
});
test("résumé is a genuine one-page PDF, not a renamed image", () => {
  const pdf = readFileSync("resume.pdf");
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.match(
    pdf.toString("latin1"),
    /\/Type\s*\/Pages[\s\S]{0,100}\/Count 1\b/,
  );
  const html = read("resume.html");
  assert.ok(html.includes(resume.education));
  assert.ok(html.includes("Selected engineering projects"));
  assert.equal((html.match(/<h2>Education<\/h2>/g) || []).length, 1);
  assert.ok(!html.includes("Currently pursuing"));
});
