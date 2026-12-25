import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

// Kept on this phone, like the web app's theme and note draft: two people can share a workspace
// and read different languages. Nothing about students is stored, except the note being typed.
const DEFAULTS = {
  server: "",
  /** The server is the hosted version, where people sign in by email, and not a tutor's laptop. */
  hosted: false,
  locale: "en" as "en" | "bn",
  theme: "phone" as "phone" | "light" | "dark",
  /** The note being written, until it's saved. */
  noteDraft: "",
  appLock: false,
  reminders: false,
  /** Set after setting up on this phone, until the first students are in. */
  finishSetup: false,
};
type Prefs = typeof DEFAULTS;

let prefs: Prefs = DEFAULTS;
const listeners = new Set<() => void>();

export async function loadPrefs(): Promise<void> {
  const saved = await AsyncStorage.getItem("prefs");
  if (saved) prefs = { ...DEFAULTS, ...(JSON.parse(saved) as Partial<Prefs>) };
}

export const getPref = <K extends keyof Prefs>(key: K): Prefs[K] => prefs[key];

export function setPref<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
  prefs = { ...prefs, [key]: value };
  void AsyncStorage.setItem("prefs", JSON.stringify(prefs));
  listeners.forEach((l) => l());
}

export function usePref<K extends keyof Prefs>(key: K): [Prefs[K], (value: Prefs[K]) => void] {
  const value = useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => prefs[key],
  );
  return [value, (v) => setPref(key, v)];
}
