import { describe, expect, it } from "vitest";
import { countdown, shouldRemind, urgency } from "@/lib/deadline";

const now = new Date("2026-12-11T10:00:00+07:00");
const inHours = (h: number) => new Date(now.getTime() + h * 3600_000);

describe("urgency", () => {
  it("classifies deadlines", () => {
    expect(urgency(null, now)).toBe("none");
    expect(urgency(inHours(-1), now)).toBe("overdue");
    expect(urgency(inHours(5), now)).toBe("today");
    expect(urgency(inHours(48), now)).toBe("soon");
    expect(urgency(inHours(100), now)).toBe("later");
  });
});

describe("countdown", () => {
  it("formats Thai text", () => {
    expect(countdown(inHours(53), now)).toBe("อีก 2 วัน 5 ชม.");
    expect(countdown(inHours(-3), now)).toBe("เลยกำหนด 3 ชม.");
    expect(countdown(inHours(0.5), now)).toBe("อีก 30 นาที");
  });
});

describe("shouldRemind", () => {
  it("fires once in the matching hour", () => {
    expect(shouldRemind(inHours(24.5), 24, now)).toBe(true);
    expect(shouldRemind(inHours(25.5), 24, now)).toBe(false);
    expect(shouldRemind(inHours(23.5), 24, now)).toBe(false);
  });
});
