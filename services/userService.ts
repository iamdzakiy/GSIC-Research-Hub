import { UserProfile } from "@/lib/types";

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { supabase } = await import("@/lib/supabaseClient");
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/** Maps a Prisma User record (with `id`) to the client `UserProfile` (with `uid`). */
export function mapPrismaUserToProfile(u: any): UserProfile {
  return {
    uid: u.id,
    htaId: u.htaId || "",
    email: u.email,
    name: u.name || "",
    faculty: u.faculty || "",
    major: u.major || "",
    majorCode: u.majorCode || undefined,
    year: u.year || new Date().getFullYear(),
    whatsapp: u.whatsapp || "",
    avatarUrl: u.avatarUrl || null,
    classcardTheme: u.classcardTheme || "blue",
    skills: u.skills || [],
    softSkills: u.softSkills || [],
    interests: u.interests || [],
    preferredRole: u.preferredRole || null,
    pkmRole: u.pkmRole || null,
    fields: u.fields || [],
    institution: u.institution || "ITB",
    nim: u.nim || null,
    linkedinUrl: u.linkedinUrl || null,
    hasCv: !!(u.cvPath || u.hasCv),
    username: u.username || null,
    headline: u.headline || "",
    competitionInterests: u.competitionInterests || [],
    openToTeam: u.openToTeam ?? true,
    directoryVisible: u.directoryVisible ?? true,
    portfolioUrl: u.portfolioUrl || null,
    githubUrl: u.githubUrl || null,
    achievements: Array.isArray(u.achievements) ? u.achievements : [],
    cvUrl: u.cvUrl || null,
    bio: u.bio || "",
    isVerified: u.isVerified || false,
    role: u.role || "user",
    emailConfirmed: u.emailConfirmed || false,
    provider: u.provider || "email",
    lastSignInAt: u.lastSignInAt || null,
    createdAt: u.createdAt || new Date().toISOString(),
    updatedAt: u.updatedAt || undefined,
  };
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const res = await fetch(`/api/users/${uid}`, { headers: await getAuthHeaders() });
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error("Failed to fetch profile");
  }
  return mapPrismaUserToProfile(await res.json());
}

export async function saveUserProfile(uid: string, profile: UserProfile): Promise<void> {
  const res = await fetch(`/api/users/${uid}`, {
    method: "PUT",
    headers: await getAuthHeaders(),
    body: JSON.stringify(profile),
  });
  if (!res.ok) throw new Error("Failed to save profile");
}

export async function createUserProfile(profile: UserProfile): Promise<void> {
  const res = await fetch("/api/users", {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify(profile),
  });
  if (!res.ok) throw new Error("Failed to create profile");
}

/** Creates the signed-in user's profile row from their auth metadata (idempotent; used for accounts without a row, e.g. magic link). */
export async function ensureProfile(user: { email?: string; user_metadata?: Record<string, unknown>; app_metadata?: Record<string, unknown> }): Promise<UserProfile> {
  const meta = user.user_metadata ?? {};
  const res = await fetch("/api/users", {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify({ ...meta, email: user.email ?? "", provider: user.app_metadata?.provider ?? "email" }),
  });
  if (!res.ok) throw new Error("Failed to create profile");
  return mapPrismaUserToProfile(await res.json());
}

/** Uploads the signed-in user's CV (PDF, 5 MB max). Returns the refreshed profile. */
export async function uploadCv(file: File): Promise<UserProfile> {
  const { supabase } = await import("@/lib/supabaseClient");
  const { data } = await supabase.auth.getSession();
  const form = new FormData();
  form.set("file", file);
  const res = await fetch("/api/users/cv", { method: "POST", headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}` }, body: form });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error || "Could not upload your CV.");
  return body.profile as UserProfile;
}

/** Uploads a square avatar (webp, made by the client cropper). Returns the refreshed profile. */
export async function uploadAvatar(blob: Blob): Promise<UserProfile> {
  const { supabase } = await import("@/lib/supabaseClient");
  const { data } = await supabase.auth.getSession();
  const form = new FormData();
  form.set("file", blob, "avatar.webp");
  const res = await fetch("/api/users/avatar", { method: "POST", headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}` }, body: form });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error || "Could not upload your photo.");
  return body.profile as UserProfile;
}

export async function deleteAccount(confirmEmail: string): Promise<void> {
  const res = await fetch("/api/users/me", { method: "DELETE", headers: await getAuthHeaders(), body: JSON.stringify({ confirm: confirmEmail }) });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error || "Could not delete your account.");
}

export async function removeCv(): Promise<UserProfile> {
  const res = await fetch("/api/users/cv", { method: "DELETE", headers: await getAuthHeaders() });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.error || "Could not remove your CV.");
  return body.profile as UserProfile;
}

export interface UserQuery { q?: string; faculty?: string; majorCode?: string; verified?: string; page?: number; pageSize?: number }
export async function searchUsers(params: UserQuery): Promise<{ users: UserProfile[]; total: number }> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) qs.set(k, String(v));
  const res = await fetch(`/api/users?${qs}`, { headers: await getAuthHeaders() });
  if (!res.ok) throw new Error("Could not load users.");
  const data = (await res.json()) as { users: unknown[]; total: number };
  return { users: data.users.map(mapPrismaUserToProfile), total: data.total };
}

export async function updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<UserProfile> {
  const res = await fetch(`/api/users/${uid}`, {
    method: "PUT",
    headers: await getAuthHeaders(),
    body: JSON.stringify(updates),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    const first = err?.fieldErrors ? Object.values(err.fieldErrors as Record<string, string>)[0] : null;
    throw new Error(first || err?.error || "Failed to update profile");
  }
  return mapPrismaUserToProfile(await res.json());
}
