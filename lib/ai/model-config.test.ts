import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "@/lib/env";
import { cloudName, cloudProblem, configuredModel, modelFor, providerUrl, qualityDraftModel, readingAlternates } from "./index";
import { CLOUD, DEFAULT_MODELS, QUALITY_DRAFT_MODEL, READING_CANDIDATES } from "./models";

// The settings `.env.local` would give; each test sets what it needs.
const config = vi.hoisted(() => ({}) as Partial<Env>);
vi.mock("@/lib/env", () => ({ env: config }));

beforeEach(() => {
  for (const key of Object.keys(config)) delete config[key as keyof Env];
});

describe("models from .env.local", () => {
  it("uses the defaults when nothing is set", () => {
    expect(modelFor("extract")).toBe(DEFAULT_MODELS.extract);
    expect(qualityDraftModel()).toBe(QUALITY_DRAFT_MODEL);
    expect(readingAlternates()).toEqual(READING_CANDIDATES);
    expect(configuredModel("draft")).toBeUndefined();
  });

  it("swaps each task's model, and a configured writing model wins over quality mode", () => {
    Object.assign(config, { MODEL_EXTRACT: "qwen3.5:9b", MODEL_DRAFT: "gemma4:12b" });
    expect(modelFor("extract")).toBe("qwen3.5:9b");
    expect(modelFor("draft", { qualityMode: true })).toBe("gemma4:12b");
    expect(modelFor("vision")).toBe(DEFAULT_MODELS.vision);
  });

  it("uses the configured quality model and alternates", () => {
    Object.assign(config, { MODEL_QUALITY_DRAFT: "gemma4:12b", MODEL_ALTERNATES: ["qwen3.5:9b"] });
    expect(modelFor("draft", { qualityMode: true })).toBe("gemma4:12b");
    expect(modelFor("draft")).toBe(DEFAULT_MODELS.draft);
    expect(readingAlternates()).toEqual(["qwen3.5:9b"]);
  });
});

describe("an AI company instead of Ollama", () => {
  it.each(["openai", "anthropic"] as const)("%s uses its own model for every task, whatever quality mode says, unless .env.local names one", (AI_PROVIDER) => {
    Object.assign(config, { AI_PROVIDER, MODEL_DRAFT: "a-better-writer" });
    expect(modelFor("extract", { qualityMode: true })).toBe(CLOUD[AI_PROVIDER].model);
    expect(modelFor("vision")).toBe(CLOUD[AI_PROVIDER].model);
    expect(modelFor("draft", { qualityMode: true })).toBe("a-better-writer");
    expect(providerUrl()).toBe(CLOUD[AI_PROVIDER].url);
  });

  it.each([
    ["openai", "OPENAI_MODEL"],
    ["anthropic", "ANTHROPIC_MODEL"],
  ])("%s does every task with %s, and MODEL_* still wins for its own task", (AI_PROVIDER, key) => {
    Object.assign(config, { AI_PROVIDER, [key]: "another-model", MODEL_DRAFT: "a-better-writer" });
    expect(modelFor("extract")).toBe("another-model");
    expect(modelFor("vision")).toBe("another-model");
    expect(modelFor("draft")).toBe("a-better-writer");
  });

  it("ignores the companies' models while the AI is Ollama", () => {
    Object.assign(config, { AI_PROVIDER: "ollama", OPENAI_MODEL: "gpt-6-luna", ANTHROPIC_MODEL: "claude-haiku-5-5" });
    expect(modelFor("extract")).toBe(DEFAULT_MODELS.extract);
  });

  it("explains what the company got wrong, and nothing else", () => {
    Object.assign(config, { AI_PROVIDER: "openai" });
    expect(cloudName()).toBe("OpenAI");
    expect(cloudProblem("quota")).toContain("OpenAI is busy, or the account is out of credit");
    expect(cloudProblem("invalid_json")).toBeNull();
    expect(cloudProblem(null)).toBeNull();
    config.AI_PROVIDER = "ollama";
    expect(cloudName()).toBeNull();
    expect(cloudProblem("quota")).toBeNull();
  });
});
