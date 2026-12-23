import { expect, it } from "vitest";
import { mentioned } from "./mentions";

const students = [
  { id: "riya", fullName: "Riya Sen", messageName: "রিয়া", aliases: ["Riyu"] },
  { id: "arjun", fullName: "Arjun Das", messageName: "Arjun", aliases: [] },
];
it("finds first names, names in messages and nicknames, as whole words", () => {
  expect([...mentioned("riyu 8/10", students)]).toEqual(["riya"]);
  expect([...mentioned("রিয়া ভালো করেছে, ARJUN absent", students)]).toEqual(["riya", "arjun"]);
  expect([...mentioned("Riyanka 5/10", students)]).toEqual([]);
});
