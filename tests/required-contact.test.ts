import { describe, expect, it } from "vitest";
import { sandboxAnswers, bootcampAnswers } from "@/lib/validation/events";
import { lineIdSchema, whatsappSchema } from "@/lib/validation/profile";

describe("required contact fields", () => {
  it("rejects an empty WhatsApp number or Line ID", () => {
    expect(whatsappSchema.safeParse("").success).toBe(false);
    expect(whatsappSchema.safeParse("123").success).toBe(false);
    expect(whatsappSchema.safeParse("+62 812 3456 7890").success).toBe(true);
    for (const typed of ["081234567890", "81234567890", "6281234567890", "+62 812-3456-7890", "(0812) 3456.7890", "+62 0812 3456 7890"]) {
      expect(whatsappSchema.parse(typed)).toBe("6281234567890");
    }
    expect(whatsappSchema.parse("+1 415 555 0100")).toBe("14155550100");
    expect(whatsappSchema.safeParse("08abc").success).toBe(false);
    for (const id of ["budi123", "budi santoso", "@gsic", "+62812"]) expect(lineIdSchema.safeParse(id).success).toBe(true);
    expect(lineIdSchema.safeParse(" ").success).toBe(false);
    expect(lineIdSchema.safeParse("ayu.line").success).toBe(true);
  });
  it("requires the group confirmation to register", () => {
    expect(sandboxAnswers.safeParse({}).success).toBe(false);
    expect(sandboxAnswers.safeParse({ groupJoined: false }).success).toBe(false);
    expect(sandboxAnswers.safeParse({ groupJoined: true }).success).toBe(true);
    expect(bootcampAnswers.safeParse({ scheme: "PKM-RE", needsTeam: true }).success).toBe(false);
    expect(bootcampAnswers.safeParse({ scheme: "PKM-RE", needsTeam: true, groupJoined: true }).success).toBe(true);
  });
});
