import "server-only";
import { isAuthRetryableFetchError, type Session } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { loadReview } from "@/app/cycles/data";
import { loadShell } from "@/app/shell";
import { loadRoster } from "@/app/students/data";
import { cloudName, configuredModel, modelFor, qualityDraftModel } from "@/lib/ai";
import { alternateModel, getHealth } from "@/lib/ai/health";
import { createSession, endSession } from "@/lib/auth/local/session";
import { clientIp, pauseLeft } from "@/lib/auth/local/rate-limit";
import { bearerToken, endHostedSession, phoneAuth } from "@/lib/auth/hosted";
import { requireMember } from "@/lib/auth/require-member";
import { AuthError, type ActionResult, type Ctx } from "@/lib/auth/types";
import { listStudentAssessments } from "@/lib/db/queries/assessments";
import { getCycle, getOpenCycle } from "@/lib/db/queries/cycles";
import { listLiveDrafts, listStudentDrafts } from "@/lib/db/queries/drafts";
import { listCycleEntries, listNoteEntries } from "@/lib/db/queries/entries";
import { getLocalOwner, getOwnerName } from "@/lib/db/queries/members";
import { getNote } from "@/lib/db/queries/notes";
import { getStudent, historyWeeks, listStudents, studentsSharingPhone } from "@/lib/db/queries/students";
import { getWorkspace } from "@/lib/db/queries/workspaces";
import { env } from "@/lib/env";
import type { Me, MobileApi, PhoneSession, Question, RosterStudent } from "@/lib/mobile/contract";
import { loadNeedsYou, type NeedsYouItem } from "@/lib/pipeline/needs-you";
import { weekStatus } from "@/lib/pipeline/week-status";
import { checkSecret, setUp, type MemberIds } from "@/lib/service/auth";
import * as cycles from "@/lib/service/cycles";
import * as needsYou from "@/lib/service/needs-you";
import * as notes from "@/lib/service/notes";
import { transcribePhoto } from "@/lib/service/photo";
import * as settings from "@/lib/service/settings";
import * as signIn from "@/lib/service/sign-in";
import * as students from "@/lib/service/students";
import { addDays, todayIn } from "@/lib/util/dates";

const newToken = async (member: MemberIds) => createSession(member, { label: "Phone app", userAgent: (await headers()).get("user-agent")?.slice(0, 300) ?? null });

/** Where the emailed link ends on a phone: the app's own scheme (mobile/app.json, mobile/src/app/auth.tsx). It has to be in Supabase's Redirect URLs. */
const PHONE_LINK = "tuitionsetu://auth";

const phoneSession = (s: Session): PhoneSession => ({ token: s.access_token, refreshToken: s.refresh_token });
const signedIn = (result: ActionResult<Session>): ActionResult<PhoneSession> => (result.ok ? { ok: true, data: phoneSession(result.data) } : result);

async function loadMe(ctx: Ctx): Promise<Me> {
  const [{ workspace, member }, ownerName] = await Promise.all([loadShell(ctx), getOwnerName(ctx)]);
  return {
    role: ctx.role,
    workspace: workspace.name,
    displayName: member?.displayName ?? "",
    signature: member?.signature ?? "",
    ownerName,
    tone: workspace.tone,
    reportDay: workspace.reportDay,
    timezone: workspace.timezone,
    includeFeeReminders: workspace.includeFeeReminders,
    defaultLanguage: workspace.defaultLanguage,
    subjects: workspace.subjectsJson,
    lastBackupAt: ctx.role === "owner" ? workspace.lastBackupAt : null,
  };
}

const question = (item: NeedsYouItem): Question => ({
  id: item.id,
  type: item.type,
  noteId: item.note.id,
  quote: item.quote,
  classDate: item.note.classDate,
  batch: item.note.batch,
  name: item.name,
  studentId: item.studentId,
  candidateIds: item.candidates.map((c) => c.id),
  score: item.score,
});

