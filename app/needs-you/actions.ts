"use server";

import * as needsYou from "@/lib/service/needs-you";
import { refreshed } from "@/lib/service/refreshed";

export type Choice = needsYou.Choice;

export const resolveEntry = async (entryId: string, choice: Choice) => refreshed(needsYou.resolveEntry(entryId, choice));
export const undoResolve = async (entryId: string) => refreshed(needsYou.undoResolve(entryId));
export const setEntryScore = async (entryId: string, index: number, score: { scored: number; max: number } | null) => refreshed(needsYou.setEntryScore(entryId, index, score));
export const answerFeePrompt = async (entryId: string, pending: boolean) => refreshed(needsYou.answerFeePrompt(entryId, pending));
