import "server-only";
import { env } from "@/lib/env";
import type { AiConfig } from "@/lib/schemas/settings";
import { AnthropicProvider } from "./anthropic";
import type { AiErrorCode } from "./errors";
import { CLOUD, DEFAULT_MODELS, QUALITY_DRAFT_MODEL, READING_CANDIDATES, type ModelTask } from "./models";
import { OllamaProvider } from "./ollama";
import { OpenAICompatibleProvider } from "./openai-compatible";
import type { AIProvider } from "./provider";

// Deliberately not on globalThis: Next bundles pages and route handlers separately, and a provider
// made by one bundle fails the other's instanceof checks (its class and the error classes it
// throws are different copies). It only holds small caches, so one per bundle costs nothing.
let provider: AIProvider | undefined;

function makeProvider(): AIProvider {
  switch (env.AI_PROVIDER) {
    case "openai":
      return new OpenAICompatibleProvider({ name: "openai", baseURL: CLOUD.openai.url, apiKey: env.OPENAI_API_KEY });
    case "anthropic":
      return new AnthropicProvider({ apiKey: env.ANTHROPIC_API_KEY! });
    case "openai-compatible":
      return new OpenAICompatibleProvider({ baseURL: env.OPENAI_COMPAT_BASE_URL!, apiKey: env.OPENAI_COMPAT_API_KEY });
    default:
      return new OllamaProvider({ host: env.OLLAMA_HOST });
  }
}

export const getProvider = (): AIProvider => (provider ??= makeProvider());

function cloud() {
  if (env.AI_PROVIDER === "openai") return { ...CLOUD.openai, model: env.OPENAI_MODEL ?? CLOUD.openai.model };
  if (env.AI_PROVIDER === "anthropic") return { ...CLOUD.anthropic, model: env.ANTHROPIC_MODEL ?? CLOUD.anthropic.model };
  return null;
}

/** The AI company that reads the notes, "OpenAI" or "Anthropic". Null when it's Ollama or an endpoint of your own. Hosted mode always names one (AI_PROVIDER_NAME). */
export const cloudName = (): string | null => cloud()?.name ?? (env.APP_MODE === "hosted" ? env.AI_PROVIDER_NAME! : null);

/** Why the AI company didn't answer, in words for the tutor. Null when the AI is local, or when it did answer and the reply was no use. */
export function cloudProblem(code: string | null): string | null {
  const name = cloudName();
  if (!name) return null;
  const notNow = env.APP_MODE === "hosted" && `TuitionSetu can't use ${name} right now. Try again in a few minutes.`;
  const problems: Partial<Record<AiErrorCode, string>> = {
    provider_unreachable: notNow || `TuitionSetu can't use ${name} right now. Check the laptop's internet connection and the API key in .env.local.`,
    model_missing: notNow || `${name} doesn't offer the model named in .env.local to this account.`,
    quota: `${name} is busy, or the account is out of credit. Try again in a minute.`,
    timeout: `${name} took too long to answer. Try again.`,
    provider_error: `${name} couldn't answer. Try again in a minute.`,
  };
  return problems[code as AiErrorCode] ?? null;
}

/** The address the AI runs at, for the "AI runs outside this device" check (§2.2). */
export function providerUrl(): string {
  return cloud()?.url ?? (env.AI_PROVIDER === "openai-compatible" ? env.OPENAI_COMPAT_BASE_URL! : env.OLLAMA_HOST);
}

const CONFIG_KEY = { extract: "MODEL_EXTRACT", draft: "MODEL_DRAFT", vision: "MODEL_VISION" } as const;

/** The model `.env.local` names for a task, if it names one. */
export const configuredModel = (task: ModelTask): string | undefined => env[CONFIG_KEY[task]];

/** Quality mode's larger writing model (§3 B4): MODEL_QUALITY_DRAFT, or the default. */
export const qualityDraftModel = (): string => env.MODEL_QUALITY_DRAFT ?? QUALITY_DRAFT_MODEL;

/** Models "Try the other model" may use for a note that couldn't be read: MODEL_ALTERNATES, or the defaults. */
export const readingAlternates = (): string[] => env.MODEL_ALTERNATES ?? READING_CANDIDATES;

/**
 * Model for a task (§13.1). A model named in `.env.local` always wins, so models can be swapped by
 * editing it and restarting; then the AI company's own model, since quality mode and the defaults
 * are Ollama's; then quality mode (drafts only, set in B4); then the default in ./models. A per-task choice in Settings (M11, not built) comes before all of them.
 */
export function modelFor(task: ModelTask, aiConfig: AiConfig = {}): string {
  return aiConfig[task] ?? configuredModel(task) ?? cloud()?.model ?? (task === "draft" && aiConfig.qualityMode ? qualityDraftModel() : undefined) ?? DEFAULT_MODELS[task];
}
