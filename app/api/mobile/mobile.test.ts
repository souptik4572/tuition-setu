import Database from "better-sqlite3";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as backup } from "@/app/api/backup/route";
import { AiError } from "@/lib/ai/errors";
import type { AIProvider, GenerateObjectOpts } from "@/lib/ai/provider";
import { withDb } from "@/lib/db/client";
import { listCycleEntries } from "@/lib/db/queries/entries";
import { getStudent } from "@/lib/db/queries/students";
import { getWorkspace } from "@/lib/db/queries/workspaces";
import { members, workspaces } from "@/lib/db/schema";
import { loadSampleData } from "@/lib/db/sample-data";
import { env } from "@/lib/env";
import type { MobileApi } from "@/lib/mobile/contract";
import { FEE_LINE } from "@/lib/pipeline/assemble";
import { insertDraft } from "@/lib/db/queries/drafts";
import { loadDraftContext, checkAndAssemble } from "@/lib/pipeline/draft";
import { POST } from "./[op]/route";

let sent = new Headers();
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => sent }));

let read: { object?: unknown; error?: Error };
let asked: GenerateObjectOpts<unknown> | undefined;
const provider = {
  name: "ollama",
  generateObject: async (opts: GenerateObjectOpts<unknown>) => {
    asked = opts;
    if (read.error) throw read.error;
    return { object: read.object, usage: { durationMs: 1 } };
  },
} as unknown as AIProvider;
vi.mock("@/lib/ai", async (original) => ({ ...(await original<typeof import("@/lib/ai")>()), getProvider: () => provider }));

const PIN = "482913";
const profile = { displayName: "Mita Sarkar", signature: "Mita Ma'am", subjects: ["Maths"], defaultLanguage: "en" as const, tone: "warm" as const, reportDay: 0, includeFeeReminders: true };

async function raw(op: string, args: unknown, headers: Record<string, string> = {}) {
  const request = new Request(`http://192.168.1.5:3000/api/mobile/${op}`, { method: "POST", headers: { ...Object.fromEntries(sent), ...headers }, body: JSON.stringify(args) });
  return POST(request, { params: Promise.resolve({ op }) });
}
async function call<K extends keyof MobileApi>(op: K, ...args: Parameters<MobileApi[K]>): Promise<Awaited<ReturnType<MobileApi[K]>>> {
  const response = await raw(op, args);
  expect(response.status).toBe(200);
  return response.json();
}

/** Sets TuitionSetu up through the API, as a fresh phone would, and signs in. */
async function start() {
  const result = await call("setup", profile, { kind: "pin", value: PIN });
  if (!result.ok) throw new Error(result.error.message);
  sent = new Headers({ authorization: `Bearer ${result.data.token}` });
  const [member] = await withDb({ workspaceId: "", memberId: "", system: true }, (db) => db.select().from(members));
  const ctx = { workspaceId: member.workspaceId, memberId: member.id, system: true as const };
  await loadSampleData(ctx);
  return ctx;
}

async function riyaDraft(ctx: Awaited<ReturnType<typeof start>>) {
  const { cycleId, students } = await call("today");
  const riya = students.find((s) => s.messageName === "Riya")!;
  const dc = (await loadDraftContext(ctx, cycleId!, riya.id))!;
  const checked = checkAndAssemble(dc, "Riya scored 14/20.");
  const draft = await insertDraft(ctx, { cycleId: cycleId!, studentId: riya.id, language: "bn", factsJson: dc.facts, bodyModel: checked.body, messageFinal: checked.message, guardJson: checked.guard, status: "ready", createdBy: ctx.memberId });
  return { cycleId: cycleId!, riya, draft };
}

beforeEach(async () => {
  // These tests delete workspaces, so they only ever run on vitest.config's in-memory database.
  expect(process.env.DATABASE_PATH).toBe(":memory:");
  sent = new Headers({ "x-forwarded-for": crypto.randomUUID() });
  asked = undefined;
  env.AI_PROVIDER = "ollama";
  await withDb({ workspaceId: "", memberId: "", system: true }, (db) => db.delete(workspaces));
});

