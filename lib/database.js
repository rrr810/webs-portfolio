const { createClient } = require("@libsql/client");
let client;
function getDatabase() {
  if (
    !process.env.TURSO_DATABASE_URL ||
    !process.env.CONTACT_RATE_LIMIT_SECRET ||
    (process.env.TURSO_DATABASE_URL.startsWith("libsql:") &&
      !process.env.TURSO_AUTH_TOKEN)
  ) {
    const error = new Error("Contact database is not configured");
    error.code = "NOT_CONFIGURED";
    throw error;
  }
  if (!client)
    client = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  return client;
}
const schema = [
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    sender_hash TEXT NOT NULL
  )`,
  "CREATE INDEX IF NOT EXISTS contact_sender_time ON contact_messages(sender_hash, created_at)",
];
module.exports = { getDatabase, schema };
