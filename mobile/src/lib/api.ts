import * as SecureStore from "expo-secure-store";
import { fetch as streamingFetch } from "expo/fetch";
import { useSyncExternalStore } from "react";
import type { MobileApi } from "@/lib/mobile/contract";
import { getPref } from "./prefs";

export type FailureKind = "unreachable" | "signed_out" | "server";
export class Failure extends Error {
  constructor(public kind: FailureKind) {
    super(kind);
  }
}

const TOKEN = "session-token";
let token: string | null = null;
const listeners = new Set<() => void>();

export async function loadToken(): Promise<void> {
  token = await SecureStore.getItemAsync(TOKEN).catch(() => null);
}
export async function setToken(value: string | null): Promise<void> {
  if (value) await SecureStore.setItemAsync(TOKEN, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  else await SecureStore.deleteItemAsync(TOKEN);
  token = value;
  listeners.forEach((l) => l());
}
export const useSignedIn = () =>
  useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => token !== null,
  );

// Two models can take minutes on an old laptop; everything else answers from the database.
const SLOW: Partial<Record<keyof MobileApi, number>> = { transcribePhoto: 200_000, aiCheck: 260_000 };

const authorization = (): Record<string, string> => (token ? { authorization: `Bearer ${token}` } : {});

/** One call to the laptop. Throws a Failure when it can't answer; a refusal it explains comes back as an ActionResult. */
export async function call<K extends keyof MobileApi>(op: K, ...args: Parameters<MobileApi[K]>): Promise<Awaited<ReturnType<MobileApi[K]>>> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), SLOW[op] ?? 15_000);
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(`${getPref("server")}/api/mobile/${op}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...authorization() },
      body: JSON.stringify(args),
      credentials: "omit",
      signal: abort.signal,
    });
    body = await response.json();
  } catch {
    throw new Failure("unreachable");
  } finally {
    clearTimeout(timer);
  }
  if (response.status === 401 || (body as { error?: { code?: string } } | null)?.error?.code === "unauthenticated") {
    await setToken(null);
    throw new Failure("signed_out");
  }
  if (!response.ok) throw new Failure("server");
  return body as Awaited<ReturnType<MobileApi[K]>>;
}

/** Reads a failed note again; the laptop answers at once and reads in the background. */
export async function retryNote(id: string, alternate: boolean): Promise<void> {
  const response = await fetch(`${getPref("server")}/api/notes/${id}/process`, {
    method: "POST",
    headers: { "content-type": "application/json", ...authorization() },
    body: JSON.stringify({ alternate }),
    credentials: "omit",
  }).catch(() => null);
  if (!response) throw new Failure("unreachable");
  if (!response.ok && response.status !== 409) throw new Failure("server");
}

export type RewriteStyle = "shorter" | "warmer" | "formal";

/** Writes one message, giving each piece as it arrives. Resolves to null, or why it couldn't. */
export async function writeMessage(p: { cycleId: string; studentId: string; style?: RewriteStyle }, signal: AbortSignal, onText: (text: string) => void): Promise<string | null> {
  const { cycleId, studentId, style } = p;
  const response = await streamingFetch(`${getPref("server")}/api/drafts/generate`, {
    method: "POST",
    headers: { "content-type": "application/json", ...authorization() },
    body: JSON.stringify({ cycleId, studentId, style }),
    credentials: "omit",
    signal,
  });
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
