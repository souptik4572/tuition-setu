import { getPref, usePref } from "~/lib/prefs";
import { bn } from "./bn";
import { en, type Words } from "./en";

export const WORDS: Record<"en" | "bn", Words> = { en, bn };
export const useWords = (): Words => WORDS[usePref("locale")[0]];
/** For notifications, which are written outside a screen. */
export const words = (): Words => WORDS[getPref("locale")];