async function activeRoster(ctx: Ctx, timezone: string) {
  const [roster, active] = await Promise.all([loadRoster(ctx, timezone), listStudents(ctx)]);
  const phones = new Map(active.map((s) => [s.id, s.parentPhone]));
  return { ...roster, active: roster.active.map(({ nicknames, ...s }): RosterStudent => ({ ...s, aliases: nicknames, parentPhone: phones.get(s.id)! })) };
}

/** Everything the phone app can ask for, by name. Each one checks the member itself, as a Server Action would. */
export const ops: MobileApi = {
  async hello() {
    if (env.APP_MODE === "hosted") return { hosted: true, cloud: cloudName(), setUp: true, firstName: null, kind: "pin", lockedForMs: 0 };
    const owner = await getLocalOwner();
    return { hosted: false, cloud: cloudName(), setUp: !!owner, firstName: owner?.displayName.trim().split(/\s+/)[0] ?? null, kind: owner?.pinKind ?? "pin", lockedForMs: pauseLeft(clientIp(await headers())) };
  },
  async login(secret) {
    const result = await checkSecret(secret);
    if (!result) return { ok: false, triesLeft: 0 };
    return result.ok ? { ok: true, token: await newToken(result.member) } : result;
  },
  async setup(profile, secret) {
    const result = await setUp(profile, secret);
    if (!result.ok) return result;
    if (!result.data) return { ok: false, error: { code: "conflict", message: "TuitionSetu is already set up on this laptop. Sign in instead." } };
    return { ok: true, data: { token: await newToken(result.data) } };
  },
  async sendSignInEmail(email) {
    const { auth, verifier } = phoneAuth();
    const result = await signIn.sendSignInEmail(auth, email, PHONE_LINK);
    return result.ok ? { ok: true, data: { verifier: verifier()! } } : result;
  },
  signInWithCode: async (email, code) => signedIn(await signIn.signInWithCode(phoneAuth().auth, email, code)),
  signInWithLink: async (code, verifier) => signedIn(await signIn.signInWithLink(phoneAuth(String(verifier)).auth, code)),
  async refreshSession(refreshToken) {
    const { data, error } = await phoneAuth().auth.refreshSession({ refresh_token: String(refreshToken) });
    if (error && isAuthRetryableFetchError(error)) throw error;
    if (!data.session) throw new AuthError("unauthenticated");
    return phoneSession(data.session);
  },
  createWorkspace: signIn.createWorkspace,
  loadSampleStudents: signIn.loadSampleStudents,

  async logoutEverywhere() {
    await endHostedSession("global");
    return { ok: true, data: null };
  },
  async logout() {
    if (env.APP_MODE === "hosted") {
      await endHostedSession("local");
      return null;
    }
    const token = bearerToken(await headers());
    if (token) await endSession(token);
    return null;
  },
  me: async () => loadMe(await requireMember()),
  async today() {
    const ctx = await requireMember();
    const me = await loadMe(ctx);
    const aiConfig = (await getWorkspace(ctx))?.aiConfigJson;
    const [inbox, roster, health] = await Promise.all([loadNeedsYou(ctx), activeRoster(ctx, me.timezone), getHealth({ aiConfig })]);
    return {
      day: todayIn(me.timezone),
      me,
      ai: { reachable: health.reachable, loopback: health.loopback, cloud: health.cloud, model: modelFor("draft", aiConfig) },
      students: roster.active,
      questions: inbox.items.map(question),
      cycleId: inbox.cycle?.id ?? null,
    };
  },

  saveNote: notes.saveNote,
  transcribePhoto,
  editNote: notes.editNote,
  async note(id) {
    const ctx = await requireMember();
    const note = await getNote(ctx, id);
    if (!note) return null;
    const [workspace, cycle, entries, active, archived, inCycle] = await Promise.all([
      getWorkspace(ctx),
      getCycle(ctx, note.cycleId),
      listNoteEntries(ctx, id),
      listStudents(ctx),
      listStudents(ctx, "archived"),
      listCycleEntries(ctx, note.cycleId),
    ]);
    const names = new Map([...active, ...archived].map((s) => [s.id, s.fullName]));
    const byStudent = active.map((s) => inCycle.filter((e) => e.studentId === s.id && e.resolution !== "ignored")).filter((mine) => mine.length > 0);
    const engineOff = note.errorCode === "provider_unreachable" || note.errorCode === "model_missing";
    return {
      id: note.id,
      status: note.status,
      errorCode: note.errorCode,
      text: note.rawText ?? "",
      createdAt: note.createdAt,
      classDate: note.classDate,
      batch: note.batch,
      lines: entries.map((e) => ({
        id: e.id,
        studentId: e.studentId,
        label: (e.studentId && names.get(e.studentId)) || e.nameAsWritten,
        asWritten: e.nameAsWritten,
        state: e.resolution === "ignored" ? "ignored" : !e.confirmedAt ? "waiting" : e.resolution === "fuzzy" ? "auto" : "read",
        payload: e.payloadJson,
      })),
      alternate: note.status === "failed" && !engineOff ? await alternateModel(workspace?.aiConfigJson) : null,
      readingModel: modelFor("extract", workspace?.aiConfigJson),
      cloud: cloudName(),
      weekOpen: cycle?.status !== "completed",
      week: { total: active.length, done: byStudent.length, fresh: byStudent.filter((mine) => mine.every((e) => e.noteInputId === id)).length },
    };
  },

  async questions() {
    const ctx = await requireMember();
    const [inbox, active] = await Promise.all([loadNeedsYou(ctx), listStudents(ctx)]);
    return {
      items: inbox.items.map(question),
      matched: inbox.matched,
      students: active.map((s) => ({ id: s.id, fullName: s.fullName, messageName: s.messageName, classGrade: s.classGrade, batch: s.batch, aliases: s.aliasesJson, parentPhone: s.parentPhone })),
    };
  },
  resolveEntry: needsYou.resolveEntry,
  undoResolve: needsYou.undoResolve,
  setEntryScore: needsYou.setEntryScore,
  answerFeePrompt: needsYou.answerFeePrompt,

  async review(cycleId, studentId) {
    const ctx = await requireMember();
    const id = cycleId ?? (await getOpenCycle(ctx))?.id;
    if (!id) return null;
    const [workspace, student] = await Promise.all([getWorkspace(ctx), studentId ? getStudent(ctx, studentId) : null]);
    const review = await loadReview(ctx, id, studentId ?? undefined, workspace!.timezone);
    if (!review) return null;
    const { cycle, rows, detail } = review;
    const sentAt = rows.find((r) => r.id === studentId)?.sentAt ?? null;
    return {
      cycle: { id: cycle.id, status: cycle.status, startsOn: cycle.startsOn, endsOn: cycle.endsOn },
      rows,
      detail:
        studentId && student && detail
          ? { ...detail, student: { ...detail.student, feesPending: student.feesPending }, draft: detail.draft && { ...detail.draft, sentAt } }
          : null,
    };
  },
  editDraft: cycles.editDraft,
  approveDraft: cycles.approveDraft,
  unapproveDraft: cycles.unapproveDraft,
  dismissFlag: cycles.dismissFlag,
  restoreFlag: cycles.restoreFlag,
  markSent: cycles.markSent,
  setFeeLine: cycles.setFeeLine,
  skipStudent: cycles.skipStudent,
  unskipStudent: cycles.unskipStudent,
  completeCycle: cycles.completeCycle,
  async weekDone(id) {
    const ctx = await requireMember();
    const cycle = await getCycle(ctx, id);
    if (cycle?.status !== "completed") return null;
    const [active, drafts] = await Promise.all([listStudents(ctx), listLiveDrafts(ctx, id)]);
    const sent = [...drafts.values()].filter((d) => d.status === "sent");
    const firstDraft = [...drafts.values()].map((d) => d.createdAt).sort()[0];
    return {
      cycle: { startsOn: cycle.startsOn, endsOn: cycle.endsOn },
      sent: sent.length,
      skipped: active.filter((s) => drafts.get(s.id)?.status === "skipped").map((s) => s.messageName),
      edited: sent.filter((d) => d.bodyFinal && d.bodyFinal !== d.bodyModel).length,
      minutes: firstDraft && cycle.completedAt ? Math.max(1, Math.round((Date.parse(cycle.completedAt) - Date.parse(firstDraft)) / 60_000)) : 0,
      nextStartsOn: addDays(cycle.endsOn, 1),
    };
  },

  async roster() {
    const ctx = await requireMember();
    const { active, archived } = await activeRoster(ctx, (await getWorkspace(ctx))!.timezone);
    return { active, archived: archived.map(({ id, fullName, classGrade, weeks }) => ({ id, fullName, classGrade, weeks })) };
  },
  async student(id) {
    const ctx = await requireMember();
    const s = await getStudent(ctx, id);
    if (!s) return null;
    const [siblings, drafts, scores, weeks, roster] = await Promise.all([
      studentsSharingPhone(ctx, s.parentPhone, s.id),
      listStudentDrafts(ctx, s.id),
      listStudentAssessments(ctx, s.id),
      historyWeeks(ctx, [s.id]),
      loadRoster(ctx, (await getWorkspace(ctx))!.timezone),
    ]);
    return {
      id: s.id,
      status: s.status,
      archivedAt: s.archivedAt,
      form: {
        fullName: s.fullName,
        messageName: s.messageName,
        classGrade: s.classGrade,
        batch: s.batch,
        subjects: s.subjectsJson,
        parentName: s.parentName,
        parentPhone: s.parentPhone,
        parentLanguage: s.parentLanguage,
        nicknames: s.aliasesJson,
        standingNotes: s.standingNotes,
        feesPending: s.feesPending,
      },
      siblings: siblings.map((o) => o.fullName),
      weeks: weeks.get(s.id) ?? 0,
      scores: scores.map((a) => ({ id: a.id, takenOn: a.takenOn, label: a.label, scored: a.scored, max: a.max })),
      trend: roster.active.find((r) => r.id === s.id)?.trend ?? null,
      updates: drafts.map(({ draft, cycle }) => ({
        cycleId: cycle.id,
        startsOn: cycle.startsOn,
        endsOn: cycle.endsOn,
        open: cycle.status !== "completed",
        status: weekStatus(draft.status, []),
        language: draft.language,
        message: draft.messageFinal,
        sentAt: draft.sentAt,
      })),
    };
  },
  createStudent: students.createStudent,
  updateStudent: students.updateStudent,
  archiveStudent: students.archiveStudent,
  restoreStudent: students.restoreStudent,
  deleteStudent: students.deleteStudent,

  updateSetting: settings.updateSetting,
  updateProfile: settings.updateProfile,
  async aiCheck(test) {
    // The sample test spends model time and is logged against the workspace, so it's the owner's (§7).
    const ctx = await requireMember(test ? "owner" : "assistant");
    const aiConfig = (await getWorkspace(ctx))?.aiConfigJson ?? {};
    const health = await getHealth({ fresh: true, test: test === true, aiConfig, ctx });
    return {
      reachable: health.reachable,
      loopback: health.loopback,
      cloud: health.cloud,
      model: modelFor("draft", aiConfig),
      ramGb: health.ramGb,
      models: health.models,
      missing: health.missing,
      qualityModeAvailable: health.qualityModeAvailable,
      qualityMode: aiConfig.qualityMode === true,
      qualityModel: qualityDraftModel(),
      qualityLocked: configuredModel("draft") !== undefined,
      test: health.test ? { ok: health.test.ok, ms: health.test.ms, wrote: health.test.wrote, error: health.test.error } : null,
    };
  },
  setQualityMode: settings.setQualityMode,
  deleteEverything: settings.deleteEverything,
};

