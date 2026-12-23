"use server";

import { redirect } from "next/navigation";
import * as cycles from "@/lib/service/cycles";
import { refreshed } from "@/lib/service/refreshed";

export const editDraft = async (id: string, body: string) => refreshed(cycles.editDraft(id, body));
export const approveDraft = async (id: string) => refreshed(cycles.approveDraft(id));
export const unapproveDraft = async (id: string) => refreshed(cycles.unapproveDraft(id));
export const dismissFlag = async (id: string) => refreshed(cycles.dismissFlag(id));
export const restoreFlag = async (id: string) => refreshed(cycles.restoreFlag(id));
export const markSent = async (id: string) => refreshed(cycles.markSent(id));
export const skipStudent = async (cycleId: string, studentId: string) => refreshed(cycles.skipStudent(cycleId, studentId));
export const unskipStudent = async (cycleId: string, studentId: string) => refreshed(cycles.unskipStudent(cycleId, studentId));

export async function completeCycle(id: string) {
  const result = await cycles.completeCycle(id);
  if (result.ok) redirect(`/cycles/${id}/done`);
  return result;
}
