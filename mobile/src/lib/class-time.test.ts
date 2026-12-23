import { describe, expect, it } from "vitest";
import { batchJustTaught, parseBatch } from "./class-time";

describe("parseBatch", () => {
  it.each([
    ["Tue/Thu 5 PM", { days: [2, 4], start: 1020, clock: "5\u00a0PM" }],
    ["Tuesday, Thursday 6:30pm", { days: [2, 4], start: 1110, clock: "6:30\u00a0PM" }],
    ["Sat 12 PM", { days: [6], start: 720, clock: "12\u00a0PM" }],
    ["Morning batch", null],
    ["Sunday", null],
  ])("%s", (label, expected) => expect(parseBatch(label)).toEqual(expected));
});

describe("batchJustTaught", () => {
  const labels = ["Tue/Thu 5 PM", "Thu 6:30 PM", "Sat 10 AM"];
  // 24 December 2026 is a Thursday; India is 5:30 ahead of UTC.
  const at = (ist: string) => batchJustTaught(labels, "Asia/Kolkata", new Date(`2026-12-24T${ist}:00+05:30`))?.label ?? null;
  it("asks about nothing before the first class is over", () => expect(at("17:44")).toBeNull());
  it("asks about the class that just ended", () => expect(at("17:45")).toBe("Tue/Thu 5 PM"));
  it("asks about the latest of two", () => expect(at("21:00")).toBe("Thu 6:30 PM"));
  it("asks about nothing on a free day", () => expect(batchJustTaught(labels, "Asia/Kolkata", new Date("2026-12-25T21:00:00+05:30"))).toBeNull());
});
