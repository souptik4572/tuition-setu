import { expect, it } from "vitest";
import { bn } from "./bn";
import { makeDates } from "./dates";
import { en } from "./en";

const e = makeDates("en");
const b = makeDates("bn");
it("writes dates the way the boards do", () => {
  expect([e.long("2026-12-24"), e.medium("2026-12-24"), e.range("2026-12-21", "2026-12-27"), e.range("2026-12-28", "2027-01-03")]).toEqual(["Thursday, 24 December", "Thursday, 24 Dec", "21–27 Dec", "28 Dec – 3 Jan"]);
  expect(b.long("2026-12-24")).toBe("বৃহস্পতিবার, 24 ডিসেম্বর");
});
it("writes times in India's time", () => {
  expect(e.weekdayTime("2026-12-27T12:42:00Z")).toBe("Sunday, 6:12\u00a0PM");
  expect(b.time("2026-12-27T12:42:00Z")).toBe("সন্ধে 6:12");
  expect(e.dayOf("2026-12-26T20:00:00Z")).toBe("27 Dec");
});
it("says the drawn Bengali lines", () => {
  expect(bn.today.afterBatch("5\u00a0PM")).toBe("5টার ব্যাচ কেমন হলো?");
  expect(bn.today.afterBatch("6:30\u00a0PM")).toBe("6:30-এর ব্যাচ কেমন হলো?");
  expect(bn.today.questions(2)).toBe("2টো ছোট প্রশ্ন");
  expect(bn.messages.read("রিয়া")).toBe("রিয়ার মেসেজ পড়ুন");
  expect(bn.messages.to("রিয়া", "মিসেস সেন", "bn")).toBe("মিসেস সেনকে, বাংলায়");
  expect(bn.question.from("বৃহস্পতিবার", null)).toBe("বৃহস্পতিবারের নোট");
  expect(en.messages.to("Riya", null, "bn")).toBe("Riya's parent, in বাংলা");
});
