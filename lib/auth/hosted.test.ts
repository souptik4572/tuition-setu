// Signing in to the hosted version, end to end but for Supabase itself: the real clients, against a
// stand-in for its sign-in service and an in-process Postgres with the real migrations.
import { generateKeyPairSync, randomUUID } from "node:crypto";
import { NextRequest, type NextResponse } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { openPostgres } from "@/lib/db/pg";
import { startTestPostgres } from "@/lib/db/test-postgres";
import type { ActionResult, MobileApi, PhoneSession } from "@/lib/mobile/contract";
import { startFakeSupabase } from "./fake-supabase";

let sent = new Headers();
let jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  headers: async () => sent,
  cookies: async () => ({
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name) } : undefined),
    set: (name: string, value: string, options?: { maxAge?: number }) => (options?.maxAge === 0 ? jar.delete(name) : jar.set(name, value)),
  }),
}));

let supabase: Awaited<ReturnType<typeof startFakeSupabase>>;
let postgres: Awaited<ReturnType<typeof startTestPostgres>>;
let admin: ReturnType<typeof openPostgres>["client"];
let app: Awaited<ReturnType<typeof load>>;
const load = async () => ({
  ...(await import("@/app/api/mobile/[op]/route")),
  ...(await import("./hosted")),
  ...(await import("./require-member")),
  ...(await import("@/lib/service/sign-in")),
  ...(await import("@/proxy")),
  callback: (await import("@/app/auth/callback/route")).GET,
  env: (await import("@/lib/env")).env,
});

beforeAll(async () => {
  supabase = await startFakeSupabase();
  postgres = await startTestPostgres(40_000 + (process.pid % 20_000));
  admin = openPostgres(postgres.url).client;
  for (const [key, value] of Object.entries({
    APP_MODE: "hosted",
    DATABASE_URL: postgres.url,
    NEXT_PUBLIC_SUPABASE_URL: supabase.url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test",
    APP_URL: "http://localhost:3000",
    AI_PROVIDER_NAME: "OpenAI",
  }))
    vi.stubEnv(key, value);
  app = await load();
}, 30_000);

afterAll(async () => {
  await admin.end();
  await (globalThis as { __tsHostedDb?: ReturnType<typeof openPostgres> }).__tsHostedDb?.client.end();
  await postgres.stop();
  await supabase.stop();
});

beforeEach(() => {
  sent = new Headers();
  jar = new Map();
  supabase.state.refuse = null;
  supabase.state.sessionSeconds = 3600;
  supabase.mail.length = 0;
});

const raw = (op: string, args: unknown[]) =>
  app.POST(new Request(`http://localhost:3000/api/mobile/${op}`, { method: "POST", headers: sent, body: JSON.stringify(args) }), { params: Promise.resolve({ op }) });
async function call<K extends keyof MobileApi>(op: K, ...args: Parameters<MobileApi[K]>): Promise<Awaited<ReturnType<MobileApi[K]>>> {
  const response = await raw(op, args);
  expect(response.status).toBe(200);
  return response.json();
}
const data = <T>(result: ActionResult<T>): T => {
  if (!result.ok) throw new Error(result.error.message);
  return result.data;
};
const carry = (session: PhoneSession) => {
  sent = new Headers({ authorization: `Bearer ${session.token}` });
  return session;
};
const newEmail = () => `${randomUUID()}@example.com`;

async function phoneSignIn(email = newEmail()) {
  sent = new Headers();
  await call("sendSignInEmail", email);
  return carry(data(await call("signInWithCode", email, supabase.mail.at(-1)!.code)));
}
const workspace = { name: "Mita's Tuition", displayName: "Mita Sarkar", signature: "Mita Ma'am", subjects: ["Maths"], defaultLanguage: "bn" as const, tone: "warm" as const, reportDay: 6, includeFeeReminders: true, timezone: "Asia/Kolkata", privacyAccepted: true as const };