describe("the phone app's API", () => {
  it("refuses a web page, an unknown name, inherited names and anything but a list of arguments", async () => {
    expect((await raw("hello", [], { origin: "http://192.168.1.5:3000" })).status).toBe(403);
    expect((await raw("nope", [])).status).toBe(404);
    expect((await raw("constructor", [])).status).toBe(404);
    expect((await raw("hello", { a: 1 })).status).toBe(400);
  });

  it("asks for a sign-in, takes the token, and stops taking it after signing out", async () => {
    expect((await raw("today", [])).status).toBe(401);
    expect(await call("hello")).toMatchObject({ setUp: false });
    await start();
    expect(await call("hello")).toMatchObject({ setUp: true, firstName: "Mita", kind: "pin" });
    expect(await call("me")).toMatchObject({ role: "owner", signature: "Mita Ma'am" });
    await call("logout");
    expect((await raw("today", [])).status).toBe(401);
  });

  it("names the AI company that reads the notes, even before signing in, and only when there is one", async () => {
    expect(await call("hello")).toMatchObject({ cloud: null });
    env.AI_PROVIDER = "openai";
    expect(await call("hello")).toMatchObject({ cloud: "OpenAI" });
    await start();
    expect((await call("today")).ai).toMatchObject({ cloud: "OpenAI", loopback: false, model: "gpt-6-luna" });
    expect(await call("aiCheck", false)).toMatchObject({ cloud: "OpenAI", missing: [], qualityModeAvailable: false });
    read = { error: new AiError("quota") };
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]).toString("base64");
    expect(await call("transcribePhoto", jpeg)).toMatchObject({ ok: false, error: { message: expect.stringContaining("OpenAI is busy, or the account is out of credit") } });
  });

  it("counts wrong PINs and gives a token for the right one", async () => {
    await start();
    expect(await call("login", "000000")).toEqual({ ok: false, triesLeft: 4 });
    expect(await call("login", PIN)).toEqual({ ok: true, token: expect.any(String) });
  });

  it("sets up only once", async () => {
    await start();
    expect(await call("setup", profile, { kind: "pin", value: PIN })).toMatchObject({ ok: false, error: { code: "conflict" } });
  });

  it("shows the week, each student's last mark and trend", async () => {
    await start();
    const { students, questions } = await call("today");
    expect(students).toHaveLength(6);
    expect(students.filter((s) => s.week !== "no_notes")).toHaveLength(3);
    expect(students.find((s) => s.messageName === "Riya")).toMatchObject({ lastMark: { scored: 14, max: 20 }, trend: "improving", aliases: ["Riyu"] });
    expect(questions).toEqual([]);
  });

  it("changes one setting without touching the others", async () => {
    const ctx = await start();
    expect(await call("updateSetting", "tone", "formal")).toEqual({ ok: true, data: null });
    expect(await getWorkspace(ctx)).toMatchObject({ tone: "formal", subjectsJson: ["Maths"], timezone: "Asia/Kolkata", includeFeeReminders: true });
    expect(await call("updateSetting", "tone", "rude")).toMatchObject({ ok: false });
    expect(await call("updateSetting", "timezone" as never, "UTC")).toMatchObject({ ok: false });
  });

  it("keeps settings, the backup and deleting everything for the owner", async () => {
    const ctx = await start();
    await withDb(ctx, (db) => db.update(members).set({ role: "teacher" }));
    expect(await call("updateSetting", "tone", "formal")).toMatchObject({ ok: false, error: { code: "forbidden" } });
    expect(await call("deleteEverything", PIN)).toMatchObject({ ok: false, error: { code: "forbidden" } });
    expect((await backup()).status).toBe(403);
  });

  it("adds and removes the fee line without touching the checked words", async () => {
    const ctx = await start();
    const { cycleId, riya, draft } = await riyaDraft(ctx);
    expect(await call("setFeeLine", draft.id, true)).toEqual({ ok: true, data: null });
    let detail = (await call("review", cycleId, riya.id))!.detail!;
    expect(detail.draft!.message).toContain(FEE_LINE.bn);
    expect(detail.draft).toMatchObject({ status: "ready", body: "Riya scored 14/20." });
    expect(detail.student.feesPending).toBe(true);
    await call("setFeeLine", draft.id, false);
    detail = (await call("review", cycleId, riya.id))!.detail!;
    expect(detail.draft!.message).toBe(draft.messageFinal);
  });

  it("reopens a line that was read, takes its score back and marks the message out of date", async () => {
    const ctx = await start();
    const { cycleId, riya, draft } = await riyaDraft(ctx);
    const line = (await listCycleEntries(ctx, cycleId)).find((e) => e.studentId === riya.id)!;
    expect(await call("undoResolve", line.id)).toEqual({ ok: true, data: null });
    expect((await call("questions")).items).toMatchObject([{ id: line.id, type: "unmatched_name", name: "Riya", candidateIds: [riya.id] }]);
    expect((await call("student", riya.id))!.scores).toHaveLength(2);
    expect((await call("review", cycleId, riya.id))!.detail!.draft).toMatchObject({ id: draft.id, status: "stale" });
    expect(await call("resolveEntry", line.id, { studentId: riya.id, rememberAlias: false })).toMatchObject({ ok: true });
    expect((await call("student", riya.id))!.scores).toHaveLength(3);
  });

  it("forgets a nickname when the answer that taught it is undone", async () => {
    const ctx = await start();
    const { cycleId, riya } = await riyaDraft(ctx);
    const wrong = (await call("today")).students.find((s) => s.id !== riya.id)!;
    const line = (await listCycleEntries(ctx, cycleId)).find((e) => e.studentId === riya.id)!;
    await call("undoResolve", line.id);
    await call("resolveEntry", line.id, { studentId: wrong.id, rememberAlias: true });
    expect((await call("student", wrong.id))!.form.nicknames).toContain("Riya");
    await call("undoResolve", line.id);
    expect((await call("student", wrong.id))!.form.nicknames).not.toContain("Riya");
  });

  it("won't reopen a line from a finished week", async () => {
    const ctx = await start();
    const { students } = await call("today");
    const riya = students.find((s) => s.messageName === "Riya")!;
    const old = (await call("student", riya.id))!.updates.at(-1)!;
    const line = (await listCycleEntries(ctx, old.cycleId)).find((e) => e.studentId === riya.id)!;
    expect(await call("undoResolve", line.id)).toMatchObject({ ok: false, error: { code: "conflict" } });
  });

  it("reads a photo with the vision model, and refuses what isn't one", async () => {
    await start();
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]).toString("base64");
    read = { object: { lines: [{ text: "Riya 12/20", uncertain: true, alternative: "Riya 17/20" }] } };
    expect(await call("transcribePhoto", jpeg)).toEqual({ ok: true, data: read.object });
    expect(asked).toMatchObject({ task: "transcribe", images: [jpeg] });
    read = { error: new AiError("provider_unreachable") };
    expect(await call("transcribePhoto", jpeg)).toMatchObject({ ok: false, error: { message: expect.stringContaining("AI on the laptop is off") } });
    expect(await call("transcribePhoto", Buffer.from("<svg/>").toString("base64"))).toMatchObject({ ok: false, error: { code: "invalid" } });
  });

  it("hands over a backup that opens as a database", async () => {
    await start();
    const response = await backup();
    const copy = new Database(Buffer.from(await response.arrayBuffer()));
    expect(copy.prepare("select count(*) n from students").get()).toEqual({ n: 6 });
    expect((await call("me")).lastBackupAt).not.toBeNull();
  });

  it("deletes everything only with the right PIN, then opens setup again", async () => {
    const ctx = await start();
    const [{ id }] = (await call("today")).students;
    expect(await call("deleteEverything", "111111")).toMatchObject({ ok: true, data: { ok: false, triesLeft: 4 } });
    expect(await getStudent(ctx, id)).not.toBeNull();
    expect(await call("deleteEverything", PIN)).toEqual({ ok: true, data: { deleted: true } });
    expect(await getStudent(ctx, id)).toBeNull();
    expect((await raw("me", [])).status).toBe(401);
    expect(await call("hello")).toMatchObject({ setUp: false });
  });
});
