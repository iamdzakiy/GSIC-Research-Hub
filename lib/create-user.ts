import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { fillBlanks } from "@/lib/user-blanks";

/**
 * Creates the profile row, or refreshes it when the account already has one.
 *
 * Sign-up leaves optional fields empty. The schema allows that, but a database that was not updated with it can still
 * have NOT NULL on some of those columns. The insert then fails with P2011, so the empty fields that this database
 * insists on are sent as blanks and the insert is tried once more.
 */
export async function upsertUser(args: { where: { id: string }; update: Prisma.UserUncheckedUpdateInput; create: Prisma.UserUncheckedCreateInput }) {
  try {
    return await prisma.user.upsert(args);
  } catch (e) {
    if ((e as { code?: string }).code !== "P2011") throw e;
    const { data, filled, unfilled } = fillBlanks({ ...args.create }, await requiredUserColumns());
    console.error("[create-user] P2011. Columns this database requires and sign-up left empty:", [...filled, ...unfilled].join(", ") || "none found", unfilled.length ? `(cannot fill ${unfilled.join(", ")})` : "");
    return await prisma.user.upsert({ ...args, create: data as Prisma.UserUncheckedCreateInput });
  }
}

/** Names of the User columns that do not accept NULL in the connected database. */
export async function requiredUserColumns(): Promise<string[]> {
  const rows = await prisma.$queryRaw<{ column_name: string }[]>`
    SELECT column_name::text AS column_name FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'User' AND is_nullable = 'NO'`;
  return rows.map((r) => r.column_name);
}
