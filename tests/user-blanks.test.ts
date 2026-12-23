import { describe, expect, it } from "vitest";
import { fillBlanks } from "../lib/user-blanks";

describe("sign-up on a database with stricter columns", () => {
  it("fills only what is required and missing", () => {
    const r = fillBlanks({ id: "u", email: "a@b.c", faculty: "STEI", preferredRole: null }, ["id", "email", "faculty", "linkedinUrl", "skills", "preferredRole"]);
    expect(r.data).toEqual({ id: "u", email: "a@b.c", faculty: "STEI", linkedinUrl: "", skills: [], preferredRole: "" });
    expect(r.unfilled).toEqual([]);
  });
  it("never makes up a NIM or username", () => {
    const r = fillBlanks({ id: "u" }, ["nim", "username"]);
    expect(r.data).toEqual({ id: "u" });
    expect(r.unfilled).toEqual(["nim", "username"]);
  });
});
