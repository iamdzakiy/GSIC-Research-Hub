import { describe, expect, it } from "vitest";
import { profileFromNim, registerSchema, resetPasswordSchema } from "@/lib/validation/auth";
import { applySchema, createCallSchema } from "@/lib/validation/teams";

describe("sign-up", () => {
  const base = { name: "Ayu Lestari", email: "A@itb.ac.id", password: "Str0ngpass!", confirm: "Str0ngpass!", nim: "135 24 001", whatsapp: "0812-3456-7890" };
  const now = new Date();
  it("accepts a complete sign-up", () => {
    const r = registerSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data).toMatchObject({ email: "a@itb.ac.id", whatsapp: "6281234567890", institution: "ITB" });
  });
  it("asks for the password twice and points at the second one when they differ", () => {
    for (const confirm of ["", "Str0ngpass?", undefined]) {
      const r = registerSchema.safeParse({ ...base, confirm });
      expect(!r.success && r.error.issues[0]?.path[0]).toBe("confirm");
    }
  });
  it("points at the NIM when it is wrong", () => {
    const r = registerSchema.safeParse({ ...base, nim: "123" });
    expect(!r.success && r.error.issues[0]?.path[0]).toBe("nim");
  });
  it("reads faculty, major and year from an ITB NIM only", () => {
    const yy = String(now.getFullYear() - 1).slice(-2);
    expect(profileFromNim("ITB", `135${yy}001`)).toMatchObject({ faculty: "STEI", year: now.getFullYear() - 1 });
    expect(profileFromNim("UI", `135${yy}001`)).toEqual({});
  });
  it("rejects a mismatched repeat when resetting a password", () => {
    const r = resetPasswordSchema.safeParse({ password: "Str0ngpass!", confirm: "Str0ngpass?" });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues.some((i) => i.path[0] === "confirm")).toBe(true);
  });
});

describe("partner posts", () => {
  const base = { title: "Need a modeler", competition: "BCC UI", rolesNeeded: ["Financial Modeler"], slots: 1, description: "We are building a case deck.", deadline: new Date(Date.now() + 7 * 864e5) };
  it("accepts free-text roles and skills", () => {
    const r = createCallSchema.safeParse({ ...base, skillsNeeded: ["Excel"], kind: "looking_for_team" });
    expect(r.success).toBe(true);
  });
  it("caps roles at four", () => {
    expect(createCallSchema.safeParse({ ...base, rolesNeeded: ["a1", "b2", "c3", "d4", "e5"] }).success).toBe(false);
  });
  it("responses need a role and a note", () => {
    expect(applySchema.safeParse({ role: "Analyst", message: "I did two BCCs last year." }).success).toBe(true);
    expect(applySchema.safeParse({ role: "", message: "short" }).success).toBe(false);
  });
});
