export const GRADE_POINTS = {
  A: 4,
  "B+": 3.5,
  B: 3,
  "C+": 2.5,
  C: 2,
  "D+": 1.5,
  D: 1,
  F: 0,
} as const;

export type Grade = keyof typeof GRADE_POINTS;
export type GradedCourse = { credits: number; grade: Grade | null };

/** GPA on a 4.00 scale, weighted by credits. Courses without a grade are skipped. */
export function calculateGpa(courses: GradedCourse[]): number | null {
  let points = 0;
  let credits = 0;
  for (const c of courses) {
    if (!c.grade || c.credits <= 0) continue;
    points += GRADE_POINTS[c.grade] * c.credits;
    credits += c.credits;
  }
  if (credits === 0) return null;
  return Math.floor((points / credits) * 100) / 100;
}
