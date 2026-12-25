import { eq, sql, type SQL } from "drizzle-orm";
import type { SignedInUser } from "@/lib/auth/hosted";
import type { NewWorkspace, WorkspaceSettingsData } from "@/lib/schemas/settings";
import { withDb } from "../client";
import { members, workspaces } from "../schema";
import type { DbCtx } from "../types";
import { asUser, BEFORE_SIGN_IN } from "./scope";

export type Workspace = typeof workspaces.$inferSelect;

export type NewOwner = {
  userId: string;
  displayName: string;
  signature: string;
  pinHash?: string;
  pinSalt?: string;
  pinKind?: "pin" | "passphrase";
};

/** Local setup gate: `/setup` is open only while this is false (§3 Stage B). */
export async function hasWorkspace(): Promise<boolean> {
  return withDb(BEFORE_SIGN_IN, async (db) => (await db.select({ id: workspaces.id }).from(workspaces).limit(1)).length > 0);
}

/** Local setup (B2–B3): the workspace and its owner in one transaction. Hosted mode uses `createHostedWorkspace`. */
export async function createWorkspaceWithOwner(settings: WorkspaceSettingsData, owner: NewOwner) {
  return withDb(BEFORE_SIGN_IN, async (db) => {
    const [workspace] = await db
      .insert(workspaces)
      .values({
        name: settings.name,
        subjectsJson: settings.subjects,
        defaultLanguage: settings.defaultLanguage,
        tone: settings.tone,
        reportDay: settings.reportDay,
        timezone: settings.timezone,
        includeFeeReminders: settings.includeFeeReminders,
        deletePhotosAfterConfirm: settings.deletePhotosAfterConfirm,
      })
      .returning({ id: workspaces.id });
    const [member] = await db
      .insert(members)
      .values({ ...owner, workspaceId: workspace.id, role: "owner" })
      .returning({ id: members.id });
    return { workspaceId: workspace.id, memberId: member.id };
  });
}

/** Hosted: a database function makes the workspace and its owner, and records that the privacy notice was accepted (§19.4). */
export async function createHostedWorkspace(user: SignedInUser, w: NewWorkspace): Promise<void> {
  await withDb(asUser(user), async (db) => {
    // Postgres only, so it isn't on the shared SQLite type.
    const [{ id }] = await (db as unknown as { execute: (query: SQL) => Promise<{ id: string }[]> }).execute(
      sql`select private.create_workspace(${w.name}, ${w.timezone}, ${w.defaultLanguage}, ${w.tone}, ${w.reportDay}, ${w.displayName}, ${w.signature}, ${new Date().toISOString()}) as id`,
    );
    await db.update(workspaces).set({ subjectsJson: w.subjects, includeFeeReminders: w.includeFeeReminders }).where(eq(workspaces.id, id));
  });
}

/** Everything in it goes too: members, students, notes, scores, messages and sessions all cascade. */
export async function deleteWorkspace(ctx: DbCtx): Promise<void> {
  await withDb(ctx, (db) => db.delete(workspaces).where(eq(workspaces.id, ctx.workspaceId)));
}

export async function getWorkspace(ctx: DbCtx): Promise<Workspace | null> {
  return withDb(ctx, async (db) => (await db.select().from(workspaces).where(eq(workspaces.id, ctx.workspaceId)))[0] ?? null);
}

export async function updateWorkspace(ctx: DbCtx, patch: Partial<Omit<typeof workspaces.$inferInsert, "id" | "createdAt" | "updatedAt">>) {
  return withDb(ctx, async (db) => (await db.update(workspaces).set(patch).where(eq(workspaces.id, ctx.workspaceId)).returning())[0] ?? null);
}
