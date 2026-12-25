import "server-only";
import { z } from "zod";
import { asMember } from "@/lib/auth/require-member";
import type { ActionResult } from "@/lib/auth/types";
import { forgetDeleted } from "@/lib/db/client";
import { updateMemberProfile } from "@/lib/db/queries/members";
import { deleteWorkspace, getWorkspace, updateWorkspace } from "@/lib/db/queries/workspaces";
import { env } from "@/lib/env";
import { SetupProfile, WorkspaceSettings } from "@/lib/schemas/settings";
import { checkSecret, type LoginResult } from "./auth";

const OWNER = "Only the owner can change these settings.";
const invalid = (error: z.ZodError) => ({ ok: false as const, error: { code: "invalid" as const, message: error.issues[0].message } });

const SettingKey = z.enum(["tone", "reportDay", "includeFeeReminders", "defaultLanguage", "subjects"]);
export type SettingKey = z.infer<typeof SettingKey>;

/** One setting at a time. Checked against its own field: WorkspaceSettings.partial() would fill in every default. */
export async function updateSetting(key: SettingKey, value: unknown): Promise<ActionResult<null>> {
  return asMember("owner", OWNER, async (ctx) => {
    const k = SettingKey.safeParse(key);
    if (!k.success) return invalid(k.error);
    const v = WorkspaceSettings.shape[k.data].safeParse(value);
    if (!v.success) return invalid(v.error);
    await updateWorkspace(ctx, { [k.data === "subjects" ? "subjectsJson" : k.data]: v.data });
    return { ok: true, data: null };
  });
}

export async function updateProfile(profile: { displayName: string; signature: string }): Promise<ActionResult<null>> {
  return asMember("assistant", "", async (ctx) => {
    const p = SetupProfile.pick({ displayName: true, signature: true }).safeParse(profile);
    if (!p.success) return invalid(p.error);
    await updateMemberProfile(ctx, p.data);
    return { ok: true, data: null };
  });
}

/** B4 offers quality mode on laptops with more than 12 GB of RAM (§3 B4). */
export async function setQualityMode(on: boolean): Promise<ActionResult<null>> {
  return asMember("owner", OWNER, async (ctx) => {
    const workspace = await getWorkspace(ctx);
    await updateWorkspace(ctx, { aiConfigJson: { ...workspace?.aiConfigJson, qualityMode: on === true } });
    return { ok: true, data: null };
  });
}

/** "Delete everything": the PIN is asked again, with the same limits as signing in. Hosted has no PIN, so the workspace's name is. Setup opens afterwards. */
export async function deleteEverything(secret: string): Promise<ActionResult<{ deleted: true } | LoginResult>> {
  return asMember("owner", OWNER, async (ctx): Promise<ActionResult<{ deleted: true } | LoginResult>> => {
    if (env.APP_MODE === "hosted") {
      if (secret !== (await getWorkspace(ctx))?.name) return { ok: false, error: { code: "invalid", message: "That isn't your workspace's name. Nothing was deleted." } };
      await deleteWorkspace(ctx);
      return { ok: true, data: { deleted: true } };
    }
    const checked = await checkSecret(secret);
    if (checked && !checked.ok) return { ok: true, data: checked };
    await deleteWorkspace(ctx);
    await forgetDeleted();
    return { ok: true, data: { deleted: true } };
  });
}
