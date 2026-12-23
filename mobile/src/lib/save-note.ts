import type { NoteInput } from "@/lib/mobile/contract";
import { call, Failure, type FailureKind } from "./api";

/** The saved note's id, or why it isn't saved yet: the laptop's words, or that it can't be reached. */
export async function saveNote(input: NoteInput): Promise<{ noteId: string } | { message: string } | { failure: FailureKind }> {
  try {
    const result = await call("saveNote", input);
    return result.ok ? result.data : { message: result.error.message };
  } catch (error) {
    if (!(error instanceof Failure)) throw error;
    return { failure: error.kind };
  }
}
