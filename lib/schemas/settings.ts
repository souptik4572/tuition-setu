import { z } from "zod";
import { Language, Tone } from "./common";

export const AiConfig = z.object({
  extract: z.string().optional(),
  draft: z.string().optional(),
  vision: z.string().optional(),
  qualityMode: z.boolean().optional(),
});
export type AiConfig = z.infer<typeof AiConfig>;

function isTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const WorkspaceSettings = z.object({
  name: z.string().trim().min(1, "Give your workspace a name").max(80),
  subjects: z.array(z.string().trim().min(1)).default([]),
  defaultLanguage: Language,
  tone: Tone,
  reportDay: z.number().int().min(0).max(6), // 0 = Sunday … 6 = Saturday, like Date.getDay()
  // Checked by formatting, not against Intl.supportedValuesOf: that list holds canonical IDs
  // only, so it has "Asia/Calcutta" but not the name everyone uses, "Asia/Kolkata".
  timezone: z.string().default("Asia/Kolkata").refine(isTimeZone, "Choose a time zone from the list"),
  includeFeeReminders: z.boolean().default(false),
  deletePhotosAfterConfirm: z.boolean().default(true),
});
export type WorkspaceSettings = z.input<typeof WorkspaceSettings>;
export type WorkspaceSettingsData = z.output<typeof WorkspaceSettings>;

/** Setup step B2 (§3 Stage B): the owner's profile plus the workspace's message settings. */
export const SetupProfile = z.object({
  displayName: z.string().trim().min(1, "Add your name so you can tell setups apart.").max(80),
  signature: z.string().trim().min(1, "Add how you sign off — it goes at the end of every update.").max(80),
  subjects: z.array(z.string().trim().min(1).max(40)).max(20),
  defaultLanguage: Language,
  tone: Tone,
  reportDay: z.number().int().min(0).max(6),
  includeFeeReminders: z.boolean(),
});
export type SetupProfile = z.infer<typeof SetupProfile>;

/** Hosted onboarding (§19.4): the workspace, its owner, and that the privacy notice was accepted. */
export const NewWorkspace = SetupProfile.extend({
  name: WorkspaceSettings.shape.name,
  timezone: WorkspaceSettings.shape.timezone,
  privacyAccepted: z.literal(true),
});
export type NewWorkspace = z.infer<typeof NewWorkspace>;
