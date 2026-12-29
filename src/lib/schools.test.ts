import { describe, expect, it } from "vitest";
import { domainCandidates, searchPattern } from "./schools";

describe("domainCandidates", () => {
  it("lists the domain and each parent, but never plain edu", () => {
    expect(domainCandidates("mail.cs.duke.edu")).toEqual(["mail.cs.duke.edu", "cs.duke.edu", "duke.edu"]);
    expect(domainCandidates("wfu.edu")).toEqual(["wfu.edu"]);
  });
});

describe("searchPattern", () => {
  it("tidies spaces and keeps accents", () => {
    expect(searchPattern("  wake   forest ")).toBe("wake forest");
    expect(searchPattern("Bogotá")).toBe("Bogotá");
  });

  it("neutralizes characters that would change the query", () => {
    expect(searchPattern("a&t")).toBe("a_t");
    expect(searchPattern("x%,id.eq.1)")).toBe("x__id_eq_1_");
  });
});
