import { useState } from "react";
import type { ActionResult } from "@/lib/mobile/contract";
import { toast } from "~/components/toast";
import { useWords } from "~/i18n";
import { Failure } from "./api";

/** Runs something the teacher tapped. Undefined when it didn't happen; the reason is already on screen. */
export function useAct() {
  const w = useWords();
  const [busy, setBusy] = useState(false);
  const act = async <R>(run: () => Promise<ActionResult<R>>): Promise<{ data: R } | undefined> => {
    setBusy(true);
    try {
      const result = await run();
      if (result.ok) return { data: result.data };
      toast(result.error.message);
    } catch (error) {
      if (!(error instanceof Failure)) throw error;
      if (error.kind !== "signed_out") toast(error.kind === "unreachable" ? w.common.cantReach : w.common.serverError);
    } finally {
      setBusy(false);
    }
  };
  return { act, busy };
}
