import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { openPostgres } from "./pg";

/** For tests: an in-process Postgres with what Supabase sets up in every project, then our migrations. */
export async function startTestPostgres(port: number) {
  const pglite = await PGlite.create();
  await pglite.exec(`
    create role anon nologin;
    create role authenticated nologin;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    create schema auth;
    grant usage on schema auth to anon, authenticated;
    create function auth.uid() returns uuid language sql stable
      as $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
  `);
  const server = new PGLiteSocketServer({ db: pglite, port, host: "127.0.0.1", maxConnections: 20 });
  await server.start();
  const url = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres`;
  const { client, db } = openPostgres(url);
  await migrate(db, { migrationsFolder: "supabase/migrations" });
  await client.end();
  return { url, stop: () => server.stop() };
}
