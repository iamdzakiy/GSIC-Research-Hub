"use client";
// Settings: six closed sections that say what is inside them. Everything saves by itself.
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Loader2, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/ui/Toast";
import SaveStatus from "@/components/motion/SaveStatus";
import AvatarPicker from "@/components/settings/AvatarPicker";
import SkillPicker from "@/components/settings/SkillPicker";
import NimField from "@/components/portal/NimField";
import ProfileMeter from "@/components/journey/ProfileMeter";
import { btnPrimary, btnSecondary, chip, input } from "@/components/hub/buttons";
import { callApi } from "@/components/teams/shared";
import { focusField } from "@/lib/focus-field";
import { useAutosave } from "@/lib/hooks/useAutosave";
import { isItb, parseNim } from "@/lib/nim";
import { FACULTY_MAJOR_MAP, FACULTY_NAMES, type UserProfile } from "@/lib/types";
import { FIELDS, HARD_SKILLS, INTERESTS, PKM_ROLES, PREFERRED_ROLES, SOFT_SKILLS, YEARS, labelOf } from "@/lib/profile-options";
import { profileUpdateSchema } from "@/lib/validation/profile";
import { deleteAccount, removeCv, updateUserProfile, uploadAvatar, uploadCv } from "@/services/userService";
import { COMPETITION_CATEGORIES } from "@/lib/competitions";
import { NOTIFY_KINDS } from "@/lib/notify-kinds";
import { supabase } from "@/lib/supabaseClient";
import { cn } from "@/lib/cn";

type Ach = { title: string; year?: number; result?: string };
type Values = {
  name: string; bio: string; nim: string; institution: string; faculty: string; major: string; year: number;
  whatsapp: string; linkedinUrl: string; lineId: string; githubUrl: string; portfolioUrl: string;
  skills: string[]; softSkills: string[]; preferredRole: string; pkmRole: string; fields: string[]; interests: string[]; competitionInterests: string[];
  username: string; headline: string; openToTeam: boolean; directoryVisible: boolean; achievements: Ach[];
};
type Section = "basics" | "contact" | "skills" | "hub" | "notifications" | "account";

/** Which section holds a field, by the id used in links such as /settings#linkedin. Old section names keep working. */
const HOME: Record<string, Section> = {
  profile: "basics", photo: "basics", "st-name": "basics", nim: "basics", institution: "basics", faculty: "basics", major: "basics", year: "basics", "st-bio": "basics",
  whatsapp: "contact", linkedin: "contact", lineId: "contact", githubUrl: "contact", "st-port": "contact", cv: "contact", interests: "skills",
  "st-user": "hub", "st-head": "hub", "st-ach": "hub", basics: "basics", contact: "contact", skills: "skills", hub: "hub", notifications: "notifications", account: "account",
};
/** Error key to the element on screen. */
const AT: Record<string, { id: string; label: string }> = {
  name: { id: "st-name", label: "Full name" }, nim: { id: "nim", label: "NIM" }, institution: { id: "institution", label: "University" }, faculty: { id: "faculty", label: "Faculty" }, major: { id: "major", label: "Major" }, bio: { id: "st-bio", label: "Bio" },
  whatsapp: { id: "whatsapp", label: "WhatsApp" }, linkedinUrl: { id: "linkedin", label: "LinkedIn" }, lineId: { id: "lineId", label: "ID Line" }, githubUrl: { id: "githubUrl", label: "GitHub" }, portfolioUrl: { id: "st-port", label: "Portfolio" },
  username: { id: "st-user", label: "Username" }, headline: { id: "st-head", label: "Headline" }, achievements: { id: "st-ach", label: "Achievements" },
};
const TOGETHER: (keyof Values)[][] = [["faculty", "major"], ["nim", "institution"]];
const fromProfile = (u: UserProfile): Values => ({
  name: u.name ?? "", bio: u.bio ?? "", nim: u.nim ?? "", institution: u.institution ?? "ITB", faculty: u.faculty ?? "", major: u.major ?? "", year: u.year ?? new Date().getFullYear(),
  whatsapp: u.whatsapp ?? "", linkedinUrl: u.linkedinUrl ?? "", lineId: u.lineId ?? "", githubUrl: u.githubUrl ?? "", portfolioUrl: u.portfolioUrl ?? "",
  skills: u.skills ?? [], softSkills: u.softSkills ?? [], preferredRole: u.preferredRole ?? "", pkmRole: u.pkmRole ?? "", fields: u.fields ?? [], interests: u.interests ?? [], competitionInterests: u.competitionInterests ?? [],
  username: u.username ?? "", headline: u.headline ?? "", openToTeam: u.openToTeam ?? true, directoryVisible: u.directoryVisible ?? true, achievements: u.achievements ?? [],
});
const items = (a: readonly string[]) => a.map((x) => ({ id: x, label: x }));

