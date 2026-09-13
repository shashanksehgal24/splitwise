import postgres from "postgres";

let client = null;
let schemaReady = null;

// Lazily create the connection so `npm run build` never needs
// DATABASE_URL to be set — it's only touched at request time.
export function getSql() {
  if (!client) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        "DATABASE_URL is not set. Add it in .env.local for local dev, or in your Vercel project's Environment Variables for deployment."
      );
    }
    client = postgres(connectionString, {
      ssl: "require",
      max: 5,
    });
  }
  return client;
}

// Idempotent — safe to call on every request. Only actually runs the
// CREATE TABLE once per warm server instance thanks to the cached promise.
export function ensureSchema() {
  if (!schemaReady) {
    const sql = getSql();
    schemaReady = Promise.all([
      sql`
        CREATE TABLE IF NOT EXISTS expenses (
          id SERIAL PRIMARY KEY,
          description TEXT NOT NULL,
          amount NUMERIC(10, 2) NOT NULL,
          paid_by TEXT NOT NULL,
          participants TEXT[] NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `,
      // Records an actual payment from one person to another — used to
      // record someone settling up (in full or in part), independent of
      // the expense list.
      sql`
        CREATE TABLE IF NOT EXISTS settlements (
          id SERIAL PRIMARY KEY,
          paid_by TEXT NOT NULL,
          paid_to TEXT NOT NULL,
          amount NUMERIC(10, 2) NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `,
    ]).catch((err) => {
      schemaReady = null; // allow retry on next request if this failed
      throw err;
    });
  }
  return schemaReady;
}
