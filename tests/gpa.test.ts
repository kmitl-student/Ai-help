import { describe, expect, it } from "vitest";
import { calculateGpa } from "@/lib/gpa";

describe("calculateGpa", () => {
  it("weights by credits", () => {
    expect(calculateGpa([{ credits: 3, grade: "A" }, { credits: 1, grade: "C" }])).toBe(3.5);
  });
  it("truncates to 2 decimals like the registrar", () => {
    expect(calculateGpa([{ credits: 3, grade: "A" }, { credits: 3, grade: "B+" }, { credits: 3, grade: "C+" }])).toBe(3.33);
  });
  it("skips courses without a grade", () => {
    expect(calculateGpa([{ credits: 3, grade: "B" }, { credits: 3, grade: null }])).toBe(3);
  });
  it("returns null with no graded courses", () => {
    expect(calculateGpa([])).toBeNull();
  });
});
