const { randomUUID, createHmac } = require("node:crypto");
const { getDatabase } = require("../lib/database");

// Same handler runs in Express locally and as a Vercel Node function.
module.exports = async function contact(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res
      .status(405)
      .json({ success: false, message: "Use POST to send a message." });
  }
  // Browser cross-site posts are rejected; no permissive CORS headers are set.
  try {
    if (
      req.headers.origin &&
      new URL(req.headers.origin).host !== req.headers.host
    ) {
      return res
        .status(403)
        .json({
          success: false,
          message: "Please send your message from this website.",
        });
    }
  } catch {
    return res.status(403).json({ success: false, message: "Invalid origin." });
  }
  if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")) {
    return res.status(415).json({ success: false, message: "Send JSON data." });
  }
  if (Number(req.headers["content-length"]) > 20000) {
    return res
      .status(413)
      .json({ success: false, message: "Message is too large." });
  }
  let body = req.body;
  try {
    if (typeof body === "string") body = JSON.parse(body);
  } catch {
    return res.status(400).json({ success: false, message: "Invalid JSON." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid message." });
  }
  if (body.website) return res.status(200).json({ success: true }); // Honeypot: never store spam.
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (
    name.length < 2 ||
    name.length > 100 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    message.length < 10 ||
    message.length > 5000
  ) {
    return res
      .status(400)
      .json({
        success: false,
        message:
          "Use a name (2–100 characters), valid email, and message (10–5,000 characters).",
      });
  }
  try {
    const db = getDatabase();
    // Vercel sets x-real-ip at its edge. Ignore caller-controlled forwarded-for lists.
    const ip = process.env.VERCEL
      ? req.headers["x-real-ip"] || "unknown"
      : req.socket?.remoteAddress || "local";
    const senderHash = createHmac(
      "sha256",
      process.env.CONTACT_RATE_LIMIT_SECRET,
    )
      .update(String(ip))
      .digest("hex");
    // Atomic INSERT/SELECT: persistent rate limit across serverless instances, not process memory.
    const result = await db.execute({
      sql: `INSERT INTO contact_messages (id, name, email, message, sender_hash)
            SELECT ?, ?, ?, ?, ? WHERE
            (SELECT COUNT(*) FROM contact_messages WHERE sender_hash = ? AND created_at > unixepoch() - 3600) < 5`,
      args: [randomUUID(), name, email, message, senderHash, senderHash],
    });
    if (!result.rowsAffected) {
      res.setHeader("Retry-After", "3600");
      return res
        .status(429)
        .json({
          success: false,
          message:
            "Too many messages. Please try again in an hour or email me directly.",
        });
    }
    return res.status(201).json({ success: true });
  } catch (error) {
    // Never log message contents, tokens, or database URLs.
    console.error("Contact storage failed:", error.code || error.name);
    return res
      .status(503)
      .json({
        success: false,
        message:
          "Messages are temporarily unavailable. Please email ryanlagat752@gmail.com directly.",
      });
  }
};
