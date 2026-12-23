import { expect, it } from "vitest";
import type { Review, ReviewRow, WeekStatus } from "@/lib/mobile/contract";
import { fixedScore, groups, nextRow, nextStep } from "./week";

const row = (id: string, chip: WeekStatus, canWrite = false) => ({ id, chip, canWrite }) as ReviewRow;
const week = (...rows: ReviewRow[]) => ({ cycle: { id: "c", status: "open", startsOn: "", endsOn: "" }, rows, detail: null }) as Review;

it("puts what needs a look first and leaves out empty groups", () => {
  expect(groups([row("a", "sent"), row("b", "checked"), row("c", "stale")]).map((g) => g.key)).toEqual(["check", "ready", "sent"]);
});
it("offers one next step, in the doc's order", () => {
  expect(nextStep(week(row("a", "notes", true), row("b", "checked")))).toEqual({ kind: "write", ids: ["a"] });
  expect(nextStep(week(row("a", "flagged"), row("b", "checked")))).toMatchObject({ kind: "read", row: { id: "b" } });
  expect(nextStep(week(row("a", "needs_you"), row("b", "no_notes")))).toMatchObject({ kind: "answer", row: { id: "a" } });
  expect(nextStep(week(row("a", "approved"), row("b", "sent")))).toMatchObject({ kind: "check", row: { id: "a" } });
  expect(nextStep(week(row("a", "no_notes"), row("b", "sent"), row("c", "no_notes")))).toEqual({ kind: "skip", ids: ["a", "c"] });
  expect(nextStep(week(row("a", "skipped"), row("b", "sent")))).toEqual({ kind: "finish" });
});
it("never sends the teacher back to the message they just finished", () => {
  expect(nextRow([row("a", "checked"), row("b", "sent")], "a")).toBeNull();
});
it("swaps the wrong score for the one in the notes", () => {
  const body = "Riya got 18/25 this week.";
  const guard = { issues: [{ rule: "G1", start: 9, end: 14 }] };
  expect(fixedScore({ body, guard }, [{ scored: 17, max: 25 }])).toEqual({ wrong: "18/25", score: "17/25", body: "Riya got 17/25 this week." });
  expect(fixedScore({ body, guard }, [{ scored: 17, max: 25 }, { scored: 1, max: 2 }])).toBeNull();
});
