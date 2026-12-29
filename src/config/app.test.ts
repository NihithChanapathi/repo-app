import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BRAND_COLORS, CATEGORIES, categoryLabel, schoolDomain } from "./app";

describe("schoolDomain", () => {
  it.each([
    ["student@ncsu.edu", "ncsu.edu"],
    ["student@wfu.edu", "wfu.edu"],
    ["jane@students.ncsu.edu", "students.ncsu.edu"],
    ["  Jane.Doe@NCSU.EDU  ", "ncsu.edu"],
  ])("accepts %s", (email, domain) => {
    expect(schoolDomain(email)).toBe(domain);
  });

  it.each([
    ["a personal address", "me@gmail.com"],
    ["the wrong top-level domain", "me@ncsu.com"],
    ["a look-alike that starts with a real domain", "me@ncsu.edu.evil.com"],
    ["a longer ending", "me@ncsu.education"],
    ["another country's schools", "me@school.edu.au"],
    ["a second @ that hides a fake domain", "me@evil.com@ncsu.edu"],
    ["no school name", "me@.edu"],
    ["no @ sign", "ncsu.edu"],
    ["nothing before the @", "@ncsu.edu"],
    ["an empty string", ""],
  ])("rejects %s", (_label, email) => {
    expect(schoolDomain(email)).toBeNull();
  });
});

describe("categoryLabel", () => {
  it("returns the readable label for a known category", () => {
    expect(categoryLabel("parking")).toBe("Parking passes");
  });

  it("falls back to the raw id for an unknown category", () => {
    expect(categoryLabel("mystery")).toBe("mystery");
  });
});

describe("brand colors", () => {
  it.each(Object.entries(BRAND_COLORS))("%s matches globals.css", (name, value) => {
    const css = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");
    expect(css).toContain(`--color-${name}: ${value};`);
  });
});

describe("config stays consistent with the database schema", () => {
  const sql = readdirSync(resolve(process.cwd(), "supabase/migrations")).filter((f) => f.endsWith(".sql")).sort().map((f) => readFileSync(resolve(process.cwd(), "supabase/migrations", f), "utf8")).join("\n");

  it("school ids and domains are unique", () => {
    const rows = [...sql.matchAll(/^\s*\('([a-z0-9-]+)',\s*'(?:[^']|'')+',\s*'([a-z0-9.-]+\.edu)'\)/gm)];
    expect(rows.length).toBeGreaterThan(2000);
    expect(new Set(rows.map((r) => r[1])).size).toBe(rows.length);
    expect(new Set(rows.map((r) => r[2])).size).toBe(rows.length);
  });

  it("the category list matches the database enum", () => {
    const block = sql.match(/listing_category as enum\s*\(([^)]*)\)/)?.[1] ?? "";
    const inDatabase = [...block.matchAll(/'([a-z]+)'/g)].map((m) => m[1]).sort();
    const inApp = CATEGORIES.map((c) => c.id).sort();
    expect(inApp).toEqual(inDatabase);
  });
});
