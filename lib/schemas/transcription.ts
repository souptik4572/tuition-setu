import { z } from "zod";

// SPEC §S2, plus `alternative`: the phone app asks "Is that 12 or 17?" with it.
export const TranscriptionResult = z.object({
  lines: z.array(
    z.object({
      text: z.string(), // exactly as written; "[?]" for unreadable words
      uncertain: z.boolean(), // model is unsure about something in this line
      alternative: z.string().nullable(), // the whole line as it might otherwise read
    }),
  ),
});
export type TranscriptionResult = z.infer<typeof TranscriptionResult>;
