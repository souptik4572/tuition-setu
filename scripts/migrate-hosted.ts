// npm run db:hosted:migrate — creates or updates the tables and access rules in the Supabase
// project DATABASE_URL points to. Migrations already there are skipped.
import { loadEnvConfig } from "@next/env";
import { migrate } from "drizzle-orm/postgres-js/migrator";

async function main() {
  loadEnvConfig(process.cwd());
  const { env } = await import("@/lib/env");
  if (!env.DATABASE_URL) throw new Error("Set DATABASE_URL in .env.local first.");
  const { openPostgres } = await import("@/lib/db/pg");
  const { client, db } = openPostgres(env.DATABASE_URL);
  try {
    await migrate(db, { migrationsFolder: "supabase/migrations" });
  } finally {
    await client.end();
  }
  console.log(`Hosted database ready at ${new URL(env.DATABASE_URL).hostname}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
