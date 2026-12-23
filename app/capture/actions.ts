"use server";

import type { NoteInput } from "@/lib/schemas/note";
import * as notes from "@/lib/service/notes";
import { refreshed } from "@/lib/service/refreshed";

export const saveNote = async (input: NoteInput) => notes.saveNote(input);
export const editNote = async (noteId: string, text: string) => refreshed(notes.editNote(noteId, text));
