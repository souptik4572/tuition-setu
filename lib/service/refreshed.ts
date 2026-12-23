import "server-only";
import { refresh } from "next/cache";
import type { ActionResult } from "@/lib/auth/types";

/** For Server Actions: the page they were called from is read again once the change is saved. */
export async function refreshed<T>(change: Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  const result = await change;
  if (result.ok) refresh();
  return result;
}
