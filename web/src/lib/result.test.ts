import { describe, expect, it } from "vitest";
import { isNewBest } from "./result";

describe("isNewBest", () => {
  it("needs a positive score above the best", () => {
    expect(isNewBest(5, 3)).toBe(true);
    expect(isNewBest(3, 3)).toBe(false);
    expect(isNewBest(0, 0)).toBe(false);
  });
});
