import { readFileSync } from "node:fs";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { isLoopbackHost } from "@/lib/util/lan";

/**
 * Connects as the database's owner, whom the access rules don't apply to. Requests go through
 * `withDb`, which switches to the signed-in user first; only migrations and checks use this directly.
 */
export function openPostgres(url: string) {
  const client = postgres(url, {
    prepare: false,
    // The driver doesn't encrypt unless told to, and Supabase signs its certificates with its own root.
    ssl: isLoopbackHost(url) ? false : { ca: readFileSync(join(process.cwd(), "supabase", "ca.crt")) },
    onnotice: () => {},
  });
  return { client, db: drizzle({ client }) };
}
