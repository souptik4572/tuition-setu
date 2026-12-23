import { AppState } from "react-native";
import { useSyncExternalStore } from "react";
import { Failure, writeMessage, type RewriteStyle } from "./api";
import { notifyMessagesReady } from "./reminders";

type State = {
  /** The message being written now, and what there is of it. */
  current: { studentId: string; text: string } | null;
  running: boolean;
  /** Why a student's message couldn't be written: the laptop's words, or "" for "can't reach it". */
  errors: Record<string, string>;
  /** Goes up when a message lands, so screens read the week again. */
  finished: number;
};

let state: State = { current: null, running: false, errors: {}, finished: 0 };
let abort: AbortController | null = null;
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

/** Outside the screens, so writing carries on while the teacher moves between the list and a message. One at a time (§S8). */
export async function write(cycleId: string, studentIds: string[], style?: RewriteStyle): Promise<void> {
  if (state.running) return;
  const mine = new AbortController();
  abort = mine;
  set({ running: true, errors: Object.fromEntries(Object.entries(state.errors).filter(([id]) => !studentIds.includes(id))) });
  let written = 0;
  for (const studentId of studentIds) {
    if (mine.signal.aborted) break;
    set({ current: { studentId, text: "" } });
    try {
      const error = await writeMessage({ cycleId, studentId, style }, mine.signal, (text) => set({ current: { studentId, text: (state.current?.text ?? "") + text } }));
      if (error !== null) set({ errors: { ...state.errors, [studentId]: error } });
      else written++;
    } catch (error) {
      if (!mine.signal.aborted) {
        set({ errors: { ...state.errors, [studentId]: "" } });
        // The rest would fail the same way.
        if (!(error instanceof Failure && error.kind === "server")) mine.abort();
      }
    }
    set({ current: null, finished: state.finished + 1 });
  }
  set({ running: false });
  if (written > 1 && AppState.currentState !== "active") void notifyMessagesReady(written);
}

export const stopWriting = () => abort?.abort();

export const useWriter = () =>
  useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => state,
  );