describe("signing in on the phone", () => {
  it("says it's the hosted version and who reads the notes", async () => {
    expect(await call("hello")).toMatchObject({ hosted: true, cloud: "OpenAI" });
  });

  it("opens with the emailed link, once, and only with the verifier of the phone that asked", async () => {
    const { verifier } = data(await call("sendSignInEmail", ` ${newEmail()} `));
    const { verifier: another } = data(await call("sendSignInEmail", newEmail()));
    const code = new URL(supabase.mail[0].link).searchParams.get("code")!;
    expect(supabase.mail[0].link).toMatch(/^tuitionsetu:\/\/auth\?code=/);

    expect(await call("signInWithLink", code, another)).toMatchObject({ ok: false, error: { message: expect.stringContaining("on the device you asked from") } });
    expect(await call("signInWithLink", code, "")).toMatchObject({ ok: false });
    carry(data(await call("signInWithLink", code, verifier)));
    expect((await raw("me", [])).status).toBe(409);
    expect(await call("signInWithLink", code, verifier)).toMatchObject({ ok: false });
  });

  it("opens with the code, if the email shows one, and explains a wrong one", async () => {
    const email = newEmail();
    await call("sendSignInEmail", email);
    const { code } = supabase.mail[0];
    expect(await call("signInWithCode", email, code === "111111" ? "222222" : "111111")).toMatchObject({ ok: false, error: { message: expect.stringContaining("That code didn't work") } });
    carry(data(await call("signInWithCode", email, code)));
    expect((await raw("me", [])).status).toBe(409);
  });

  it.each([
    ["over_email_send_rate_limit", "Too many sign-in emails"],
    ["over_request_rate_limit", "Too many tries"],
    ["email_address_not_authorized", "can't email this address yet"],
    ["email_address_invalid", "doesn't look right"],
  ])("explains %s", async (code, words) => {
    supabase.state.refuse = code;
    expect(await call("sendSignInEmail", newEmail())).toMatchObject({ ok: false, error: { message: expect.stringContaining(words) } });
  });

  it("keeps the email address out of the error when Supabase refuses for another reason", async () => {
    supabase.state.refuse = "unexpected_failure";
    const email = newEmail();
    const error = await raw("sendSignInEmail", [email]).catch((e: Error) => e);
    expect(String(error)).toContain("unexpected_failure");
    expect(String(error)).not.toContain(email);
  });

  it("asks nothing of Supabase for what isn't an email address", async () => {
    for (const bad of ["", "mita", 5, null]) expect(await call("sendSignInEmail", bad as string)).toMatchObject({ ok: false });
    expect(supabase.mail).toEqual([]);
  });
});

describe("making a workspace", () => {
  it("makes one, its owner and the privacy record, and a second try doesn't make another", async () => {
    await phoneSignIn();
    expect(await call("createWorkspace", { ...workspace, privacyAccepted: false as unknown as true })).toMatchObject({ ok: false });
    expect(await call("createWorkspace", workspace)).toEqual({ ok: true, data: null });
    expect(await call("createWorkspace", workspace)).toEqual({ ok: true, data: null });
    expect(await call("me")).toMatchObject({ role: "owner", workspace: "Mita's Tuition", displayName: "Mita Sarkar", signature: "Mita Ma'am", tone: "warm", reportDay: 6, defaultLanguage: "bn", subjects: ["Maths"], includeFeeReminders: true });

    const { sub } = await app.signedInUser();
    const rows = await admin`select a.action from public.members m join public.audit_events a on a.workspace_id = m.workspace_id where m.user_id = ${sub}`;
    expect(rows.map((r) => r.action)).toEqual(["privacy_accepted"]);
  });

  it("loads the sample students once, and keeps them from everyone else", async () => {
    await phoneSignIn();
    await call("createWorkspace", workspace);
    await call("loadSampleStudents");
    await call("loadSampleStudents");
    const mine = await call("today");
    expect(mine.students).toHaveLength(6);
    expect(mine.ai).toMatchObject({ cloud: "OpenAI" });

    await phoneSignIn();
    await call("createWorkspace", workspace);
    expect((await call("today")).students).toEqual([]);
    expect(await call("student", mine.students[0].id)).toBeNull();
  });

  it("deletes everything only when the workspace's name is typed", async () => {
    await phoneSignIn();
    await call("createWorkspace", workspace);
    await call("loadSampleStudents");
    const { workspaceId } = await app.requireMember();
    expect(await call("deleteEverything", "something else")).toMatchObject({ ok: false });
    expect((await call("today")).students).toHaveLength(6);
    expect(await call("deleteEverything", "Mita's Tuition")).toEqual({ ok: true, data: { deleted: true } });
    expect((await raw("me", [])).status).toBe(409);
    expect(await admin`select id from public.students where workspace_id = ${workspaceId}`).toHaveLength(0);
  });
});

describe("staying signed in", () => {
  it("answers 401 when the hour is up, to actions too, and carries on after a refresh", async () => {
    supabase.state.sessionSeconds = -10;
    const old = await phoneSignIn();
    expect((await raw("me", [])).status).toBe(401);
    expect((await raw("saveNote", [{ text: "Riya 14/20", batch: null }])).status).toBe(401);

    supabase.state.sessionSeconds = 3600;
    carry(await call("refreshSession", old.refreshToken));
    expect((await raw("me", [])).status).toBe(409);
    expect((await raw("refreshSession", [old.refreshToken])).status).toBe(401);
  });

  it.each(["logout", "logoutEverywhere"])("%s ends the session at Supabase", async (op) => {
    const session = await phoneSignIn();
    expect((await raw(op, [])).status).toBe(200);
    expect((await raw("refreshSession", [session.refreshToken])).status).toBe(401);
  });

  it("takes only tokens Supabase signed for a person", async () => {
    const user = { id: randomUUID(), email: newEmail() };
    const stranger = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey;
    for (const token of ["nonsense", supabase.accessToken(user, {}, stranger), supabase.accessToken(user, { role: "anon" }), supabase.accessToken(user, { role: "service_role" })]) {
      carry({ token, refreshToken: "" });
      expect((await raw("me", [])).status).toBe(401);
    }
    carry({ token: supabase.accessToken(user), refreshToken: "" });
    expect((await raw("me", [])).status).toBe(409);
  });
});

