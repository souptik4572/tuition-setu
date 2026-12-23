import { expect, it } from "vitest";
import { differingWords } from "./differing-words";

it("shows only what is in doubt, and never an empty choice", () => {
  expect(differingWords("Riya 12/20 good", "Riya 17/20 good")).toEqual(["12/20", "17/20"]);
  expect(differingWords("Riya 12", "Riya 12 absent")).toEqual(["12", "12 absent"]);
  expect(differingWords("Tanmoy", "Tanmay")).toEqual(["Tanmoy", "Tanmay"]);
});
