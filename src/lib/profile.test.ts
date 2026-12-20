import { describe, expect, it } from "vitest";
import { DISPLAY_NAME_MAX, validateDisplayName } from "./profile";

describe("validateDisplayName", () => {
  it.each([
    ["Alex", "Alex"],
    ["  Alex Kim  ", "Alex Kim"],
    ["A", "A"],
    ["a".repeat(DISPLAY_NAME_MAX), "a".repeat(DISPLAY_NAME_MAX)],
    [`  ${"a".repeat(DISPLAY_NAME_MAX)}  `, "a".repeat(DISPLAY_NAME_MAX)],
  ])("accepts %j as %j", (raw, expected) => {
    expect(validateDisplayName(raw)).toEqual({ ok: true, value: expected });
  });

  it.each([[""], ["   "], ["\n\t"], [null], [undefined], [42]])("rejects empty value %j", (raw) => {
    expect(validateDisplayName(raw)).toEqual({ ok: false, error: "Enter a display name." });
  });

  it("rejects names longer than 50 characters", () => {
    const result = validateDisplayName("a".repeat(DISPLAY_NAME_MAX + 1));
    expect(result.ok).toBe(false);
  });

  it("counts an emoji as one character, like the database does", () => {
    expect(validateDisplayName("🐺".repeat(DISPLAY_NAME_MAX)).ok).toBe(true);
    expect(validateDisplayName("🐺".repeat(DISPLAY_NAME_MAX + 1)).ok).toBe(false);
  });
});