function Fold({ id, title, summary, open, bad, onToggle, children }: { id: Section; title: string; summary: string; open: boolean; bad: number; onToggle: () => void; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white">
      <h2>
        <button type="button" aria-expanded={open} aria-controls={`${id}-body`} onClick={onToggle} className="flex min-h-[4.5rem] w-full items-center gap-4 rounded-2xl px-5 py-3 text-left sm:px-7">
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-semibold text-ink">{title}</span>
            <span className="block truncate text-sm font-normal text-ink-3">{bad ? <span className="font-medium text-rose-700">{bad} to fix</span> : summary}</span>
          </span>
          <ChevronDown className={cn("h-5 w-5 shrink-0 text-ink-3 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      </h2>
      {open && <div id={`${id}-body`} className="fade-in space-y-6 border-t border-slate-100 px-5 py-6 sm:px-7">{children}</div>}
    </section>
  );
}
function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span><span className="block text-sm font-medium text-ink">{label}</span>{hint && <span className="mt-0.5 block text-xs text-ink-3">{hint}</span>}</span>
      <span className="relative mt-0.5 shrink-0">
        <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="block h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600 peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}


export default function SettingsClient() {
  const { user, userProfile, loading, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [v, setV] = useState<Values | null>(null);
  const [open, setOpen] = useState<Set<Section>>(new Set());
  const [prefs, setPrefs] = useState<Record<string, boolean> | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState("");
  const [cvError, setCvError] = useState("");

  useEffect(() => { if (userProfile) setV((cur) => cur ?? fromProfile(userProfile)); }, [userProfile]);
  const send = useCallback(async (patch: Partial<Values>) => {
    if (!user) return;
    const clean: Record<string, unknown> = { ...patch };
    for (const k of ["preferredRole", "pkmRole", "githubUrl", "portfolioUrl"]) if (k in clean) clean[k] = clean[k] || null;
    if (patch.achievements) clean.achievements = patch.achievements.filter((a) => a.title.trim());
    await updateUserProfile(user.id, clean as Partial<UserProfile>);
    void refreshProfile();
  }, [user, refreshProfile]);
  // An achievement without a title is still being typed; leave it out of the check.
  const values = useMemo(() => v && { ...v, achievements: v.achievements.filter((a) => a.title.trim()) }, [v]);
  const auto = useAutosave<Values>({ values, schema: profileUpdateSchema, together: TOGETHER, send });

  // A link such as /settings#whatsapp opens the right section and lands on that field.
  const ready = !loading && !!v;
  const reveal = useCallback((id: string) => {
    const home = HOME[id];
    if (!home) return;
    setOpen((o) => new Set(o).add(home));
    setTimeout(() => { if (id in { basics: 1, contact: 1, skills: 1, hub: 1, notifications: 1, account: 1, profile: 1, photo: 1 }) document.getElementById(home)?.scrollIntoView({ block: "start" }); else focusField(id); }, 60);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const go = () => reveal(window.location.hash.slice(1));
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [ready, reveal]);
  useEffect(() => {
    if (!user) return;
    void callApi<{ prefs: Record<string, boolean>; isAdmin: boolean }>("/api/me/notify-prefs").then((r) => { if (r.ok) { setPrefs(r.data.prefs); setIsAdmin(r.data.isAdmin); } });
  }, [user]);

  if (loading || (user && !v)) return <div className="space-y-3" aria-busy="true">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-[4.5rem] animate-pulse rounded-2xl bg-white" />)}</div>;
  if (!user || !userProfile || !v) return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <p className="font-display text-lg font-semibold text-ink">Sign in to edit your settings</p>
      <Link href="/auth?mode=signin&next=/settings" className={cn(btnPrimary, "mt-5")}>Sign in</Link>
    </div>
  );

  const set = (patch: Partial<Values>) => setV((p) => (p ? { ...p, ...patch } : p));
  const errs = auto.errors;
  const bad = (s: Section) => Object.keys(errs).filter((k) => AT[k] && HOME[AT[k]!.id] === s).length;
  const fold = (id: Section, title: string, summary: string) => ({ id, title, summary: summary || "Nothing here yet", open: open.has(id), bad: bad(id), onToggle: () => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; }) });
  const Err = ({ k }: { k: string }) => (errs[k] ? <p id={`${AT[k]?.id}-err`} role="alert" className="mt-1.5 text-xs text-rose-600">{errs[k]}</p> : null);
  const text = (k: keyof Values & keyof typeof AT, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> & { optional?: boolean; help?: string } = {}) => {
    const { optional, help, ...rest } = extra;
    return (
      <div>
        <label htmlFor={AT[k]!.id} className="mb-1.5 block text-sm font-medium text-ink">{label}{optional && <span className="font-normal text-ink-3"> (optional)</span>}</label>
        <input id={AT[k]!.id} value={String(v[k] ?? "")} onChange={(e) => set({ [k]: e.target.value } as Partial<Values>)} aria-invalid={!!errs[k]} aria-describedby={errs[k] ? `${AT[k]!.id}-err` : undefined} className={input(!!errs[k])} {...rest} />
        {errs[k] ? <Err k={k} /> : help ? <p className="mt-1.5 text-xs text-ink-3">{help}</p> : null}
      </div>
    );
  };
  const itb = isItb(v.institution);
  const setNim = (nim: string) => { const n = itb ? parseNim(nim) : null; set({ nim, ...(n?.valid && n.faculty && n.major ? { faculty: n.faculty, major: n.major } : {}), ...(n?.valid && n.intakeYear ? { year: n.intakeYear } : {}) }); };
  const setAch = (achievements: Ach[]) => set({ achievements });
  const pickOne = (k: "preferredRole" | "pkmRole", opts: readonly { id: string; label: string }[]) => <div className="mt-2 flex flex-wrap gap-2">{opts.map((r) => <button key={r.id} type="button" aria-pressed={v[k] === r.id} onClick={() => set({ [k]: v[k] === r.id ? "" : r.id } as Partial<Values>)} className={cn(chip(v[k] === r.id), "min-h-10")}>{r.label}</button>)}</div>;
  const toFix = Object.keys(errs).filter((k) => AT[k]);

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <ProfileMeter profile={userProfile} />
      <div className="sticky top-16 z-20 -mx-4 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 border-b border-slate-200 bg-slate-50 px-4 py-2 sm:mx-0 sm:px-1">
        <p className="text-sm text-ink-3">Changes save by themselves.</p>
        <SaveStatus state={auto.state} className="ml-auto" />
        {toFix.length > 0 && <p className="w-full text-sm text-rose-700">Not saved yet: {toFix.map((k, i) => <span key={k}>{i > 0 && ", "}<button type="button" onClick={() => reveal(AT[k]!.id)} className="font-semibold underline">{AT[k]!.label}</button></span>)}</p>}
        {errs.form && <p role="alert" className="w-full text-sm text-rose-700">{errs.form} <button type="button" onClick={() => void auto.flush()} className="font-semibold underline">Try again</button></p>}
      </div>

      <Fold {...fold("basics", "You", [v.name, v.major, v.nim].filter(Boolean).join(", "))}>
        <AvatarPicker name={userProfile.name} current={userProfile.avatarUrl}
          onUpload={async (b) => { await uploadAvatar(b); await refreshProfile(); toast("success", "Photo updated."); }}
          onPreset={async (url) => { await updateUserProfile(user.id, { avatarUrl: url } as Partial<UserProfile>); await refreshProfile(); toast("success", "Photo updated."); }} />
        {text("name", "Full name", { autoComplete: "name" })}
        <div>
          <NimField institution={v.institution} value={v.nim} onChange={setNim} error={errs.nim} />
          <button type="button" onClick={() => set({ institution: itb ? " " : "ITB" })} className="mt-1 text-xs font-medium text-brand-700 hover:underline">{itb ? "Not from ITB?" : "I am from ITB"}</button>
        </div>
        {!itb && text("institution", "University", { autoComplete: "organization" })}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="faculty" className="mb-1.5 block text-sm font-medium text-ink">Faculty or school</label>
            <select id="faculty" value={v.faculty} onChange={(e) => set({ faculty: e.target.value, major: "" })} className={input(!!errs.faculty)}>
              <option value="">Select faculty or school</option>
              {Object.entries(FACULTY_NAMES).map(([code, name]) => <option key={code} value={code}>{code} · {name}</option>)}
            </select>
            <Err k="faculty" />
          </div>
          <div>
            <label htmlFor="major" className="mb-1.5 block text-sm font-medium text-ink">Major</label>
            <select id="major" value={v.major} disabled={!v.faculty} onChange={(e) => set({ major: e.target.value })} className={input(!!errs.major)}>
              <option value="">{v.faculty ? "Select major" : "Choose a faculty first"}</option>
              {(FACULTY_MAJOR_MAP[v.faculty] ?? []).map((m) => <option key={m.code} value={m.name}>{m.name}</option>)}
            </select>
            <Err k="major" />
          </div>
          <div>
            <label htmlFor="year" className="mb-1.5 block text-sm font-medium text-ink">Intake year</label>
            <select id="year" value={v.year} onChange={(e) => set({ year: Number(e.target.value) })} className={input()}>{YEARS.map((y) => <option key={y} value={y}>{y}</option>)}</select>
          </div>
        </div>
        <div>
          <label htmlFor="st-bio" className="mb-1.5 block text-sm font-medium text-ink">Bio <span className="font-normal text-ink-3">(optional)</span></label>
          <textarea id="st-bio" rows={3} maxLength={500} value={v.bio} onChange={(e) => set({ bio: e.target.value })} className={cn(input(), "h-auto py-2.5")} />
        </div>
      </Fold>

      <Fold {...fold("contact", "Contact and links", [v.whatsapp && "WhatsApp", v.linkedinUrl && "LinkedIn", v.lineId && "ID Line", userProfile.hasCv && "CV"].filter(Boolean).join(", "))}>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("whatsapp", "WhatsApp", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "0812 3456 7890", help: "Any format works." })}
          {text("lineId", "ID Line", { autoComplete: "off" })}
          {text("linkedinUrl", "LinkedIn", { inputMode: "url", placeholder: "linkedin.com/in/your-name" })}
          {text("githubUrl", "GitHub", { inputMode: "url", placeholder: "github.com/your-name", optional: true })}
          {text("portfolioUrl", "Portfolio", { inputMode: "url", placeholder: "https://", optional: true })}
        </div>
        <div>
          <label htmlFor="cv" className="mb-1.5 block text-sm font-medium text-ink">CV <span className="font-normal text-ink-3">(optional)</span></label>
          <input id="cv" type="file" accept="application/pdf" disabled={saving === "cv"} className="block w-full text-sm text-slate-600 file:mr-3 file:h-11 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (f.type !== "application/pdf" || f.size > 5 * 1024 * 1024) return setCvError("Use a PDF of 5 MB or less.");
              setCvError(""); setSaving("cv");
              try { await uploadCv(f); await refreshProfile(); toast("success", "CV saved."); } catch (x) { setCvError(x instanceof Error ? x.message : "Could not upload. Try again."); } finally { setSaving(""); }
            }} />
          <p className="mt-1.5 text-xs text-ink-3">{saving === "cv" ? "Uploading" : userProfile.hasCv ? "A CV is on file." : "PDF, up to 5 MB."} Only people you accept or apply to can open it.</p>
          {cvError && <p role="alert" className="mt-1.5 text-xs text-rose-600">{cvError}</p>}
          {userProfile.hasCv && <button type="button" onClick={async () => { await removeCv().catch(() => undefined); await refreshProfile(); }} className="mt-2 min-h-11 text-sm font-medium text-rose-700 underline sm:min-h-0">Remove CV</button>}
        </div>
      </Fold>

      <Fold {...fold("skills", "Skills and interests", [labelOf(PREFERRED_ROLES, v.preferredRole), v.skills.length + v.softSkills.length > 0 && `${v.skills.length + v.softSkills.length} skills`, v.interests.length > 0 && `${v.interests.length} interests`].filter(Boolean).join(", "))}>
        <div role="group" aria-label="Preferred team role"><p className="text-sm font-medium text-ink">Role you take in a team</p>{pickOne("preferredRole", PREFERRED_ROLES)}{v.preferredRole && <p className="mt-2 text-sm text-ink-3">{PREFERRED_ROLES.find((r) => r.id === v.preferredRole)?.hint}</p>}</div>
        <div role="group" aria-label="Role in PKM"><p className="text-sm font-medium text-ink">Role in PKM</p>{pickOne("pkmRole", PKM_ROLES)}</div>
        <SkillPicker title="Hard skills" items={items(HARD_SKILLS)} selected={v.skills} max={12} onChange={(skills) => set({ skills })} />
        <SkillPicker title="Soft skills" items={items(SOFT_SKILLS)} selected={v.softSkills} max={8} onChange={(softSkills) => set({ softSkills })} />
        <SkillPicker title="Fields" items={FIELDS} selected={v.fields} max={3} onChange={(fields) => set({ fields })} />
        <div id="interests" tabIndex={-1}><SkillPicker title="Interests" items={INTERESTS} selected={v.interests} max={8} onChange={(interests) => set({ interests })} /></div>
        <SkillPicker title="Competitions you want" items={COMPETITION_CATEGORIES} selected={v.competitionInterests} max={8} onChange={(competitionInterests) => set({ competitionInterests })} />
      </Fold>

      <Fold {...fold("hub", "Public profile", [v.username && `/u/${v.username}`, v.directoryVisible ? "in the directory" : "hidden from the directory"].filter(Boolean).join(", "))}>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("username", "Username", { autoComplete: "off", onChange: (e) => set({ username: e.target.value.toLowerCase() }) })}
          {text("headline", "Headline", { maxLength: 80, placeholder: "IE 2025, BCC analyst" })}
        </div>
        <div className="divide-y divide-slate-100">
          <Toggle on={v.openToTeam} onChange={(openToTeam) => set({ openToTeam })} label="Open to joining a team" hint="Shows a badge on your profile." />
          <Toggle on={v.directoryVisible} onChange={(directoryVisible) => set({ directoryVisible })} label="Show me in the member directory" hint="People can find you by skill and role. Your email, WhatsApp and ID Line are never shown there." />
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-ink">Achievements <span className="font-normal text-ink-3">(up to 5)</span></legend>
          <ul id="st-ach" tabIndex={-1} className="mt-2 space-y-3">
            {v.achievements.map((a, i) => (
              <li key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[1fr_5rem_8rem_auto]">
                <input aria-label="Title" value={a.title} onChange={(e) => setAch(v.achievements.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} placeholder="Shopee Code League" className={cn(input(), "col-span-3 sm:col-span-1")} />
                <input aria-label="Year" type="number" value={a.year ?? ""} onChange={(e) => setAch(v.achievements.map((x, j) => (j === i ? { ...x, year: e.target.value ? +e.target.value : undefined } : x)))} placeholder="2026" className={input()} />
                <input aria-label="Result" value={a.result ?? ""} onChange={(e) => setAch(v.achievements.map((x, j) => (j === i ? { ...x, result: e.target.value } : x)))} placeholder="Finalist" className={input()} />
                <button type="button" onClick={() => setAch(v.achievements.filter((_, j) => j !== i))} aria-label={`Remove ${a.title || "achievement"}`} className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-3 hover:bg-slate-100"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
          <Err k="achievements" />
          {v.achievements.length < 5 && <button type="button" onClick={() => setAch([...v.achievements, { title: "" }])} className={cn(btnSecondary, "mt-3")}><Plus className="h-4 w-4" aria-hidden="true" />Add</button>}
        </fieldset>
      </Fold>

      <Fold {...fold("notifications", "Email", prefs ? `${Object.entries(NOTIFY_KINDS).filter(([k, x]) => (!x.admin || isAdmin) && prefs[k] !== false).length} kinds on` : "Loading")}>
        <p className="text-sm text-ink-3">Sent to {userProfile.email}. Account emails such as password resets always arrive.</p>
          {!prefs ? <div className="h-40 animate-pulse rounded-lg bg-paper" /> : (
            <div className="divide-y divide-slate-100">
              {Object.entries(NOTIFY_KINDS).filter(([, v]) => !v.admin || isAdmin).map(([k, v]) => (
                <Toggle key={k} on={prefs[k] !== false} label={v.label} onChange={async (on) => {
                  setPrefs({ ...prefs, [k]: on });
                  const r = await callApi("/api/me/notify-prefs", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [k]: on }) });
                  if (!r.ok) { setPrefs((p) => ({ ...p!, [k]: !on })); toast("error", r.error); }
                }} />
              ))}
            </div>
          )}
      </Fold>

      <Fold {...fold("account", "Account", userProfile.email)}>
          <div className="flex flex-wrap gap-2">
            <Link href="/auth?mode=forgot" className={btnSecondary}>Change password</Link>
            <button type="button" onClick={() => supabase.auth.signOut()} className={btnSecondary}>Sign out</button>
          </div>
          <div className="mt-8 rounded-xl border border-rose-200 bg-rose-50/60 p-5">
            <h3 className="font-semibold text-rose-900">Delete account</h3>
            <p className="mt-1 text-sm leading-6 text-rose-900/80">Closes your partner posts, withdraws your responses, removes your photo and CV, and clears your row in the matching sheet. This cannot be undone.</p>
            <label htmlFor="st-del" className="mt-4 block text-sm text-rose-900">Type <span className="font-mono">{userProfile.email}</span> to confirm</label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <input id="st-del" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={cn(input(), "max-w-sm")} autoComplete="off" />
              <button type="button" disabled={confirm.trim().toLowerCase() !== userProfile.email.toLowerCase() || saving === "delete"}
                onClick={async () => { setSaving("delete"); try { await deleteAccount(confirm.trim()); await supabase.auth.signOut(); window.location.href = "/?deleted=1"; } catch (e) { toast("error", e instanceof Error ? e.message : "Could not delete."); setSaving(""); } }}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50">
                {saving === "delete" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Delete my account
              </button>
            </div>
          </div>
      </Fold>
    </div>
  );
}
