import { AuthError } from "@/lib/auth/types";
import { ops } from "../ops";

// The phone tells 409 from 401: signed in, but there's no workspace to show yet.
const STATUS = { unauthenticated: 401, forbidden: 403, no_workspace: 409 };

/** The phone app's one door: POST the arguments as a JSON array, get the result as JSON (lib/mobile/contract.ts). */
export async function POST(request: Request, { params }: RouteContext<"/api/mobile/[op]">) {
  // Browsers send Origin with a POST and the app doesn't, so no web page can use a signed-in browser's cookie here.
  if (request.headers.has("origin")) return Response.json({ error: "forbidden" }, { status: 403 });

  const { op } = await params;
  if (!Object.hasOwn(ops, op)) return Response.json({ error: "not_found" }, { status: 404 });
  const args: unknown = await request.json().catch(() => null);
  if (!Array.isArray(args)) return Response.json({ error: "invalid" }, { status: 400 });

  try {
    const run = ops[op as keyof typeof ops] as (...args: unknown[]) => Promise<unknown>;
    const result = await run(...args);
    // An action says so in its result, but the phone goes by the status, to renew its session and ask again.
    const signedOut = (result as { error?: { code?: string } } | null)?.error?.code === "unauthenticated";
    return Response.json(result, { status: signedOut ? 401 : 200 });
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ error: error.code }, { status: STATUS[error.code] });
    throw error;
  }
}
