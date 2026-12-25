import { getPref, usePref } from "~/lib/prefs";
import { bn } from "./bn";
import { en, type Words } from "./en";
import { hostedBn, hostedEn } from "./hosted";

export const WORDS: Record<"en" | "bn", Words> = { en, bn };
const HOSTED: Record<"en" | "bn", Words> = { en: hostedEn(en), bn: hostedBn(bn) };

export function useWords(): Words {
  const [locale] = usePref("locale");
  const [hosted] = usePref("hosted");
  return (hosted ? HOSTED : WORDS)[locale];
}
/** For notifications, which are written outside a screen. */
export const words = (): Words => (getPref("hosted") ? HOSTED : WORDS)[getPref("locale")];
