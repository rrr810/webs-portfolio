const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const temp = mkdtempSync(join(tmpdir(), "portfolio-test-"));
process.env.TURSO_DATABASE_URL = `file:${join(temp, "contact.db")}`;
process.env.CONTACT_RATE_LIMIT_SECRET = "test-only-secret";
const { getDatabase, schema } = require("../lib/database");
const handler = require("../api/contact");
let server, base;
before(async () => {
  await getDatabase().batch(schema, "write");
  server = require("../server").listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  await new Promise((resolve) => server.close(resolve));
  getDatabase().close();
  rmSync(temp, { recursive: true, force: true });
});
const valid = {
  name: "Test Visitor",
  email: "test@example.com",
  message: "I would like to discuss a project.",
};
async function send(body, headers = {}) {
  return fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
test("rejects unsupported methods, wrong content type, cross-origin, and malformed data", async () => {
  assert.equal((await fetch(`${base}/api/contact`)).status, 405);
  assert.equal(
    (await send(valid, { "Content-Type": "text/plain" })).status,
    415,
  );
  assert.equal(
    (await send(valid, { Origin: "https://untrusted.example" })).status,
    403,
  );
  assert.equal((await send(valid, { Origin: base })).status, 201);
  assert.equal((await send({ ...valid, email: "invalid" })).status, 400);
  assert.equal((await send({ ...valid, name: 12 })).status, 400);
  assert.equal((await send({ ...valid, message: "short" })).status, 400);
  assert.equal(
    (await send({ ...valid, message: "a".repeat(5001) })).status,
    400,
  );
  assert.equal((await send("{broken")).status, 400);
  assert.equal(
    (await send({ ...valid, message: "a".repeat(25000) })).status,
    413,
  );
});
test("honeypot returns success without storing a message", async () => {
  const before = await getDatabase().execute(
    "SELECT COUNT(*) AS n FROM contact_messages",
  );
  assert.equal((await send({ ...valid, website: "spam" })).status, 200);
  const after = await getDatabase().execute(
    "SELECT COUNT(*) AS n FROM contact_messages",
  );
  assert.equal(before.rows[0].n, after.rows[0].n);
});
test("persists literal text using parameters and enforces a persistent rate limit", async () => {
  const payload = {
    ...valid,
    name: "O'Brien",
    message: "<script>alert('not executed')</script> A project enquiry.",
  };
  assert.equal((await send(payload)).status, 201);
  const saved = await getDatabase().execute({
    sql: "SELECT * FROM contact_messages WHERE name = ?",
    args: [payload.name],
  });
  assert.equal(saved.rows[0].message, payload.message);
  assert.ok(saved.rows[0].id);
  assert.notEqual(saved.rows[0].sender_hash, "127.0.0.1");
  // Two messages already stored by this point; only three more should be accepted.
  const responses = await Promise.all(
    Array.from({ length: 5 }, () => send(valid)),
  );
  assert.equal(responses.filter((r) => r.status === 201).length, 3);
  assert.equal(responses.filter((r) => r.status === 429).length, 2);
  assert.equal((await send(valid)).headers.get("retry-after"), "3600");
});
test("missing configuration fails honestly, without exposing credentials", async () => {
  const secret = process.env.CONTACT_RATE_LIMIT_SECRET;
  delete process.env.CONTACT_RATE_LIMIT_SECRET;
  const response = await send(valid);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).success, false);
  process.env.CONTACT_RATE_LIMIT_SECRET = secret;
});
test("server exposes public files, not source, databases, or unprotected admin records", async () => {
  for (const path of [
    "/",
    "/payment.html",
    "/portfolio.css",
    "/portfolio.js",
    "/assets/ledger.svg",
    "/resume.pdf",
    "/resume.html",
    "/makeover.css",
    "/effects.css",
    "/effects.js",
    "/theme.css",
    "/theme.js",
    "/case-study.css",
    "/work/tea-farm-ledger.html",
    "/work/virrtech-pos.html",
    "/work/sokoshamba.html",
  ]) {
    assert.equal((await fetch(base + path)).status, 200, path);
  }
  for (const path of [
    "/server.js",
    "/package.json",
    "/.env",
    "/lib/database.js",
    "/data/resume.json",
    "/data/projects.json",
    "/api/admin/bookings",
  ]) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
});
