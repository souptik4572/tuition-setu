import { expect, it } from "vitest";
import { bridgePaths } from "./bridge-paths";

it("has nothing built at the start and everything at the end", () => {
  expect(bridgePaths(6, 0)).toMatchObject({ built: "", unbuilt: expect.stringMatching(/^M44 96Q/) });
  expect(bridgePaths(6, 6)).toMatchObject({ unbuilt: "", built: expect.stringMatching(/346 96$/) });
  expect(bridgePaths(6, 0).strands).toHaveLength(6);
});
it("ends the built arch where the unbuilt one starts", () => {
  const { built, unbuilt } = bridgePaths(28, 11);
  expect(unbuilt.slice(1, unbuilt.indexOf("Q"))).toBe(built.split(" ").slice(-2).join(" "));
});
