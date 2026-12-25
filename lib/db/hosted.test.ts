// The hosted database, end to end: the real migrations, the real driver and the real withDb. It runs
// on an in-process Postgres; TEST_DATABASE_URL points it at a migrated Supabase project instead,
// where it deletes the workspaces it made. Add ?max=6 there: both pools share its 15 connections.
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import type { TransactionSql } from "postgres";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Ctx, Role } from "@/lib/auth/types";
import { WorkspaceSettings } from "@/lib/schemas/settings";
import { StudentInput } from "@/lib/schemas/student";
import { openPostgres } from "./pg";

const PORT = 20_000 + (process.pid % 20_000);
const live = process.env.TEST_DATABASE_URL;
const url = live ?? `postgresql://postgres:postgres@127.0.0.1:${PORT}/postgres`;

if (live) vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });
vi.stubEnv("APP_MODE", "hosted");
vi.stubEnv("DATABASE_URL", url);
vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test");
vi.stubEnv("APP_URL", "http://localhost:3000");
vi.stubEnv("AI_PROVIDER_NAME", "Test");

const app = async () => ({
  ...(await import("./client")),
  ...(await import("./queries/ai-runs")),
  ...(await import("./queries/assessments")),
  ...(await import("./queries/audit")),
  ...(await import("./queries/cycles")),
  ...(await import("./queries/drafts")),
  ...(await import("./queries/entries")),
  ...(await import("./queries/members")),
  ...(await import("./queries/notes")),
  ...(await import("./queries/students")),
  ...(await import("./queries/workspaces")),
});
type App = Awaited<ReturnType<typeof app>>;

let hosted: App;
let server: PGLiteSocketServer | undefined;
const { client: admin, db: adminDb } = openPostgres(url);
const made: string[] = [];

beforeAll(async () => {
  if (!live) {
    const pglite = await PGlite.create();
    // What Supabase sets up in every project.
    await pglite.exec(`
      create role anon nologin;
      create role authenticated nologin;
      alter default privileges in schema public grant all on tables to anon, authenticated;
      create schema auth;
      grant usage on schema auth to anon, authenticated;
      create function auth.uid() returns uuid language sql stable
        as $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
    `);
    server = new PGLiteSocketServer({ db: pglite, port: PORT, host: "127.0.0.1", maxConnections: 20 });
    await server.start();
    await migrate(adminDb, { migrationsFolder: "supabase/migrations" });
  }
  hosted = await app();
}, 30_000);

afterAll(async () => {
  if (made.length > 0) await admin`delete from public.workspaces where id in ${admin(made)}`;
  await admin.end();
  await (globalThis as { __tsHostedDb?: ReturnType<typeof openPostgres> }).__tsHostedDb?.client.end();
  await server?.stop();
});

/** Raw SQL as a signed-in user, the way a caller who skips the app's own checks would send it. */
const as = <T>(userId: string, run: (tx: TransactionSql) => Promise<T>) =>
  admin.begin(async (tx) => {
    await tx`select set_config('request.jwt.claims', ${JSON.stringify({ sub: userId, role: "authenticated" })}, true), set_config('role', 'authenticated', true)`;
    return run(tx);
  }) as Promise<T>;

const createWorkspace = async (userId: string, name: string) => {
  const [{ id }] = await as(userId, (tx) => tx<{ id: string }[]>`select private.create_workspace(${name}, 'Asia/Kolkata', 'en', 'warm', 0, ${`${name} owner`}, 'Test', now()) as id`);
  made.push(id);
  return id;
};

const ctxFor = (userId: string, memberId: string, workspaceId: string, role: Role): Ctx => ({ userId, memberId, workspaceId, role, claims: { sub: userId, role: "authenticated" } });

async function tutor(name: string): Promise<Ctx> {
  const userId = crypto.randomUUID();
  const workspaceId = await createWorkspace(userId, name);
  const [{ id }] = await admin`select id from public.members where workspace_id = ${workspaceId}`;
  return ctxFor(userId, id, workspaceId, "owner");
}

async function addMember(owner: Ctx, role: Role): Promise<Ctx> {
  const userId = crypto.randomUUID();
  const id = crypto.randomUUID();
  await as(owner.userId, (tx) => tx`insert into public.members (id, created_at, updated_at, workspace_id, user_id, display_name, signature, role) values (${id}, now(), now(), ${owner.workspaceId}, ${userId}, ${role}, 'Test', ${role})`);
  return ctxFor(userId, id, owner.workspaceId, role);
}

