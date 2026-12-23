import { expect, it } from "vitest";
import { readContactName } from "./contact-name";

it.each([
  ["Riya r Ma", { student: "Riya" }],
  ["Riya-r Ma", { student: "Riya" }],
  ["Riya's Mother", { student: "Riya" }],
  ["Arjun er baba", { student: "Arjun" }],
  ["Kabir ke papa", { student: "Kabir" }],
  ["Kabir Ma", { student: "Kabir" }],
  ["রিয়ার মা", { student: "রিয়া" }],
  ["Mrs Sen", { parent: "Mrs Sen" }],
  ["Sujata Sen", null],
  ["Ma", null],
])("%s", (saved, expected) => expect(readContactName(saved)).toEqual(expected));
