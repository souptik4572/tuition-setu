import "server-only";
import { modelFor } from "@/lib/ai";
import type { Ctx } from "@/lib/auth/types";
import { getMember } from "@/lib/db/queries/members";
import { getWorkspace } from "@/lib/db/queries/workspaces";
import { env } from "@/lib/env";

/** The workspace's settings, and the AI name and avatar for the app shell. */
export async function loadShell(ctx: Ctx) {
  const [workspace, member] = await Promise.all([getWorkspace(ctx), getMember(ctx, ctx.memberId)]);
  return { workspace: workspace!, member, shell: { aiName: env.APP_MODE === "hosted" ? env.AI_PROVIDER_NAME! : modelFor("draft", workspace!.aiConfigJson), userName: member?.displayName } };
}
