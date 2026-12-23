/** "রিয়া" → "রিয়ার", "তন্ময়" → "তন্ময়ের", "Riya" → "Riya-র". */
export function possessiveBn(name: string): string {
  const n = name.trim().normalize("NFC");
  if (/[\u09be-\u09cc]$/.test(n)) return `${n}র`;
  if (/[ইঈউঊ]$/.test(n)) return `${n}য়ের`;
  // NFC keeps য় as য + nukta, so the nukta counts as a consonant's end.
  if (/[\u0995-\u09b9\u09bc]$/.test(n)) return `${n}ের`;
  return /[aeiou]$/i.test(n) ? `${n}-র` : `${n}-এর`;
}

/** To someone: "মিসেস সেনকে", "Mrs Sen-কে". */
export const toBn = (name: string) => (/[\u0980-\u09ff]$/.test(name.trim()) ? `${name.trim()}কে` : `${name.trim()}-কে`);

/** 1টা, 2টো, 3টে, 4টে, 5টা: how Bengali counts things and hours. */
export const countBn = (n: number): string => `${n}${n === 2 ? "টো" : n === 3 || n === 4 ? "টে" : "টা"}`;
