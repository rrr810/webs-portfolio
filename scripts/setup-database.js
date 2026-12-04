require("dotenv").config();
const { getDatabase, schema } = require("../lib/database");
(async () => {
  const db = getDatabase();
  try {
    await db.batch(schema, "write");
    console.log(
      "Contact message schema ready. No booking or payment tables were changed.",
    );
  } finally {
    db.close();
  }
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