const student = StudentInput.parse({ fullName: "Test Student", messageName: "Test", classGrade: "7", parentPhone: "98000 00001", parentLanguage: "bn", nicknames: ["Tee"], feesPending: true });
const payload = {
  name_as_written: "Test",
  source_span: "Test ch5 14.5/20",
  topics: ["ch5"],
  assessments: [{ label: "ch5 test", scored: 14.5, max: 20, raw: "14.5/20" }],
  homework: { status: "unknown" as const, missed_count: null },
  attendance: "unknown" as const,
  strengths: [],
  concerns: [],
  fee_mentioned: false,
  remarks: null,
};

/** A row in every table the app writes, read back through the app's own queries. */
async function fill(db: App, ctx: Ctx) {
  const s = await db.createStudent(ctx, student);
  const cycle = await db.openCycleFor(ctx, "2026-10-15");
  const note = await db.createNote(ctx, { cycleId: cycle.id, source: "typed", classDate: "2026-10-15", rawText: "Test ch5 14.5/20" });
  const [entry] = await db.insertEntries(ctx, [{ noteInputId: note.id, cycleId: cycle.id, nameAsWritten: "Test", studentId: s.id, resolution: "exact", payloadJson: payload, confirmedAt: "2026-10-15T10:22:33.123Z" }]);
  await db.insertAssessments(ctx, [{ studentId: s.id, cycleId: cycle.id, entryId: entry.id, label: "ch5 test", scored: 14.5, max: 20, takenOn: "2026-10-15" }]);
  const draft = await db.insertDraft(ctx, { cycleId: cycle.id, studentId: s.id, language: "bn", status: "ready", guardJson: { status: "pass", issues: [] } });
  await db.insertAiRun(ctx, { task: "draft", provider: "test", model: "test", durationMs: 12, ok: true });
  await db.audit(ctx, "draft_approved", { table: "drafts", id: draft.id }, { test: true });
  return {
    workspace: await db.getWorkspace(ctx),
    member: await db.getMember(ctx, ctx.memberId),
    student: await db.getStudent(ctx, s.id),
    cycle: await db.getCycle(ctx, cycle.id),
    note: await db.getNote(ctx, note.id),
    entry: await db.getEntry(ctx, entry.id),
    assessments: await db.listStudentAssessments(ctx, s.id),
    draft: await db.getLiveDraft(ctx, cycle.id, s.id),
    history: await db.listStudentDrafts(ctx, s.id),
    weeks: [...(await db.historyWeeks(ctx, [s.id])).values()],
    active: await db.countActiveStudents(ctx),
    runs: await db.countAiRuns(ctx, { since: "2026-01-01T00:00:00.000Z", task: "draft" }),
  };
}

/** Ids and times differ on every run; what they look like must not. */
const shape = (value: unknown) =>
  JSON.parse(
    JSON.stringify(value)
      .replace(/"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}"/g, '"<id>"')
      .replace(/"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z"/g, '"<time>"'),
  );

const denied = { code: "42501" };

