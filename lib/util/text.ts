/**
 * For comparing names: lowercase, no punctuation, single spaces. Only Latin accents are removed:
 * Bengali and Devanagari vowel signs are combining marks too, and stripping them changes the name.
 */
export function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .normalize("NFC")
    .replace(/['’‘`]/g, "")
    .replace(/[\p{P}\p{S}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const DOTTED = new Map(Array.from("\u09dc\u09dd\u09df\u0958\u0959\u095a\u095b\u095c\u095d\u095e\u095f", (letter) => [letter.normalize("NFD"), letter]));

/**
 * A name as regex source. Bengali and Hindi dotted letters (য়, ड़) can be one character or two and look the same,
 * so either is accepted: a keyboard types one form and the model may write the other.
 */
export const namePattern = (name: string) =>
  name
    .normalize("NFC")
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/.[\u09bc\u093c]/gu, (pair) => (DOTTED.has(pair) ? `(?:${pair}|${DOTTED.get(pair)})` : pair));

/** Matches the term as a whole word in any script. `\b` only knows ASCII letters, so it fails for Bengali and Devanagari. */
export function wholeWord(term: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${namePattern(term)}(?![\\p{L}\\p{M}\\p{N}])`, "giu");
}
