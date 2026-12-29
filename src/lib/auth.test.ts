import { describe, expect, it } from "vitest";
import { PASSWORD_MIN, authErrorMessage, cleanCode, passwordProblem, safeNextPath } from "./auth";

describe("passwordProblem", () => {
  it("accepts passwords from the minimum length up to 72 characters", () => {
    expect(passwordProblem("a".repeat(PASSWORD_MIN))).toBeNull();
    expect(passwordProblem("a".repeat(72))).toBeNull();
  });

  it("rejects passwords that are too short or too long", () => {
    expect(passwordProblem("")).toMatch(/at least/);
    expect(passwordProblem("a".repeat(PASSWORD_MIN - 1))).toMatch(/at least/);
    expect(passwordProblem("a".repeat(73))).toMatch(/too long/);
  });

  it("measures the maximum in bytes, like the server does", () => {
    expect(passwordProblem("é".repeat(37))).toMatch(/too long/); // 37 characters, 74 bytes
  });
});

describe("cleanCode", () => {
  it.each([
    ["123456", "123456"],
    [" 123 456 ", "123456"],
    ["12-34-56", "123456"],
    ["abc", ""],
  ])("turns %j into %j", (raw, expected) => {
    expect(cleanCode(raw)).toBe(expected);
  });
});

describe("safeNextPath", () => {
  it.each(["/", "/sell", "/listings/abc?reported=1", "/messages/1#latest"])("keeps %s", (path) => {
    expect(safeNextPath(path)).toBe(path);
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "/x/..//evil.example",
    "javascript:alert(1)",
    "sell",
    "",
    undefined,
    null,
    ["/sell"],
  ])("sends %j to the home page", (raw) => {
    expect(safeNextPath(raw)).toBe("/");
  });
});

describe("authErrorMessage", () => {
  it("explains errors we know about", () => {
    expect(authErrorMessage({ code: "invalid_credentials" })).toMatch(/don't match/);
    expect(authErrorMessage({ status: 429 })).toMatch(/Too many tries/);
  });

  it("falls back to a general message", () => {
    expect(authErrorMessage({ code: "brand_new_error" })).toMatch(/Something went wrong/);
    expect(authErrorMessage({ code: "toString" })).toMatch(/Something went wrong/);
    expect(authErrorMessage({})).toMatch(/Something went wrong/);
  });
});
