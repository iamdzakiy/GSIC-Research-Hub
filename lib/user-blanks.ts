// What an unanswered profile question looks like in a database that refuses NULL. Readers treat all of these as "not filled in".
const BLANK: Record<string, () => unknown> = {
  faculty: () => "", major: () => "", majorCode: () => "", whatsapp: () => "", linkedinUrl: () => "", lineId: () => "",
  headline: () => "", bio: () => "", avatarUrl: () => "", portfolioUrl: () => "", githubUrl: () => "", cvPath: () => "", preferredRole: () => "", pkmRole: () => "",
  skills: () => [], softSkills: () => [], interests: () => [], fields: () => [], competitionInterests: () => [], achievements: () => [], notifyPrefs: () => ({}),
  year: () => new Date().getFullYear(),
};
/** Columns that Prisma or the caller always sends. */
const HANDLED = new Set(["id", "htaId", "email", "classcardTheme", "institution", "openToTeam", "directoryVisible", "isVerified", "role", "emailConfirmed", "provider", "createdAt", "updatedAt"]);

/** Columns the schema leaves optional; a database that requires one of them is out of step. */
export const isOptionalUserColumn = (c: string) => !HANDLED.has(c);

/** Adds a blank for every required column that has no value yet. NIM and username are unique, so those are never made up. */
export function fillBlanks(data: Record<string, unknown>, required: string[]): { data: Record<string, unknown>; filled: string[]; unfilled: string[] } {
  const out = { ...data };
  const filled: string[] = [];
  const unfilled: string[] = [];
  for (const c of required) {
    if (HANDLED.has(c) || (out[c] !== null && out[c] !== undefined)) continue;
    const blank = BLANK[c];
    if (blank) { out[c] = blank(); filled.push(c); } else unfilled.push(c);
  }
  return { data: out, filled, unfilled };
}
