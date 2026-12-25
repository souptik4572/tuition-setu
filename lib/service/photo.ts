import "server-only";
import { cloudProblem, getProvider, modelFor } from "@/lib/ai";
import { toAiError } from "@/lib/ai/errors";
import { TRANSCRIBE_PROMPT_VERSION, TRANSCRIBE_SYSTEM } from "@/lib/ai/prompts/transcribe";
import { generateStructured } from "@/lib/ai/run";
import { asMember } from "@/lib/auth/require-member";
import type { ActionResult } from "@/lib/auth/types";
import { getWorkspace } from "@/lib/db/queries/workspaces";
import { TranscriptionResult } from "@/lib/schemas/transcription";

const MAX_BYTES = 8 * 1024 * 1024;
const MAGIC = [/^\xff\xd8\xff/, /^\x89PNG\r\n\x1a\n/, /^RIFF[\s\S]{4}WEBP/];

const ERRORS: Record<string, string> = {
  timeout: "Reading the photo took too long. The laptop may be busy. Try again.",
  provider_unreachable: "The AI on the laptop is off, so the photo can't be read yet. Try again when it's back, or type the note.",
  model_missing: "The model that reads photos isn't installed on the laptop. Type the note for now.",
};

/**
 * S2: a photo of the register, read line by line. The photo is only held in memory: the teacher
 * checks the text on the phone, and only that text is saved, as a note.
 */
export async function transcribePhoto(base64: string): Promise<ActionResult<TranscriptionResult>> {
  return asMember("assistant", "", async (ctx) => {
    const bytes = typeof base64 === "string" && base64.length <= (MAX_BYTES * 4) / 3 + 4 ? Buffer.from(base64, "base64") : null;
    if (!bytes || !MAGIC.some((re) => re.test(bytes.toString("latin1", 0, 12)))) {
      return { ok: false, error: { code: "invalid", message: "That photo can't be used. Take another one." } };
    }
    try {
      const data = await generateStructured(ctx, getProvider(), {
        task: "transcribe",
        model: modelFor("vision", (await getWorkspace(ctx))?.aiConfigJson),
        schema: TranscriptionResult,
        system: TRANSCRIBE_SYSTEM,
        prompt: "Transcribe this page.",
        images: [bytes.toString("base64")],
        temperature: 0,
        timeoutMs: 180_000,
        promptVersion: TRANSCRIBE_PROMPT_VERSION,
      });
      return { ok: true, data };
    } catch (error) {
      const { code } = toAiError(error);
      return { ok: false, error: { code: "conflict", message: cloudProblem(code) ?? ERRORS[code] ?? "I couldn't read this photo. Try again with more light, or type the note." } };
    }
  });
}
