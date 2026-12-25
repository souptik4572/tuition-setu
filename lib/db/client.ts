import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import type BetterSqlite3 from "better-sqlite3";
import { DrizzleQueryError, sql } from "drizzle-orm";
import { env } from "@/lib/env";
import type { Db, DbCtx } from "./types";

type Local = { client: BetterSqlite3.Database; db: Db };
type Hosted = ReturnType<typeof import("./pg").openPostgres>;

// On globalThis so dev hot reload keeps one connection and one queue.
const g = globalThis as typeof globalThis & { __tsLocalDb?: Local; __tsHostedDb?: Hosted; __tsDbTail?: Promise<unknown>; __tsDbTx?: AsyncLocalStorage<Db> };
const activeTx = (g.__tsDbTx ??= new AsyncLocalStorage<Db>());

async function localDb(): Promise<Local> {
  // The file may hold a tutor's own local students; nobody signed in to the hosted version may reach it.
  if (env.APP_MODE === "hosted") throw new Error("There is no local database in hosted mode.");
  // Dynamic import, so hosted builds never load the native better-sqlite3 module (§19.2).
  g.__tsLocalDb ??= (await import("./sqlite")).openSqlite(env.DATABASE_PATH);
  return g.__tsLocalDb;
}

// better-sqlite3 transactions can't span an `await`, and every request shares one connection,
// so transactions run one at a time. Queries take microseconds; never call a model in here.
function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  const run = (g.__tsDbTail ?? Promise.resolve()).then(fn, fn);
  g.__tsDbTail = run.catch(() => undefined);
  return run;
}

/** One transaction as the signed-in user, so Postgres itself applies the workspace and role rules (§19.6). */
async function asSignedInUser<T>(ctx: DbCtx, fn: (db: Db) => Promise<T>): Promise<T> {
  const claims = "claims" in ctx && ctx.claims;
  if (!claims) throw new Error("Hosted queries need a signed-in user.");
  const { openPostgres } = await import("./pg");
  g.__tsHostedDb ??= openPostgres(env.DATABASE_URL!);
  try {
    return await g.__tsHostedDb.db.transaction(async (tx) => {
      await tx.execute(sql`select set_config('request.jwt.claims', ${JSON.stringify(claims)}, true), set_config('role', 'authenticated', true)`);
      // The one cast between dialects: queries are typed for SQLite (types.ts).
      const db = tx as unknown as Db;
      return activeTx.run(db, () => fn(db));
    });
  } catch (error) {
    // Drizzle's own message lists the query's values: names, phone numbers, notes. Those never go in a log.
    throw error instanceof DrizzleQueryError ? error.cause : error;
  }
}

/**
 * Runs `fn` in one transaction (IMPL §3.2). A call made inside another `withDb` joins the outer
 * transaction, so queries compose: an action can wrap several query functions to make them atomic.
 */
export async function withDb<T>(ctx: DbCtx, fn: (db: Db) => Promise<T>): Promise<T> {
  const outer = activeTx.getStore();
  if (outer) return fn(outer);
  if (env.APP_MODE === "hosted") return asSignedInUser(ctx, fn);

  const { client, db } = await localDb();
  return exclusive(async () => {
    client.exec("BEGIN IMMEDIATE");
    try {
      const result = await activeTx.run(db, () => fn(db));
      client.exec("COMMIT");
      return result;
    } catch (error) {
      client.exec("ROLLBACK");
      throw error;
    }
  });
}

/** A consistent copy of the whole SQLite file (§7.2), taken between transactions. */
export async function databaseCopy(): Promise<Buffer> {
  const { client } = await localDb();
  return exclusive(async () => client.serialize());
}

/** After "Delete everything": SQLite only marks deleted pages as free, so the file is rewritten without them. */
export async function forgetDeleted(): Promise<void> {
  const { client } = await localDb();
  await exclusive(async () => {
    client.exec("VACUUM");
    client.pragma("wal_checkpoint(TRUNCATE)");
  });
}
