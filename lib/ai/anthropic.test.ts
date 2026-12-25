import { describe, expect, it } from "vitest";
import { ExtractionResult } from "@/lib/schemas/extraction";
import { z } from "zod";
import { AnthropicProvider } from "./anthropic";
import { toAiError } from "./errors";
import { readText } from "./provider";
import { fakeFetch, hang, json, type Route } from "./test-fetch";

const Score = z.object({ scored: z.number(), max: z.number().nullable() });
const opts = { task: "extract" as const, model: "claude-haiku-5-5", system: "Output JSON.", prompt: "Riya 14/20", schema: Score, temperature: 0, timeoutMs: 1_000 };
const draft = { task: "draft" as const, model: "claude-haiku-5-5", system: "s", prompt: "p", temperature: 0.4, timeoutMs: 1_000 };
const usage = { input_tokens: 50, output_tokens: 8 };
const message = (text: string, stop_reason = "end_turn") =>
  json({ id: "x", type: "message", role: "assistant", model: "m", content: [{ type: "thinking", thinking: "", signature: "s" }, { type: "text", text }], stop_reason, usage });
const using = (route: Route) => {
  const f = fakeFetch({ "/v1/messages": route });
  return { ...f, provider: new AnthropicProvider({ apiKey: "k", fetch: f.fetch }) };
};
const sse = (texts: string[], stop_reason: string) => {
  const events = [
    { type: "message_start", message: { id: "x", type: "message", role: "assistant", model: "m", content: [], stop_reason: null, usage: { input_tokens: 20, output_tokens: 1 } } },
    { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
    ...texts.map((text) => ({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text } })),
    { type: "content_block_stop", index: 0 },
    { type: "message_delta", delta: { stop_reason, stop_sequence: null }, usage: { output_tokens: 5 } },
    { type: "message_stop" },
  ];
  return new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(""), { headers: { "content-type": "text/event-stream" } });
};

describe("AnthropicProvider.generateObject", () => {
  it("asks for the schema, without the sampling settings and number limits the API rejects", async () => {
    const { provider, calls } = using(() => message('{"scored":14,"max":20}'));
    const result = await provider.generateObject(opts);
    expect(result.object).toEqual({ scored: 14, max: 20 });
    expect(result.usage).toMatchObject({ promptTokens: 50, completionTokens: 8 });
    expect(calls[0].body).toMatchObject({ system: "Output JSON.", output_config: { effort: "low", format: { type: "json_schema" } } });
    expect(calls[0].body).not.toHaveProperty("temperature");

    await provider.generateObject({ ...opts, schema: ExtractionResult }).catch(() => undefined);
    const { schema } = (calls[1].body.output_config as { format: { schema: unknown } }).format;
    expect(JSON.stringify(schema)).toContain("missed_count");
    expect(JSON.stringify(schema)).not.toMatch(/"(minimum|maximum)":/);
  });

  it("sends a photo as an image", async () => {
    const { provider, calls } = using(() => message('{"scored":14,"max":20}'));
    await provider.generateObject({ ...opts, images: ["abc"] });
    expect((calls[0].body.messages as { content: unknown[] }[])[0].content[0]).toEqual({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: "abc" } });
  });

  it("maps failures to the codes the apps explain", async () => {
    const code = async (route: Route, timeoutMs = 1_000) => toAiError(await using(route).provider.generateObject({ ...opts, timeoutMs }).catch((e) => e)).code;
    const failure = (status: number) => () => json({ type: "error", error: { type: "x", message: "no" } }, status);
    expect(await code(hang, 50)).toBe("timeout");
    expect(await code(() => Promise.reject(new TypeError("fetch failed")))).toBe("provider_unreachable");
    expect(await code(failure(401))).toBe("provider_unreachable");
    expect(await code(failure(404))).toBe("model_missing");
    expect(await code(failure(429))).toBe("quota");
    expect(await code(failure(529))).toBe("provider_error");
    expect(await code(() => message("", "refusal"))).toBe("invalid_json");
  });
});

describe("AnthropicProvider.streamText", () => {
  it("streams the text and reads the usage", async () => {
    const { provider, calls } = using(() => sse(["Riya ", "scored 14/20."], "end_turn"));
    const { stream, usage } = provider.streamText(draft);
    expect(await readText(stream)).toBe("Riya scored 14/20.");
    expect(await usage).toMatchObject({ promptTokens: 20, completionTokens: 5 });
    expect(calls[0].body).toMatchObject({ stream: true });
    expect(calls[0].body).not.toHaveProperty("temperature");
  });

  it.each(["max_tokens", "refusal"])("fails when the reply ends early (%s), so half a message is never kept", async (reason) => {
    const { stream } = using(() => sse(["Riya sco"], reason)).provider.streamText(draft);
    await expect(readText(stream)).rejects.toMatchObject({ code: "provider_error" });
  });
});