describe("hosted database", () => {
  it("reads back exactly what the local database does", async () => {
    const ctx = await tutor("Parity");
    const fromPostgres = await fill(hosted, ctx);

    vi.resetModules();
    vi.stubEnv("APP_MODE", "local");
    const local = await app();
    const userId = crypto.randomUUID();
    const settings = WorkspaceSettings.parse({ name: "Parity", defaultLanguage: "en", tone: "warm", reportDay: 0 });
    const ids = await local.createWorkspaceWithOwner(settings, { userId, displayName: "Parity owner", signature: "Test" });
    const fromSqlite = await fill(local, { ...ids, userId, role: "owner" });
    vi.stubEnv("APP_MODE", "hosted");

    expect(shape(fromPostgres)).toEqual(shape(fromSqlite));
    expect(fromPostgres.entry?.confirmedAt).toBe("2026-10-15T10:22:33.123Z");
    expect(fromPostgres.assessments[0].scored).toBe(14.5);
  });

  it("refuses to run without a signed-in user, and forgets the user afterwards", async () => {
    await expect(hosted.withDb({ workspaceId: "", memberId: "", system: true }, async () => 1)).rejects.toThrow("signed-in user");
    const [a, b] = [await tutor("A"), await tutor("B")];
    await hosted.createStudent(a, student);
    const seen = await Promise.all(Array.from({ length: 12 }, (_, i) => hosted.listStudents(i % 2 ? a : b)));
    expect(seen.map((rows) => rows.length)).toEqual(Array.from({ length: 12 }, (_, i) => i % 2));
  });

  it("rolls back everything when the function throws, and keeps the row's contents out of the error", async () => {
    const a = await tutor("A");
    await expect(
      hosted.withDb(a, async () => {
        await hosted.createStudent(a, student);
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    expect(await hosted.countActiveStudents(a)).toBe(0);

    const b = await tutor("B");
    const error = await hosted.createStudent({ ...a, workspaceId: b.workspaceId }, student).catch((e) => e);
    expect(error).toMatchObject(denied);
    expect(`${error.message} ${error.stack} ${JSON.stringify(error)}`).not.toMatch(/Test Student|9800000001/);
  });
});

const TABLES = ["ai_runs", "assessments", "audit_events", "cycles", "drafts", "extracted_entries", "invitations", "members", "note_inputs", "students", "workspaces"];

// Side by side against a real project, where every statement is a trip to its region. PGlite mixes up
// the answers to statements that arrive together, so locally they take turns.
describe("one tutor against another", { concurrent: Boolean(live) }, () => {
  let a: Ctx;
  let b: Ctx;
  beforeAll(async () => {
    [a, b] = [await tutor("A"), await tutor("B")];
    for (const ctx of [a, b]) {
      await fill(hosted, ctx);
      await as(ctx.userId, (tx) => tx`insert into public.invitations (id, created_at, updated_at, workspace_id, email, role, token_hash, invited_by, expires_at) values (${crypto.randomUUID()}, now(), now(), ${ctx.workspaceId}, 'test@example.com', 'teacher', ${crypto.randomUUID()}, ${ctx.memberId}, now())`);
    }
  });

  it.each(TABLES)("can't see, add, change, move or delete anything of theirs in %s", async (name) => {
    const table = admin(`public.${name}`);
    const workspace = admin(name === "workspaces" ? "id" : "workspace_id");
    const theirs = () => admin`select * from ${table} where ${workspace} = ${b.workspaceId} order by id`;
    const before = await theirs();
    expect(before.length, "a row to protect").toBeGreaterThan(0);

    expect((await as(a.userId, (tx) => tx`select * from ${table} where ${workspace} = ${a.workspaceId}`)).length, "own rows").toBeGreaterThan(0);
    expect((await as(a.userId, (tx) => tx`select * from ${table} where ${workspace} <> ${a.workspaceId}`)).length, "select").toBe(0);
    expect((await as(a.userId, (tx) => tx`update ${table} set updated_at = now() where ${workspace} = ${b.workspaceId}`)).count, "update").toBe(0);
    expect((await as(a.userId, (tx) => tx`delete from ${table} where ${workspace} = ${b.workspaceId}`)).count, "delete").toBe(0);
    await expect(
      as(a.userId, (tx) => tx`insert into ${table} select (jsonb_populate_record(null::${table}, ${JSON.stringify({ ...before[0], id: crypto.randomUUID() })}::text::jsonb)).*`),
      "insert",
    ).rejects.toMatchObject(denied);
    const moved = await as(a.userId, async (tx) => (await tx`update ${table} set ${workspace} = ${b.workspaceId} where ${workspace} = ${a.workspaceId}`).count).catch((e) => e.code);
    expect([0, "42501", "23514"], "move").toContain(moved);

    expect(await theirs(), "untouched").toEqual(before);
  });

  it("shows nothing to someone who isn't signed in", async () => {
    await expect(admin.begin(async (tx) => {
      await tx`set local role anon`;
      await tx`select * from public.students`;
    })).rejects.toMatchObject(denied);
    await expect(admin.begin(async (tx) => {
      await tx`set local role authenticated`;
      await tx`select private.create_workspace('X', 'Asia/Kolkata', 'en', 'warm', 0, 'X', 'X', now())`;
    })).rejects.toMatchObject(denied);
  });

  it("has rules on every table, and none that can be emptied around them", async () => {
    const tables = await admin<{ name: string }[]>`select relname as name from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by relname`;
    expect(tables.map((t) => t.name)).toEqual(TABLES);
    const open = await admin`
      select relname from pg_class
      where relnamespace = 'public'::regnamespace and relkind = 'r'
        and (not relrowsecurity or has_table_privilege('anon', oid, 'select, insert, update, delete, truncate') or has_table_privilege('authenticated', oid, 'truncate'))`;
    expect(open).toHaveLength(0);
  });
});

describe("roles", () => {
  it("lets an assistant take notes, but not add students, approve updates or read the logs", async () => {
    const owner = await tutor("Team");
    const { draft } = await fill(hosted, owner);
    const assistant = await addMember(owner, "assistant");

    expect(await hosted.listStudents(assistant)).toHaveLength(1);
    const cycle = await hosted.getOpenCycle(assistant);
    expect(await hosted.createNote(assistant, { cycleId: cycle!.id, source: "typed", classDate: "2026-10-16", rawText: "x" })).toMatchObject({ status: "captured" });
    await hosted.audit(assistant, "test");

    await expect(hosted.createStudent(assistant, student)).rejects.toMatchObject(denied);
    expect(await hosted.updateDraft(assistant, draft!.id, { status: "approved" })).toBeNull();
    expect(await as(assistant.userId, (tx) => tx`select * from public.audit_events`)).toHaveLength(0);
    expect(await as(assistant.userId, (tx) => tx`select * from public.ai_runs`)).toHaveLength(0);
  });

  it("lets a teacher add students and approve updates, but not delete a student or change settings", async () => {
    const owner = await tutor("Team");
    const { draft, student: theirs } = await fill(hosted, owner);
    const teacher = await addMember(owner, "teacher");

    expect(await hosted.createStudent(teacher, student)).toMatchObject({ fullName: "Test Student" });
    expect(await hosted.updateDraft(teacher, draft!.id, { status: "approved" })).toMatchObject({ status: "approved" });
    expect(await hosted.deleteStudent(teacher, theirs!.id)).toBe(false);
    expect(await hosted.updateWorkspace(teacher, { name: "Mine" })).toBeNull();
    expect(await hosted.deleteStudent(owner, theirs!.id)).toBe(true);
  });

  it("doesn't let someone move a student into a workspace where they may only take notes", async () => {
    const [mine, other] = [await tutor("Mine"), await tutor("Other")];
    const { id } = await hosted.createStudent(mine, student);
    await as(other.userId, (tx) => tx`insert into public.members (id, created_at, updated_at, workspace_id, user_id, display_name, signature, role) values (${crypto.randomUUID()}, now(), now(), ${other.workspaceId}, ${mine.userId}, 'Helper', 'Test', 'assistant')`);
    await expect(as(mine.userId, (tx) => tx`update public.students set workspace_id = ${other.workspaceId} where id = ${id}`)).rejects.toMatchObject(denied);
  });

  it("lets members change their own name but not their role, and shuts out a removed one", async () => {
    const owner = await tutor("Team");
    const assistant = await addMember(owner, "assistant");
    expect(await hosted.updateMemberProfile(assistant, { displayName: "New", signature: "New" })).toMatchObject({ displayName: "New" });
    await expect(as(assistant.userId, (tx) => tx`update public.members set role = 'owner' where id = ${assistant.memberId}`)).rejects.toMatchObject(denied);
    expect((await as(assistant.userId, (tx) => tx`update public.members set display_name = 'x' where id = ${owner.memberId}`)).count).toBe(0);

    await as(owner.userId, (tx) => tx`update public.members set status = 'removed' where id = ${assistant.memberId}`);
    expect(await hosted.getWorkspace(assistant)).toBeNull();
    expect((await as(assistant.userId, (tx) => tx`update public.members set display_name = 'x' where id = ${assistant.memberId}`)).count).toBe(0);
  });

  it("always keeps an owner, until the whole workspace is deleted", async () => {
    const owner = await tutor("Solo");
    const needsOwner = { code: "23514" };
    await expect(as(owner.userId, (tx) => tx`update public.members set role = 'teacher' where id = ${owner.memberId}`)).rejects.toMatchObject(needsOwner);
    await expect(as(owner.userId, (tx) => tx`update public.members set status = 'removed' where id = ${owner.memberId}`)).rejects.toMatchObject(needsOwner);
    await expect(as(owner.userId, (tx) => tx`delete from public.members where id = ${owner.memberId}`)).rejects.toMatchObject(needsOwner);

    await addMember(owner, "owner");
    expect((await as(owner.userId, (tx) => tx`update public.members set role = 'teacher' where id = ${owner.memberId}`)).count).toBe(1);

    const other = await tutor("Gone");
    await fill(hosted, other);
    await hosted.deleteWorkspace(other);
    expect(await admin`select 1 from public.members where workspace_id = ${other.workspaceId}`).toHaveLength(0);
    expect(await admin`select 1 from public.students where workspace_id = ${other.workspaceId}`).toHaveLength(0);
  });

  it("stops at three workspaces, even when asked for several at once", async () => {
    const userId = crypto.randomUUID();
    const results = await Promise.allSettled(Array.from({ length: 5 }, (_, i) => createWorkspace(userId, `W${i}`)));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(3);
    const [{ n }] = await admin`select count(*)::int as n from public.audit_events where action = 'privacy_accepted' and workspace_id in (select workspace_id from public.members where user_id = ${userId})`;
    expect(n).toBe(3);
  });

  it("runs a real query as the database's own user, not the owner", async () => {
    const a = await tutor("A");
    const [row] = await hosted.withDb(a, async (db) => (await (db as unknown as typeof adminDb).execute<{ role: string }>(sql`select current_user as role`)) as { role: string }[]);
    expect(row.role).toBe("authenticated");
    const [after] = await admin`select current_user as role`;
    expect(after.role).toBe("postgres");
  });
});
