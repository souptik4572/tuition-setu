// What the phone app (mobile/) and the server agree on. `app/api/mobile/ops.ts` is checked against
// MobileApi, and the app's client is typed from it, so a change on one side fails the other's type
// check. Only types and pure schemas may be imported here. Dates are raw (YYYY-MM-DD or ISO):
// the phone writes them in the app's language.
import type { ActionResult, Role } from "@/lib/auth/types";
import type { WeekStatus } from "@/lib/pipeline/week-status";
import type { Language, Tone } from "@/lib/schemas/common";
import type { ExtractedEntry } from "@/lib/schemas/extraction";
import type { StudentFacts } from "@/lib/schemas/facts";
import type { GuardIssue, GuardResult } from "@/lib/schemas/guard";
import type { NoteInput } from "@/lib/schemas/note";
import type { Secret } from "@/lib/schemas/secret";
import type { NewWorkspace, SetupProfile } from "@/lib/schemas/settings";
import type { StudentInput } from "@/lib/schemas/student";
import type { TranscriptionResult } from "@/lib/schemas/transcription";

export type { ActionResult, ExtractedEntry, GuardIssue, GuardResult, Language, NewWorkspace, NoteInput, Role, Secret, SetupProfile, StudentFacts, StudentInput, Tone, TranscriptionResult, WeekStatus };

/** `cloud` names the AI company that reads the notes, "OpenAI" or "Anthropic"; null when the AI is the tutor's own. */
export type Hello = { hosted: boolean; cloud: string | null; setUp: boolean; firstName: string | null; kind: "pin" | "passphrase"; lockedForMs: number };
export type LoginFailure = { ok: false; triesLeft: number } | { ok: false; lockedForMs: number };

/** Hosted: `token` lasts an hour, and `refreshToken` gets the next pair once. */
export type PhoneSession = { token: string; refreshToken: string };

export type Me = {
  role: Role;
  /** The workspace's name; typing it confirms "Delete everything" in hosted mode. */
  workspace: string;
  displayName: string;
  signature: string;
  ownerName: string | null;
  tone: Tone;
  reportDay: number;
  timezone: string;
  includeFeeReminders: boolean;
  defaultLanguage: Language;
  subjects: string[];
  /** The owner's only, like the backup itself. */
  lastBackupAt: string | null;
};

export type AiStatus = { reachable: boolean; loopback: boolean; cloud: string | null; model: string };

export type AiErrorCode = "timeout" | "invalid_json" | "schema_mismatch" | "provider_unreachable" | "model_missing" | "quota" | "cancelled" | "provider_error";
export type AiCheck = AiStatus & {
  ramGb: number;
  models: { task: "extract" | "draft" | "vision"; name: string; installed: boolean; sizeGb?: number }[];
  missing: { name: string; command: string }[];
  qualityModeAvailable: boolean;
  qualityMode: boolean;
  qualityModel: string;
  /** A writing model named in .env.local wins over quality mode, so the switch would do nothing. */
  qualityLocked: boolean;
  test: { ok: boolean; ms: number; wrote: string; error?: AiErrorCode } | null;
};

export type StudentOption = { id: string; fullName: string; messageName: string; classGrade: string; batch: string | null; aliases: string[]; parentPhone: string };

export type QuestionType = "unsupported_entry" | "unmatched_name" | "unattributed" | "impossible_score" | "missing_total" | "fee_prompt" | "failed_note";
export type Question = {
  /** The entry's id, or the note's for a note that couldn't be read. */
  id: string;
  type: QuestionType;
  noteId: string;
  quote: string | null;
  classDate: string;
  batch: string | null;
  name: string;
  studentId: string | null;
  candidateIds: string[];
  score: { index: number; label: string; scored: number | null; max: number | null } | null;
};
export type Questions = {
  items: Question[];
  /** Spellings the laptop matched by itself. Not questions, but the teacher can put one right. */
  matched: { entryId: string; asWritten: string; studentName: string }[];
  students: StudentOption[];
};

export type RosterStudent = StudentOption & {
  language: Language;
  week: WeekStatus;
  lastMark: { scored: number; max: number } | null;
  trend: "improving" | "steady" | "declining" | null;
};
export type Roster = { active: RosterStudent[]; archived: { id: string; fullName: string; classGrade: string; weeks: number }[] };

export type Today = { day: string; me: Me; ai: AiStatus; students: RosterStudent[]; questions: Question[]; cycleId: string | null };

export type NoteLine = {
  id: string;
  studentId: string | null;
  /** The student's name, or what the note says; empty for a line about no one. */
  label: string;
  asWritten: string;
  state: "read" | "auto" | "waiting" | "ignored";
  payload: ExtractedEntry;
};
export type NoteDetail = {
  id: string;
  status: "captured" | "transcribing" | "awaiting_transcript_review" | "extracting" | "processed" | "failed";
  errorCode: string | null;
  text: string;
  createdAt: string;
  classDate: string;
  batch: string | null;
  lines: NoteLine[];
  alternate: { name: string; faster: boolean } | null;
  readingModel: string;
  cloud: string | null;
  /** A finished week's notes can't be changed. */
  weekOpen: boolean;
  /** For the bridge: students with notes this week, and how many of them are new with this note. */
  week: { total: number; done: number; fresh: number };
};

export type EntryChoice =
  | { studentId: string; rememberAlias: boolean }
  | { ignore: true }
  | { newStudent: { fullName: string; classGrade: string; parentPhone: string; parentLanguage: Language } };

