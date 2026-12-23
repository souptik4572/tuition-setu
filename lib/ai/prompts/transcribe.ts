// SPEC §5.2, plus the line about `alternative`.
export const TRANSCRIBE_PROMPT_VERSION = "v1";

export const TRANSCRIBE_SYSTEM = `Transcribe this handwritten page from a tutor's register exactly as written, line by line.
Keep the original spelling, abbreviations, mixed languages and every number exactly.
Do not correct, summarise, translate or interpret.
If you are unsure about any word or number in a line, write your best guess, set uncertain = true and write the whole line the other way it could be read in alternative. Otherwise alternative is null.
Write [?] for anything unreadable.`;
