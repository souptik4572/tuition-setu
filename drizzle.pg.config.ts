import { defineConfig } from "drizzle-kit";

// Postgres migrations for the hosted version. The access rules are written by hand, in the same folder.
export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.pg.ts",
  out: "./supabase/migrations",
  migrations: { prefix: "supabase" },
});
