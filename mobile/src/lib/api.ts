import * as SecureStore from "expo-secure-store";
import { fetch as streamingFetch } from "expo/fetch";
import { useSyncExternalStore } from "react";
import type { Hello, MobileApi, PhoneSession } from "@/lib/mobile/contract";
import { getPref, setPref } from "./prefs";

/** "signed_out" also covers having no workspace yet: either way another screen takes over. */
export type FailureKind = "unreachable" | "signed_out" | "server";
export class Failure extends Error {
  constructor(public kind: FailureKind) {
    super(kind);
  }
}

const TOKEN = "session-token";
const REFRESH_TOKEN = "refresh-token";
let token: string | null = null;
/** Hosted only: a session token lasts an hour there, and this gets the next one. */
let refreshToken: string | null = null;
let noWorkspace = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());

export async function loadToken(): Promise<void> {
  [token, refreshToken] = await Promise.all([TOKEN, REFRESH_TOKEN].map((key) => SecureStore.getItemAsync(key).catch(() => null)));
}
const store = (key: string, value: string | null) => (value ? SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }) : SecureStore.deleteItemAsync(key));
export async function setToken(value: string | null, refresh: string | null = null): Promise<void> {
  // The refresh token first: it's enough to stay signed in if the app is closed before the other is stored.
  await store(REFRESH_TOKEN, refresh);
  await store(TOKEN, value);
  token = value;
  refreshToken = refresh;
  if (!value) noWorkspace = false;
  changed();
}
export function setNoWorkspace(value: boolean): void {
  noWorkspace = value;
  changed();
}
const useStored = (read: () => boolean) =>
  useSyncExternalStore((onChange) => {
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  }, read);
export const useSignedIn = () => useStored(() => token !== null);
/** Signed in to the hosted version, with nowhere to put students yet. */
export const useNoWorkspace = () => useStored(() => noWorkspace);

// Two models can take minutes on an old laptop; everything else answers from the database.
const SLOW: Partial<Record<keyof MobileApi, number>> = { transcribePhoto: 200_000, aiCheck: 260_000 };

const authorization = (): Record<string, string> => (token ? { authorization: `Bearer ${token}` } : {});

async function post(op: keyof MobileApi, args: unknown[], headers: Record<string, string>): Promise<{ status: number; body: unknown }> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), SLOW[op] ?? 15_000);
  try {
    const response = await fetch(`${getPref("server")}/api/mobile/${op}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(args),
      credentials: "omit",
      signal: abort.signal,
    });
    return { status: response.status, body: await response.json() };
  } catch {
    throw new Failure("unreachable");
  } finally {
    clearTimeout(timer);
  }
}

let renewing: Promise<void> | null = null;
async function renew(): Promise<void> {
  const { status, body } = await post("refreshSession", [refreshToken], {});
  if (status === 401) return setToken(null);
  if (status !== 200) throw new Failure("server");
  const next = body as PhoneSession;
  await setToken(next.token, next.refreshToken);
}

/** Sends with the session. When the hosted one has run out, renews it once and sends again; a refresh token works once, so calls share it. */
async function withSession<R extends { status: number }>(send: (headers: Record<string, string>) => Promise<R>): Promise<R> {
  const used = token;
  const first = await send(authorization());
  if (first.status !== 401 || !refreshToken) return first;
  if (used === token) await (renewing ??= renew().finally(() => (renewing = null)));
  return token ? send(authorization()) : first;
}

/** One call to the server. Throws a Failure when it can't answer; a refusal it explains comes back as an ActionResult. */
export async function call<K extends keyof MobileApi>(op: K, ...args: Parameters<MobileApi[K]>): Promise<Awaited<ReturnType<MobileApi[K]>>> {
  const { status, body } = await withSession((headers) => post(op, args, headers));
  if (status === 401) {
    await setToken(null);
    throw new Failure("signed_out");
  }
  if (status === 409) {
    setNoWorkspace(true);
    throw new Failure("signed_out");
  }
  if (status !== 200) throw new Failure("server");
  return body as Awaited<ReturnType<MobileApi[K]>>;
}

/** What the server is, before signing in. Remembers which kind, since the words and the way in differ. */
export async function hello(): Promise<Hello> {
  const answer = await call("hello");
  setPref("hosted", answer.hosted);
  return answer;
}

/** Out of reach, the server can't end the session, but this phone still forgets it. */
export async function signOut(): Promise<void> {
  await call("logout").catch(() => null);
  await setToken(null);
}

/** Reads a failed note again; the server answers at once and reads in the background. */
export async function retryNote(id: string, alternate: boolean): Promise<void> {
  const response = await withSession((headers) =>
    fetch(`${getPref("server")}/api/notes/${id}/process`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify({ alternate }),
      credentials: "omit",
    }).catch(() => {
      throw new Failure("unreachable");
    }),
  );
  if (!response.ok && response.status !== 409) throw new Failure("server");
}

export type RewriteStyle = "shorter" | "warmer" | "formal";

/** Writes one message, giving each piece as it arrives. Resolves to null, or why it couldn't. */
export async function writeMessage(p: { cycleId: string; studentId: string; style?: RewriteStyle }, signal: AbortSignal, onText: (text: string) => void): Promise<string | null> {
  const { cycleId, studentId, style } = p;
  const response = await withSession((headers) =>
    streamingFetch(`${getPref("server")}/api/drafts/generate`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify({ cycleId, studentId, style }),
      credentials: "omit",
      signal,
    }),
  );
  if (response.status === 401) {
    await setToken(null);
    throw new Failure("signed_out");
  }
  if (!response.ok || !response.body) throw new Failure("server");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let error: string | null = null;
  for (let next = await reader.read(); !next.done; next = await reader.read()) {
    buffer += decoder.decode(next.value, { stream: true });
    for (let nl = buffer.indexOf("\n"); nl >= 0; nl = buffer.indexOf("\n")) {
      const event = JSON.parse(buffer.slice(0, nl)) as { type: string; text?: string; message?: string };
      buffer = buffer.slice(nl + 1);
      if (event.type === "token") onText(event.text ?? "");
      if (event.type === "error") error = event.message ?? "";
    }
  }
  return error;
}

export const backupRequest = () => ({ url: `${getPref("server")}/api/backup`, headers: authorization() });
