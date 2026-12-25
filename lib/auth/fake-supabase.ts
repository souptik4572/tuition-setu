import { createHash, generateKeyPairSync, randomBytes, randomInt, randomUUID, sign, type KeyObject } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

// For tests: the few parts of Supabase Auth the app calls. Emails are kept in `mail` instead of sent.

type Mail = { email: string; code: string; link: string; challenge: string | null };
type FakeSession = { user: { id: string; email: string }; refreshToken: string };

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

export async function startFakeSupabase(port = 0) {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const kid = randomUUID();
  const users = new Map<string, { id: string; email: string }>();
  const mail: Mail[] = [];
  let sessions: FakeSession[] = [];
  const state = { sessionSeconds: 3600, refuse: null as string | null };

  const accessToken = (user: { id: string; email: string }, claims: object = {}, key: KeyObject = privateKey) => {
    const now = Math.floor(Date.now() / 1000);
    const body = `${encode({ alg: "ES256", kid, typ: "JWT" })}.${encode({ sub: user.id, email: user.email, role: "authenticated", aud: "authenticated", iat: now, exp: now + state.sessionSeconds, ...claims })}`;
    return `${body}.${sign("sha256", Buffer.from(body), { key, dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
  };
  const sessionFor = (user: FakeSession["user"]) => {
    const refreshToken = randomBytes(9).toString("base64url");
    sessions.push({ user, refreshToken });
    return { access_token: accessToken(user), token_type: "bearer", expires_in: state.sessionSeconds, expires_at: Math.floor(Date.now() / 1000) + state.sessionSeconds, refresh_token: refreshToken, user: { ...user, aud: "authenticated", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() } };
  };
  const takeMail = (found: (m: Mail) => boolean) => {
    const at = mail.findIndex(found);
    return at < 0 ? undefined : mail.splice(at, 1)[0];
  };

  type Answer = [status: number, body: object | null];
  const refuse = (status: number, code: string): Answer => [status, { code, message: `refused: ${code}` }];
  const answer = (path: string, query: URLSearchParams, body: Record<string, string>, token?: string): Answer => {
    if (path === "/.well-known/jwks.json") return [200, { keys: [{ ...publicKey.export({ format: "jwk" }), kid, alg: "ES256", use: "sig", key_ops: ["verify"] }] }];
    if (path === "/otp") {
      if (state.refuse) return refuse(state.refuse.startsWith("over_") ? 429 : 400, state.refuse);
      const user = users.get(body.email) ?? { id: randomUUID(), email: body.email };
      users.set(body.email, user);
      const link = new URL(query.get("redirect_to")!);
      link.searchParams.set("code", randomUUID());
      takeMail((m) => m.email === body.email);
      mail.push({ email: body.email, code: String(randomInt(100_000, 1_000_000)), link: link.href, challenge: body.code_challenge ?? null });
      return [200, {}];
    }
    if (path === "/verify") {
      const found = takeMail((m) => m.email === body.email && m.code === body.token);
      return found ? [200, sessionFor(users.get(found.email)!)] : refuse(403, "otp_expired");
    }
    if (path === "/token" && query.get("grant_type") === "pkce") {
      const found = mail.find((m) => new URL(m.link).searchParams.get("code") === body.auth_code);
      if (!found) return refuse(404, "flow_state_not_found");
      if (createHash("sha256").update(body.code_verifier).digest("base64url") !== found.challenge) return refuse(400, "bad_code_verifier");
      takeMail((m) => m === found);
      return [200, sessionFor(users.get(found.email)!)];
    }
    if (path === "/token") {
      const found = sessions.find((s) => s.refreshToken === body.refresh_token);
      if (!found) return refuse(400, "refresh_token_not_found");
      sessions = sessions.filter((s) => s !== found);
      return [200, sessionFor(found.user)];
    }
    if (path === "/logout") {
      const { sub } = JSON.parse(Buffer.from(token!.split(".")[1], "base64url").toString()) as { sub: string };
      // The real one ends a single session for "local"; every test user here has one at most.
      sessions = sessions.filter((s) => s.user.id !== sub);
      return [204, null];
    }
    return [404, {}];
  };

  const server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) text += chunk;
    const url = new URL(request.url!, "http://fake");
    const [status, body] = answer(url.pathname.replace("/auth/v1", ""), url.searchParams, text ? JSON.parse(text) : {}, request.headers.authorization?.slice("Bearer ".length));
    response.writeHead(status, { "content-type": "application/json", "x-supabase-api-version": "2024-01-01" });
    response.end(body && JSON.stringify(body));
  });
  await new Promise<void>((ready) => server.listen(port, "127.0.0.1", ready));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, mail, state, accessToken, stop: () => new Promise((done) => server.close(done)) };
}
