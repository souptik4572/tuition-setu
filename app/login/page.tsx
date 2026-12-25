import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { cloudName } from "@/lib/ai";
import { clientIp, pauseLeft } from "@/lib/auth/local/rate-limit";
import { signedInUser } from "@/lib/auth/hosted";
import { requireMember } from "@/lib/auth/require-member";
import { getLocalOwner } from "@/lib/db/queries/members";
import { env } from "@/lib/env";
import { isLoopbackHost } from "@/lib/util/lan";
import { hostPlatform } from "@/lib/util/platform";
import { EmailSignIn } from "./email-sign-in";
import { LoginScreen } from "./login-screen";

export const metadata: Metadata = { title: "Sign in · TuitionSetu" };

/** Stage C (M1, F3; D-01, D-32); in hosted mode, signing in by email (H2, H3). */
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (env.APP_MODE === "hosted") {
    const { link } = await searchParams;
    // A signed-in person with no workspace belongs at "/" too, which sends them on to make one.
    if (await signedInUser().then(() => true, () => false)) redirect("/");
    return <EmailSignIn linkFailed={link === "failed"} />;
  }
  // better-sqlite3 answers synchronously, so without this Next would render the page once, at build time.
  await connection();
  const owner = await getLocalOwner();
  if (!owner) redirect("/setup");
  if (await requireMember().then(() => true, () => false)) redirect("/");

  const h = await headers();
  const onLaptop = isLoopbackHost(`http://${h.get("host") ?? ""}`);
  return (
    <LoginScreen
      cloud={cloudName()}
      firstName={owner.displayName.trim().split(/\s+/)[0]}
      kind={owner.pinKind ?? "pin"}
      lockedForMs={pauseLeft(clientIp(h))}
      reset={onLaptop ? hostPlatform() : null}
    />
  );
}