describe("requireMember (hosted)", () => {
  const rejection = (minRole?: "owner" | "teacher") => app.requireMember(minRole).then(() => "allowed", (e: { code?: string }) => e.code);

  it("rejects no session, no workspace, a role below the minimum and a removed member", async () => {
    expect(await rejection()).toBe("unauthenticated");
    await phoneSignIn();
    expect(await rejection()).toBe("no_workspace");
    await call("createWorkspace", workspace);
    const ctx = await app.requireMember("owner");
    expect(ctx).toMatchObject({ role: "owner", claims: { sub: ctx.userId, role: "authenticated" } });

    // The database lets only an owner change a role, and never the last owner's.
    const asha = randomUUID();
    await admin`insert into public.members (id, created_at, updated_at, workspace_id, user_id, display_name, signature, role) values (${randomUUID()}, now(), now(), ${ctx.workspaceId}, ${asha}, 'Asha', 'Asha', 'owner')`;
    const change = (set: Record<string, string>) =>
      admin.begin(async (tx) => {
        await tx`select set_config('request.jwt.claims', ${JSON.stringify({ sub: asha, role: "authenticated" })}, true)`;
        await tx`update public.members set ${tx(set)} where id = ${ctx.memberId}`;
      });
    await change({ role: "assistant" });
    expect(await rejection("teacher")).toBe("forbidden");
    expect(await rejection()).toBe("allowed");
    await change({ status: "removed" });
    expect(await rejection()).toBe("no_workspace");
  });
});

describe("signing in in a browser", () => {
  const landsOn = (run: Promise<unknown>) => run.then(() => null, (e: { digest?: string }) => e.digest?.split(";")[2]);
  const visit = (path: string, headers: Record<string, string> = {}) =>
    app.proxy(new NextRequest(`http://localhost:3000${path}`, { headers: { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "), ...headers } }));
  const askForEmail = async () => app.sendSignInEmail(await app.browserAuth(), newEmail(), "http://localhost:3000/auth/callback");
  const openLink = () => landsOn(app.callback(new NextRequest(supabase.mail.at(-1)!.link)));

  it("opens with the emailed link in the browser that asked, and nowhere else", async () => {
    await askForEmail();
    const mine = jar;
    jar = new Map();
    expect(await openLink()).toBe("/login?link=failed");
    jar = mine;
    expect(await openLink()).toBe("/");
    expect(await app.signedInUser()).toMatchObject({ role: "authenticated" });
    expect(await landsOn(app.callback(new NextRequest("http://localhost:3000/auth/callback?error=access_denied")))).toBe("/login?link=failed");
  });

  it("sends signed-out visitors to sign in, except to public pages and with a note in hand", async () => {
    const away = async (path: string, headers?: Record<string, string>) => (await visit(path, headers)).headers.get("location");
    expect(await away("/")).toBe("http://localhost:3000/login");
    expect(await away("/students")).toBe("http://localhost:3000/login");
    for (const path of ["/login", "/privacy", "/auth/callback?code=x"]) expect(await away(path)).toBeNull();
    expect(await away("/capture", { "next-action": "abc" })).toBeNull();
    expect((await visit("/api/backup")).status).toBe(401);
  });

  it("renews a session that has run out, for the page and the browser", async () => {
    supabase.state.sessionSeconds = -10;
    await askForEmail();
    await openLink();
    supabase.state.sessionSeconds = 3600;
    const response = await visit("/");
    expect(response.headers.get("location")).toBeNull();
    const cookie = response.headers.getSetCookie().find((c) => c.includes("auth-token"))!;
    expect(cookie).toMatch(/HttpOnly/i);
    expect(response.headers.get("cache-control")).toContain("no-store");

    jar = new Map((response as NextResponse).cookies.getAll().map((c) => [c.name, c.value]));
    expect(await app.signedInUser()).toMatchObject({ role: "authenticated" });
  });

  it("forgets the browser's session on signing out", async () => {
    await askForEmail();
    await openLink();
    await app.endHostedSession("local");
    await expect(app.signedInUser()).rejects.toMatchObject({ code: "unauthenticated" });
    expect((await visit("/")).headers.get("location")).toBe("http://localhost:3000/login");
  });
});

it("has no hosted sessions in local mode, whatever keys are set", async () => {
  app.env.APP_MODE = "local";
  try {
    expect((await raw("sendSignInEmail", [newEmail()])).status).toBe(401);
    await expect(app.browserAuth()).rejects.toMatchObject({ code: "unauthenticated" });
    expect(supabase.mail).toEqual([]);
  } finally {
    app.env.APP_MODE = "hosted";
  }
});
