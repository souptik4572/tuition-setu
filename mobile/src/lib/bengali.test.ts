import { expect, it } from "vitest";
import { countBn, possessiveBn, toBn } from "./bengali";

it("joins the possessive ending the way it's said", () => {
  expect(["রিয়া", "তন্ময়", "অর্জুন", "Riya", "Arjun"].map(possessiveBn)).toEqual(["রিয়ার", "তন্ময়ের", "অর্জুনের", "Riya-র", "Arjun-এর"]);
  expect([toBn("মিসেস সেন"), toBn("Mrs Sen")]).toEqual(["মিসেস সেনকে", "Mrs Sen-কে"]);
});
it("counts", () => expect([1, 2, 3, 4, 5].map(countBn)).toEqual(["1টা", "2টো", "3টে", "4টে", "5টা"]));
