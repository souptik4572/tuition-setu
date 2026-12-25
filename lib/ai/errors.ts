import * as anthropic from "@anthropic-ai/sdk";
import * as openai from "openai";

export type AiErrorCode =
  | "timeout"
  | "invalid_json"
  | "schema_mismatch"
  | "provider_unreachable"
  | "model_missing"
  | "quota"
  | "cancelled"
  | "provider_error";

/** A failed model call. Only `code` is logged (`ai_runs.error_code`); messages may name a model, never note text. */
export class AiError extends Error {
  constructor(
    public readonly code: AiErrorCode,
    message?: string,
    options?: { cause?: unknown },
  ) {
    super(message ?? code, options);
    this.name = "AiError";
  }
}

type Failure = { name?: string; message?: string; status?: number; status_code?: number; cause?: { code?: string } };

/** Maps what the ollama, openai and anthropic clients throw onto the codes the UI understands (§4.3, F2). */
export function toAiError(error: unknown): AiError {
  if (error instanceof AiError) return error;
  const e = (typeof error === "object" && error !== null ? error : {}) as Failure;
  const status = e.status ?? e.status_code;
  const wrap = (code: AiErrorCode) => new AiError(code, e.message, { cause: error });

  // The openai and anthropic classes all have name "Error", so they're told apart with instanceof (timeout first: it's a subclass).
  const is = (kind: "APIConnectionTimeoutError" | "APIUserAbortError" | "APIConnectionError") => error instanceof openai[kind] || error instanceof anthropic[kind];
  if (e.name === "TimeoutError" || is("APIConnectionTimeoutError")) return wrap("timeout");
  if (e.name === "AbortError" || is("APIUserAbortError")) return wrap("cancelled");
  // Node's fetch says "fetch failed" when it can't connect and "terminated" when the engine goes away mid-reply.
  if (is("APIConnectionError") || (e.name === "TypeError" && /fetch failed|terminated/i.test(e.message ?? ""))) return wrap("provider_unreachable");
  // A refused API key is like an engine that's off: nothing can be read until it's fixed on the laptop, and then notes are read by themselves.
  if (status === 401) return wrap("provider_unreachable");
  if (status === 404) return wrap("model_missing");
  if (status === 429) return wrap("quota");
  if (e.name === "SyntaxError") return wrap("invalid_json");
  if (e.name === "ZodError") return wrap("schema_mismatch");
  return wrap("provider_error");
}
