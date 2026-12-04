const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const baseline = require("./protected-baseline.json");
const read = (path) => readFileSync(path, "utf8");
const hash = (s) => createHash("sha256").update(s).digest("hex");
test("original checkout, webhook handler, and checkout styles remain byte-identical", () => {
  for (const path of ["payment.html", "webhook-handler.js", "styles.css"])
    assert.equal(hash(read(path)), baseline[path], path);
});
test("all existing frontend payment and booking handlers are unchanged", () => {
  const source = read("script.js");
  assert.equal(
    hash(source.slice(source.indexOf("    // PAYMENT FUNCTIONALITY"))),
    baseline.paymentAndBookingJS,
  );
});
test("existing payment backend remains unchanged", () => {
  const source = read("server.js");
  assert.equal(
    hash(
      source.slice(
        source.indexOf("// Payment webhook endpoint"),
        source.indexOf("// Admin endpoint"),
      ),
    ),
    baseline.paymentBackend,
  );
});
test("booking form markup is unchanged", () => {
  const html = read("index.html");
  const start = html.indexOf('    <section id="booking"');
  const end =
    html.indexOf("    </section>", start) + "    </section>\n\n".length;
  assert.equal(hash(html.slice(start, end)), baseline.bookingMarkup);
});
test('existing payment demo controls remain unchanged', () => {
  const html = read('index.html');
  const start = html.indexOf('                        <div class="project-demo">');
  const end = html.indexOf('                        <div class="project-tech">', start);
  assert.equal(hash(html.slice(start, end)), baseline.paymentButtonsMarkup);
});
