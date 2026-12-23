import "server-only";
import { headers } from "next/headers";
import { hashPin, verifyPin } from "@/lib/auth/local/pin";
import { clientIp, pauseLeft, recordFailure, recordSuccess } from "@/lib/auth/local/rate-limit";
import type { ActionResult } from "@/lib/auth/types";
import { withDb } from "@/lib/db/client";
import { getLocalOwner } from "@/lib/db/queries/members";
import { BEFORE_SIGN_IN } from "@/lib/db/queries/scope";
import { createWorkspaceWithOwner, hasWorkspace } from "@/lib/db/queries/workspaces";
import { loadSampleData } from "@/lib/db/sample-data";
import { env } from "@/lib/env";
import { Secret, validateSecret } from "@/lib/schemas/secret";
import { SetupProfile, WorkspaceSettings } from "@/lib/schemas/settings";

export type MemberIds = { workspaceId: string; memberId: string };

// The pause is sent as time left, not a clock time, so the countdown is right even when the
// phone's clock disagrees with the laptop's.
export type LoginResult = { ok: false; triesLeft: number } | { ok: false; lockedForMs: number };

/** Stage C. While this client is paused, the PIN isn't even checked (§9.1). Null when nothing is set up yet. */
export async function checkSecret(value: string): Promise<{ ok: true; member: MemberIds } | LoginResult | null> {
  const ip = clientIp(await headers());
  const paused = pauseLeft(ip);
  if (paused) return { ok: false, lockedForMs: paused };

  const owner = await getLocalOwner();
  if (!owner) return null;

  const secret = { kind: owner.pinKind ?? "pin", value: typeof value === "string" ? value.slice(0, 200) : "" };
  const ok = owner.pinHash !== null && owner.pinSalt !== null && (await verifyPin(secret, owner.pinHash, owner.pinSalt));
  if (!ok) {
    const failure = recordFailure(ip);
    return failure.pauseMs ? { ok: false, lockedForMs: failure.pauseMs } : { ok: false, triesLeft: failure.triesLeft };
  }

  recordSuccess(ip);
  return { ok: true, member: { workspaceId: owner.workspaceId, memberId: owner.id } };
}

/** B2–B3 (§7.1). Open only while no workspace exists; it creates the one workspace and its owner. Null when one exists. */
export async function setUp(profile: SetupProfile, secret: Secret): Promise<ActionResult<MemberIds | null>> {
  const p = SetupProfile.safeParse(profile);
  const s = Secret.safeParse(secret);
  if (!p.success || !s.success || validateSecret(s.data)) {
    return { ok: false, error: { code: "invalid", message: "Something here isn't filled in the way it should be. Check each step and try again." } };
  }
  if (await hasWorkspace()) return { ok: true, data: null };

  // Hashing takes a moment, so it happens before the transaction, which holds the database.
  const { hash, salt } = await hashPin(s.data);
  const { displayName, signature, ...settings } = p.data;
  const created = await withDb(BEFORE_SIGN_IN, async () => {
    // Checked again inside the transaction, so two tabs finishing at once can't make two workspaces.
    if (await hasWorkspace()) return null;
    const ids = await createWorkspaceWithOwner(WorkspaceSettings.parse({ ...settings, name: displayName }), {
      userId: crypto.randomUUID(),
      displayName,
      signature,
      pinHash: hash,
      pinSalt: salt,
      pinKind: s.data.kind,
    });
    if (env.SEED_SAMPLE) await loadSampleData({ ...ids, system: true });
    return ids;
  });
  return { ok: true, data: created };
}
