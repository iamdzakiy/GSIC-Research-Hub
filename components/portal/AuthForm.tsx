"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { confetti } from "@/lib/confetti";
import { ArrowLeft, Check, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { supabase } from "@/lib/supabaseClient";
import { useToast } from "@/components/ui/Toast";
import { emailOnlySchema, fieldErrors, registerSchema, resetPasswordSchema, signInSchema } from "@/lib/validation/auth";
import { NIM_TAKEN, isItb } from "@/lib/nim";
import { ago, clearDraft, loadDraft, sanitize, saveDraft } from "@/lib/signup-draft";
import NimField, { type NimAvailability } from "@/components/portal/NimField";
import SaveStatus, { type SaveState } from "@/components/motion/SaveStatus";
import ErrorSummary from "@/components/ui/ErrorSummary";

export type AuthMode = "signin" | "signup" | "magic" | "forgot" | "reset";

const TITLES: Record<AuthMode, { h: string; p: string; cta: string }> = {
  signin: { h: "Sign in to GSIC Hub", p: "Use your email and password.", cta: "Sign in" },
  signup: { h: "Create your account", p: "About a minute. Save opportunities, get deadline reminders and join GSIC events.", cta: "Create account" },
  magic: { h: "Sign in with an email link", p: "We email you a one-time link. No password needed.", cta: "Send sign-in link" },
  forgot: { h: "Reset your password", p: "Enter your account email and we will send a reset link.", cta: "Send reset link" },
  reset: { h: "Choose a new password", p: "Pick a new password for your account.", cta: "Save password" },
};

function mapSupabaseError(msg: string): string {
  if (/invalid login/i.test(msg)) return "Incorrect email or password.";
  if (/rate limit|too many/i.test(msg)) return "Too many attempts. Try again in a few minutes.";
  return msg;
}

function strength(pw: string): { score: number; label: string } {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return { score: Math.min(s, 4), label: ["Weak", "Weak", "Fair", "Good", "Strong"][Math.min(s, 4)]! };
}

interface Sent { email: string; kind: "magic" | "reset" }

/** Post-login destination from ?next=, restricted to same-site paths (no open redirect). */
function safeNext(): string {
  try {
    const n = new URLSearchParams(window.location.search).get("next");
    return n && /^\/(?!\/)[\w\-/?=&%.]*$/.test(n) ? n : "/dashboard";
  } catch { return "/dashboard"; }
}

function hasNext(): boolean {
  try { return new URLSearchParams(window.location.search).has("next"); } catch { return false; }
}

const ERROR_FIELDS = {
  name: { id: "name", label: "Name" }, email: { id: "email", label: "Email" }, password: { id: "password", label: "Password" }, confirm: { id: "confirm", label: "Repeat password" },
  institution: { id: "institution", label: "University" }, nim: { id: "nim", label: "NIM" }, whatsapp: { id: "whatsapp", label: "WhatsApp" },
};

export default function AuthForm({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter();
  const { toast } = useToast();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [restored, setRestored] = useState<number | null>(null);
  const [draftState, setDraftState] = useState<SaveState>("idle");
  const [draftFailed, setDraftFailed] = useState(false);
  const [nimAvail, setNimAvail] = useState<NimAvailability>("idle");
  const [draftRead, setDraftRead] = useState(false);
  const [institution, setInstitution] = useState("ITB");
  const [nim, setNim] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [done, setDone] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const failed = () => setAttempt((n) => n + 1);

  useEffect(() => setMode(initialMode), [initialMode]);
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // A sign-up that was interrupted comes back by itself. The password is never stored, so that one is typed again.
  useEffect(() => {
    if (mode !== "signup" || draftRead) return;
    const d = loadDraft(window.localStorage);
    if (d && (d.name || d.email || d.nim || d.whatsapp)) {
      setName((v) => v || d.name); setEmail((v) => v || d.email); setInstitution(d.institution); setNim(d.nim); setWhatsapp(d.whatsapp);
      setRestored(d.savedAt);
    }
    setDraftRead(true);
  }, [mode, draftRead]);

  // Save as they type (debounced). Password fields are not part of the draft.
  useEffect(() => {
    if (mode !== "signup" || !draftRead || done || !(name || email || nim || whatsapp)) return;
    setDraftState("saving");
    const t = setTimeout(() => {
      const ok = saveDraft(window.localStorage, sanitize({ name, email, institution, nim, whatsapp }));
      setDraftFailed(!ok);
      setDraftState(ok ? "saved" : "error");
    }, 500);
    return () => clearTimeout(t);
  }, [name, email, institution, nim, whatsapp, mode, draftRead, done]);

  // Warn only when the browser would not store the draft.
  useEffect(() => {
    if (mode !== "signup" || done || !draftFailed) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [mode, draftFailed, done]);

  const copy = TITLES[mode];
  const touch = (k: string) => setTouched((t) => (t.has(k) ? t : new Set(t).add(k)));

  // Inline validation: once a field has been visited, re-check it as the user types.
  useEffect(() => {
    if (!touched.size) return;
    const schema = { signin: signInSchema, signup: registerSchema, magic: emailOnlySchema, forgot: emailOnlySchema, reset: resetPasswordSchema }[mode];
    const values = mode === "signup" ? { name, email, password, confirm, institution, nim, whatsapp } : { name, email, password, confirm };
    const parsed = schema.safeParse(values);
    const fe = parsed.success ? {} : fieldErrors(parsed.error);
    const keys = new Set(touched);
    setErrors((prev) => {
      const next = { ...prev };
      keys.forEach((k) => { if (fe[k]) next[k] = fe[k]!; else delete next[k]; });
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, email, password, confirm, institution, nim, whatsapp, touched, mode]);

  const pw = useMemo(() => strength(password), [password]);
  const usesPassword = mode === "signin" || mode === "signup" || mode === "reset";

  const switchMode = (m: AuthMode) => {
    setMode(m);
    setErrors({});
    setAttempt(0);
    setTouched(new Set());
    // Keep ?next= so someone who switches between Sign in and Create account still lands back on the event they came from.
    const n = new URLSearchParams(window.location.search).get("next");
    router.replace(`/auth?mode=${m}${n ? `&next=${encodeURIComponent(n)}` : ""}`, { scroll: false });
  };

  async function post(path: string, body: unknown): Promise<{ ok: boolean; message?: string; error?: string; fieldErrors?: Record<string, string>; retryAfterSec?: number }> {
    try {
      const res = await fetch(`/api/auth/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      return await res.json();
    } catch {
      return { ok: false, error: "Could not reach the server. Check your connection." };
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setErrors({});

    // 1) client-side validation (same zod schemas as the server)
    const schema = { signin: signInSchema, signup: registerSchema, magic: emailOnlySchema, forgot: emailOnlySchema, reset: resetPasswordSchema }[mode];
    const values = mode === "signup" ? { name, email, password, confirm, institution, nim, whatsapp } : { name, email, password, confirm };
    const parsed = schema.safeParse(values);
    if (!parsed.success) { setErrors(fieldErrors(parsed.error)); failed(); return; }
    if (mode === "signup" && nimAvail === "taken") { setErrors({ nim: NIM_TAKEN }); failed(); return; }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (error) {
          setErrors({ form: mapSupabaseError(error.message) });
          return;
        }
        toast("success", "Signed in.");
        confetti("signin");
        router.replace(safeNext());
        return;
      }

      if (mode === "reset") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          setErrors({ form: /session/i.test(error.message) ? "This link has expired. Request a new reset link." : mapSupabaseError(error.message) });
          return;
        }
        toast("success", "Password updated.");
        router.replace(safeNext());
        return;
      }

      const endpoint = { signup: "register", magic: "magic-link", forgot: "forgot-password" }[mode];
      const res = await post(endpoint, values);
      if (!res.ok) {
        if (res.fieldErrors) setErrors(res.fieldErrors);
        setErrors((p) => ({ ...p, form: res.error ?? "Something went wrong." }));
        failed();
        if (res.retryAfterSec) setCooldown(Math.min(res.retryAfterSec, 600));
        return;
      }
      if (mode === "signup") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (error) {
          setErrors({ form: "Your account was created, but we could not sign you in. Try signing in." });
          return;
        }
        clearDraft(window.localStorage);
        confetti("signup");
        setDone(name.trim().split(/\s+/)[0] || "there");
        setTimeout(() => router.replace(hasNext() ? safeNext() : "/dashboard?welcome=1"), 900);
        return;
      }
      setSent({ email: email.trim().toLowerCase(), kind: mode === "magic" ? "magic" : "reset" });
      setCooldown(60);
    } finally {
      setLoading(false);
    }
  }

  async function resend(kind: Sent["kind"], to: string) {
    if (cooldown > 0 || loading) return;
    setLoading(true);
    const path = kind === "magic" ? "magic-link" : "forgot-password";
    const res = await post(path, { email: to });
    setLoading(false);
    if (res.ok) {
      toast("success", "Email sent again.");
      setCooldown(60);
    } else {
      toast("error", res.error ?? "Could not resend the email.");
      if (res.retryAfterSec) setCooldown(Math.min(res.retryAfterSec, 600));
    }
  }

  const input = (id: string, hasErr: boolean) =>
    cn(
      "h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2",
      hasErr ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : "border-slate-300 focus:border-brand-600 focus:ring-brand-600/20"
    ) + (id === "password" || id === "confirm" ? " pr-11" : "");

  if (done) {
    return (
      <div className="step-in py-6 text-center" role="status">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mint-100 text-mint-800"><Check className="h-7 w-7" aria-hidden="true" /></span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 font-heading">Welcome, {done}</h1>
        <p className="mt-2 text-sm text-slate-600">Your account is ready.</p>
      </div>
    );
  }

  // ---------- "email sent" confirmation ----------
  if (sent) {
    const label = sent.kind === "magic" ? "sign-in" : "password reset";
    return (
      <div className="text-center" role="status">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
          <MailCheck className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 font-heading">Check your inbox</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          If <span className="font-medium text-slate-900">{sent.email}</span> can be used, a {label} link is on its way. Check your spam folder too.
        </p>
        <button
          type="button"
          onClick={() => resend(sent.kind, sent.email)}
          disabled={cooldown > 0 || loading}
          className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend email"}
        </button>
        <button type="button" onClick={() => { setSent(null); switchMode("signin"); }} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to sign in
        </button>
      </div>
    );
  }

  const Err = ({ k }: { k: string }) => (errors[k] ? <p id={`${k}-err`} className="mt-1.5 text-xs text-rose-600">{errors[k]}</p> : null);

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-heading">{copy.h}</h1>
      <p className="mt-1.5 text-sm text-slate-600">{copy.p}</p>
      {mode === "signup" && restored && (
        <p role="status" className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-sm text-slate-800">
          <span>We kept what you typed {ago(restored)}. Only the password is missing.</span>
          <button type="button" onClick={() => { clearDraft(window.localStorage); setName(""); setEmail(""); setNim(""); setWhatsapp(""); setInstitution("ITB"); setRestored(null); setDraftState("idle"); }} className="min-h-11 font-medium text-brand-700 underline sm:min-h-0">Start over</button>
        </p>
      )}

      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        <ErrorSummary errors={errors} fields={ERROR_FIELDS} attempt={attempt} />
        {errors.form && (
          <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800">
            {errors.form}
            {cooldown > 0 && <span className="mt-1 block text-xs">Try again in {cooldown}s.</span>}
          </div>
        )}

        <div key={mode} className="step-in space-y-4">
        {mode === "signup" && (
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
            <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => touch("name")} placeholder="As on your student card" className={input("name", !!errors.name)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} />
            <Err k="name" />
          </div>
        )}

        {mode !== "reset" && (
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
            <input id="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => touch("email")} placeholder="you@gmail.com" className={input("email", !!errors.email)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} />
            <Err k="email" />
          </div>
        )}

        {usesPassword && (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium text-slate-700">{mode === "reset" ? "New password" : "Password"}</label>
              {mode === "signin" && (
                <button type="button" onClick={() => switchMode("forgot")} className="text-xs font-medium text-brand-700 hover:underline">Forgot password?</button>
              )}
            </div>
            <div className="relative">
              <input id="password" type={show ? "text" : "password"} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} onBlur={() => touch("password")} placeholder={mode === "signin" ? "Your password" : "8+ characters, letters and a number"} className={input("password", !!errors.password)} aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-err" : undefined} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-500 hover:text-slate-600">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Err k="password" />
            {mode !== "signin" && password && (
              <div className="mt-2" aria-live="polite">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <span key={i} className={cn("h-1 flex-1 rounded-full", i <= pw.score ? (pw.score <= 1 ? "bg-rose-400" : pw.score === 2 ? "bg-amber-400" : "bg-emerald-500") : "bg-slate-200")} />
                  ))}
                </div>
                <p className="mt-1 text-xs text-slate-500">Strength: {pw.label}</p>
              </div>
            )}
          </div>
        )}

        {(mode === "reset" || mode === "signup") && (
          <div>
            <label htmlFor="confirm" className="mb-1.5 block text-sm font-medium text-slate-700">Repeat password</label>
            <input id="confirm" type={show ? "text" : "password"} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} onBlur={() => touch("confirm")} className={input("confirm", !!errors.confirm)} aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? "confirm-err" : undefined} />
            <Err k="confirm" />
            {!errors.confirm && confirm && confirm === password && <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-emerald-700" role="status"><Check className="h-3.5 w-3.5" aria-hidden="true" />Passwords match</p>}
          </div>
        )}

        {mode === "signup" && (
          <>
            {!isItb(institution) && (
              <div>
                <label htmlFor="institution" className="mb-1.5 block text-sm font-medium text-slate-700">University</label>
                <input id="institution" value={institution} onChange={(e) => setInstitution(e.target.value)} onBlur={() => touch("institution")} autoComplete="organization" className={input("institution", !!errors.institution)} aria-invalid={!!errors.institution} aria-describedby={errors.institution ? "institution-err" : undefined} />
                <Err k="institution" />
              </div>
            )}
            <div>
              <NimField institution={institution} value={nim} onChange={setNim} error={errors.nim} onAvailability={setNimAvail} hint="We read your faculty, major and year from it." />
              <button type="button" onClick={() => { setInstitution(isItb(institution) ? " " : "ITB"); setNim(""); }} className="mt-1 min-h-11 text-xs font-medium text-brand-700 hover:underline sm:min-h-0">{isItb(institution) ? "Not from ITB?" : "I am from ITB"}</button>
            </div>
            <div>
              <label htmlFor="whatsapp" className="mb-1.5 block text-sm font-medium text-slate-700">WhatsApp</label>
              <input id="whatsapp" type="tel" inputMode="tel" autoComplete="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} onBlur={() => touch("whatsapp")} placeholder="0812 3456 7890" className={input("whatsapp", !!errors.whatsapp)} aria-invalid={!!errors.whatsapp} aria-describedby={errors.whatsapp ? "whatsapp-err" : "whatsapp-help"} />
              {errors.whatsapp ? <Err k="whatsapp" /> : <p id="whatsapp-help" className="mt-1.5 text-xs text-slate-500">Any format works. Only shown to people you team up with.</p>}
            </div>
          </>
        )}
        </div>

        <button type="submit" disabled={loading} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70">
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {loading ? "Working" : copy.cta}
        </button>
        {mode === "signup" && <SaveStatus state={draftState} />}
      </form>

      <div className="mt-6 space-y-3 text-center text-sm text-slate-600">
        {mode === "signin" && (
          <>
            <button type="button" onClick={() => switchMode("magic")} className="font-medium text-brand-700 hover:underline">Sign in with an email link</button>
            <p>No account yet? <button type="button" onClick={() => switchMode("signup")} className="font-medium text-brand-700 hover:underline">Create one</button></p>
          </>
        )}
        {mode === "signup" && <p>Already have an account? <button type="button" onClick={() => switchMode("signin")} className="font-medium text-brand-700 hover:underline">Sign in</button></p>}
        {(mode === "magic" || mode === "forgot") && (
          <button type="button" onClick={() => switchMode("signin")} className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to sign in
          </button>
        )}
        {mode === "reset" && <Link href="/auth?mode=signin" className="font-medium text-brand-700 hover:underline">Back to sign in</Link>}
      </div>
    </div>
  );
}
