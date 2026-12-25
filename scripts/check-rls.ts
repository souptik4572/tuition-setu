// npm run check:rls — fails if any table in the hosted database is missing its access rules, or can
// be reached by someone who isn't signed in (SPEC §13.2).
import { loadEnvConfig } from "@next/env";

async function main() {
  loadEnvConfig(process.cwd());
  const { env } = await import("@/lib/env");
  if (!env.DATABASE_URL) throw new Error("Set DATABASE_URL in .env.local first.");
  const { openPostgres } = await import("@/lib/db/pg");
  const { client } = openPostgres(env.DATABASE_URL);
  try {
    const tables = await client<{ name: string; protected: boolean; public: boolean }[]>`
      select c.relname as name, c.relrowsecurity as protected,
             has_table_privilege('anon', c.oid, 'select, insert, update, delete, truncate') as public
      from pg_class c
      where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
      order by c.relname`;
    const open = tables.filter((t) => !t.protected || t.public).map((t) => t.name);
    if (tables.length === 0) throw new Error("No tables found. Run npm run db:hosted:migrate first.");
    if (open.length > 0) throw new Error(`Not protected: ${open.join(", ")}`);
    console.log(`All ${tables.length} tables are protected.`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
