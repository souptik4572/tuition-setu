import { requireMember } from "@/lib/auth/require-member";
import { AuthError } from "@/lib/auth/types";
import { databaseCopy } from "@/lib/db/client";
import { updateWorkspace } from "@/lib/db/queries/workspaces";
import { env } from "@/lib/env";

/** A copy of the database file (§7.2). To restore it, put it back at DATABASE_PATH with TuitionSetu stopped. */
export async function GET() {
  if (env.APP_MODE === "hosted") return Response.json({ error: "not_found" }, { status: 404 });
  try {
    const ctx = await requireMember("owner");
    await updateWorkspace(ctx, { lastBackupAt: new Date().toISOString() });
    return new Response(new Uint8Array(await databaseCopy()), { headers: { "content-type": "application/vnd.sqlite3", "content-disposition": 'attachment; filename="tuition-setu.db"', "cache-control": "no-store" } });
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ error: error.code }, { status: error.code === "forbidden" ? 403 : 401 });
    throw error;
  }
}
