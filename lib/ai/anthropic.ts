import Anthropic from "@anthropic-ai/sdk";
import { jsonSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/json-schema";
import { AiError, toAiError } from "./errors";
import { CLOUD } from "./models";
import { jsonSchemaFor, parseModelJson, type AIProvider, type GenerateObjectOpts, type StreamTextOpts, type Usage } from "./provider";

// Claude's thinking counts towards this too, and the SDK refuses more than 21,333 without streaming.
const MAX_TOKENS = 16_000;

/**
 * Claude through its own API. Not the OpenAI-compatible endpoint: Anthropic doesn't recommend it for
 * production, and current models reject the `temperature` that provider sends.
 */
export class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";
  private readonly client: Anthropic;

  constructor(opts: { apiKey: string; fetch?: typeof fetch }) {
    // maxRetries 0: as in OpenAICompatibleProvider, a retry is a second model call.
    this.client = new Anthropic({ baseURL: CLOUD.anthropic.url, apiKey: opts.apiKey, fetch: opts.fetch, maxRetries: 0 });
  }

  /** Model ids this key can use, for the health check. */
  async listModels(timeoutMs: number): Promise<string[]> {
    const ids: string[] = [];
    for await (const model of this.client.models.list({ limit: 100 }, { timeout: timeoutMs })) ids.push(model.id);
    return ids;
  }

  async generateObject<T>(opts: GenerateObjectOpts<T>) {
    const started = Date.now();
    const res = await this.client.messages.create(
      {
        model: opts.model,
        max_tokens: MAX_TOKENS,
        system: opts.system,
        messages: [
          {
            role: "user",
            content: [
              ...(opts.images ?? []).map((data) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data } })),
              { type: "text", text: opts.prompt },
            ],
          },
        ],
        // The helper drops the number limits Zod adds to integers, which the API rejects.
        output_config: { effort: "low", format: jsonSchemaOutputFormat(jsonSchemaFor(opts.schema) as { type: "object" }) },
      },
      { timeout: opts.timeoutMs },
    );
    const text = res.content.map((block) => (block.type === "text" ? block.text : "")).join("");
    return {
      object: parseModelJson(text, opts.schema),
      usage: { promptTokens: res.usage.input_tokens, completionTokens: res.usage.output_tokens, durationMs: Date.now() - started },
    };
  }

  streamText(opts: StreamTextOpts) {
    const started = Date.now();
    const cancel = new AbortController();
    let settle!: { resolve: (u: Usage) => void; reject: (e: unknown) => void };
    const usage = new Promise<Usage>((resolve, reject) => (settle = { resolve, reject }));
    usage.catch(() => undefined); // the stream reports the same error to its reader

    const stream = new ReadableStream<string>({
      start: async (out) => {
        try {
          const events = await this.client.messages.create(
            {
              model: opts.model,
              max_tokens: MAX_TOKENS,
              system: opts.system,
              messages: [{ role: "user", content: opts.prompt }],
              output_config: { effort: "low" },
              stream: true,
            },
            { timeout: opts.timeoutMs, signal: cancel.signal },
          );
          let promptTokens: number | undefined;
          let completionTokens: number | undefined;
          let stopped: string | null = null;
          for await (const event of events) {
            if (event.type === "message_start") promptTokens = event.message.usage.input_tokens;
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") out.enqueue(event.delta.text);
            if (event.type === "message_delta") {
              completionTokens = event.usage.output_tokens;
              stopped = event.delta.stop_reason;
            }
          }
          // A refusal or a cut-off reply ends the stream normally, and half a message must not be stored as an update.
          if (stopped !== "end_turn") throw new AiError("provider_error", `The reply ended early: ${stopped}`);
          settle.resolve({ promptTokens, completionTokens, durationMs: Date.now() - started });
          out.close();
        } catch (error) {
          const failure = toAiError(error);
          settle.reject(failure);
          out.error(failure);
        }
      },
      cancel: () => cancel.abort(),
    });
    return { stream, usage };
  }
}
