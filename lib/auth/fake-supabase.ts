import { generateKeyPairSync, randomBytes, randomInt, randomUUID, sign, type KeyObject } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

// For tests: the few parts of Supabase Auth the app calls, and of Resend. Emails are kept in `mail` instead of sent.

type Mail = { email: string; code: string; from: string; subject: string; html: string };
type FakeSession = { user: { id: string; email: string }; refreshToken: string };

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

export async function startFakeSupabase(port = 0) {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const kid = randomUUID();
  const users = new Map<string, { id: string; email: string }>();
  const codes = new Map<string, string>();
  const mail: Mail[] = [];
  let sessions: FakeSession[] = [];
  const state = { sessionSeconds: 3600, refuse: null as string | null, refuseEmail: null as { statusCode: number; name: string; message: string } | null, codeLength: 6 };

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

  type Answer = [status: number, body: object | null];
  const refuse = (status: number, code: string): Answer => [status, { code, message: `refused: ${code}` }];
  const answer = (path: string, body: Record<string, string>, token?: string): Answer => {
    if (path === "/.well-known/jwks.json") return [200, { keys: [{ ...publicKey.export({ format: "jwk" }), kid, alg: "ES256", use: "sig", key_ops: ["verify"] }] }];
    if (path === "/admin/generate_link") {
      if (token !== "secret") return refuse(401, "no_authorization");
      if (state.refuse) return refuse(state.refuse.startsWith("over_") ? 429 : 400, state.refuse);
      const user = users.get(body.email) ?? { id: randomUUID(), email: body.email };
      users.set(body.email, user);
      codes.set(body.email, String(randomInt(10 ** (state.codeLength - 1), 10 ** state.codeLength)));
      return [200, { ...user, email_otp: codes.get(body.email), verification_type: body.type }];
    }
    if (path === "/emails") {
      if (state.refuseEmail) return [state.refuseEmail.statusCode, state.refuseEmail];
      mail.push({ email: body.to, code: body.subject.replace(/\D/g, ""), from: body.from, subject: body.subject, html: body.html });
      return [200, { id: randomUUID() }];
    }
    if (path === "/verify") {
      if (!body.token || codes.get(body.email) !== body.token) return refuse(403, "otp_expired");
      codes.delete(body.email);
      return [200, sessionFor(users.get(body.email)!)];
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
    const [status, body] = answer(url.pathname.replace("/auth/v1", ""), text ? JSON.parse(text) : {}, request.headers.authorization?.slice("Bearer ".length));
    response.writeHead(status, { "content-type": "application/json", "x-supabase-api-version": "2024-01-01" });
    response.end(body && JSON.stringify(body));
  });
  await new Promise<void>((ready) => server.listen(port, "127.0.0.1", ready));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, mail, state, accessToken, stop: () => new Promise((done) => server.close(done)) };
}