export type ReviewRow = {
  id: string;
  fullName: string;
  messageName: string;
  classGrade: string;
  language: Language;
  parentName: string | null;
  chip: WeekStatus;
  sentAt: string | null;
  issue: GuardIssue["rule"] | null;
  canWrite: boolean;
};
export type MessageDetail = {
  student: { id: string; fullName: string; messageName: string; language: Language; parentName: string | null; phone: string; feesPending: boolean };
  chip: WeekStatus;
  hasNotes: boolean;
  waiting: number;
  draft: {
    id: string;
    status: "generating" | "ready" | "flagged" | "stale" | "approved" | "sent" | "skipped";
    message: string;
    body: string;
    bodyOffset: number;
    guard: GuardResult | null;
    edited: boolean;
    override: boolean;
    sentAt: string | null;
  } | null;
  facts: StudentFacts | null;
  sources: { quote: string; classDate: string; noteId: string }[];
};
export type Review = { cycle: { id: string; status: "open" | "reviewing" | "completed"; startsOn: string; endsOn: string }; rows: ReviewRow[]; detail: MessageDetail | null };

export type WeekDone = { cycle: { startsOn: string; endsOn: string }; sent: number; skipped: string[]; edited: number; minutes: number; nextStartsOn: string };

export type StudentProfile = {
  id: string;
  status: "active" | "archived";
  archivedAt: string | null;
  /** As the form holds it. */
  form: Required<StudentInput>;
  siblings: string[];
  weeks: number;
  /** Oldest first. */
  scores: { id: string; takenOn: string; label: string; scored: number; max: number }[];
  trend: RosterStudent["trend"];
  /** Newest week first. */
  updates: { cycleId: string; startsOn: string; endsOn: string; open: boolean; status: WeekStatus; language: Language; message: string; sentAt: string | null }[];
};

export type SettingKey = "tone" | "reportDay" | "includeFeeReminders" | "defaultLanguage" | "subjects";

export type MobileApi = {
  // Before signing in.
  hello(): Promise<Hello>;
  login(secret: string): Promise<{ ok: true; token: string } | LoginFailure>;
  setup(profile: SetupProfile, secret: Secret): Promise<ActionResult<{ token: string }>>;
  // Before signing in, hosted.
  sendSignInEmail(email: string): Promise<ActionResult<{ verifier: string }>>;
  signInWithCode(email: string, code: string): Promise<ActionResult<PhoneSession>>;
  /** `code` came with the emailed link; `verifier` proves this phone asked for that email. */
  signInWithLink(code: string, verifier: string): Promise<ActionResult<PhoneSession>>;
  refreshSession(refreshToken: string): Promise<PhoneSession>;
  // Signed in, but with no workspace yet.
  createWorkspace(input: NewWorkspace): Promise<ActionResult<null>>;

  logout(): Promise<null>;
  logoutEverywhere(): Promise<ActionResult<null>>;
  loadSampleStudents(): Promise<ActionResult<null>>;
  me(): Promise<Me>;
  today(): Promise<Today>;

  saveNote(input: NoteInput): Promise<ActionResult<{ noteId: string }>>;
  transcribePhoto(base64: string): Promise<ActionResult<TranscriptionResult>>;
  note(id: string): Promise<NoteDetail | null>;
  editNote(id: string, text: string): Promise<ActionResult<null>>;

  questions(): Promise<Questions>;
  resolveEntry(id: string, choice: EntryChoice): Promise<ActionResult<{ studentId: string | null; name: string | null }>>;
  undoResolve(id: string): Promise<ActionResult<null>>;
  setEntryScore(id: string, index: number, score: { scored: number; max: number } | null): Promise<ActionResult<null>>;
  answerFeePrompt(id: string, pending: boolean): Promise<ActionResult<null>>;

  /** The open week when `cycleId` is null; null when no note has started one. */
  review(cycleId: string | null, studentId: string | null): Promise<Review | null>;
  editDraft(id: string, body: string): Promise<ActionResult<{ status: string }>>;
  approveDraft(id: string): Promise<ActionResult<null>>;
  unapproveDraft(id: string): Promise<ActionResult<null>>;
  dismissFlag(id: string): Promise<ActionResult<null>>;
  restoreFlag(id: string): Promise<ActionResult<null>>;
  markSent(id: string): Promise<ActionResult<null>>;
  setFeeLine(id: string, on: boolean): Promise<ActionResult<null>>;
  skipStudent(cycleId: string, studentId: string): Promise<ActionResult<null>>;
  unskipStudent(cycleId: string, studentId: string): Promise<ActionResult<null>>;
  completeCycle(id: string): Promise<ActionResult<null>>;
  weekDone(id: string): Promise<WeekDone | null>;

  roster(): Promise<Roster>;
  student(id: string): Promise<StudentProfile | null>;
  createStudent(input: StudentInput): Promise<ActionResult<{ id: string }>>;
  updateStudent(id: string, input: StudentInput): Promise<ActionResult<{ id: string }>>;
  archiveStudent(id: string): Promise<ActionResult<null>>;
  restoreStudent(id: string): Promise<ActionResult<null>>;
  deleteStudent(id: string): Promise<ActionResult<null>>;

  updateSetting(key: SettingKey, value: unknown): Promise<ActionResult<null>>;
  updateProfile(profile: { displayName: string; signature: string }): Promise<ActionResult<null>>;
  aiCheck(test: boolean): Promise<AiCheck>;
  setQualityMode(on: boolean): Promise<ActionResult<null>>;
  /** `secret` is the PIN; in hosted mode, the workspace's name. */
  deleteEverything(secret: string): Promise<ActionResult<{ deleted: true } | LoginFailure>>;
};
