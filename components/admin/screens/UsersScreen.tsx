"use client";
import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Empty, Panel, Rows, control, day, smallBtn } from "@/components/admin/ui";
import { useToast } from "@/components/ui/Toast";
import { FACULTY_MAJOR_MAP, type UserProfile } from "@/lib/types";
import { searchUsers } from "@/services/userService";

const SIZE = 50;
const cell = (c: unknown) => { const s = String(c ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };

export default function UsersScreen() {
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const [f, setF] = useState({ q: "", faculty: "", majorCode: "", verified: "", page: 1 });
  const [data, setData] = useState<{ users: UserProfile[]; total: number } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const seq = useRef(0);
  useEffect(() => { const t = setTimeout(() => setF((x) => (x.q === q.trim() ? x : { ...x, q: q.trim(), page: 1 })), 250); return () => clearTimeout(t); }, [q]);
  useEffect(() => {
    const mine = ++seq.current;
    setError("");
    searchUsers({ ...f, pageSize: SIZE }).then((d) => { if (mine === seq.current) setData(d); }).catch((e: Error) => { if (mine === seq.current) setError(e.message); });
  }, [f]);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, page: 1, ...p }));
  const pages = data ? Math.max(1, Math.ceil(data.total / SIZE)) : 1;
  const majors = f.faculty ? (FACULTY_MAJOR_MAP[f.faculty] ?? []) : Object.values(FACULTY_MAJOR_MAP).flat();

  const exportCsv = async () => {
    setBusy(true);
    try {
      const rows: UserProfile[] = [];
      for (let page = 1; ; page++) { const r = await searchUsers({ ...f, page, pageSize: 100 }); rows.push(...r.users); if (!r.users.length || rows.length >= r.total) break; }
      const csv = [["NIM", "Name", "Email", "Faculty", "Major", "Major Code", "Verified", "Role", "Created"], ...rows.map((u) => [u.nim, u.name, u.email, u.faculty, u.major, u.majorCode, u.isVerified ? "Yes" : "No", u.role, u.createdAt])].map((r) => r.map(cell).join(",")).join("\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const a = document.createElement("a"); a.href = url; a.download = `gsic-users-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(url);
      toast("success", `${rows.length} people exported.`);
    } catch (e) { toast("error", e instanceof Error ? e.message : "Could not export."); } finally { setBusy(false); }
  };

  return (
    <Panel title="Users" count={data?.total} action={<button type="button" disabled={busy || !data?.total} onClick={() => void exportCsv()} className={smallBtn}><Download className="h-4 w-4" aria-hidden="true" />{busy ? "Exporting" : "Export these"}</button>}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_9rem_12rem_9rem]">
        <input type="search" aria-label="Search by name, NIM or email" placeholder="Name, NIM or email" value={q} onChange={(e) => setQ(e.target.value)} className={control} />
        <select aria-label="Faculty" value={f.faculty} onChange={(e) => set({ faculty: e.target.value, majorCode: "" })} className={control}><option value="">Every faculty</option>{Object.keys(FACULTY_MAJOR_MAP).map((x) => <option key={x}>{x}</option>)}</select>
        <select aria-label="Major" value={f.majorCode} onChange={(e) => set({ majorCode: e.target.value })} className={control}><option value="">Every major</option>{majors.map((m) => <option key={m.code} value={m.code}>{m.name}</option>)}</select>
        <select aria-label="Verified" value={f.verified} onChange={(e) => set({ verified: e.target.value })} className={control}><option value="">Any status</option><option value="verified">Verified</option><option value="unverified">Not verified</option></select>
      </div>
      <p role="status" className="sr-only">{data ? `${data.total} people` : ""}</p>
      {error ? <p role="alert" className="mt-5 text-sm">{error} <button type="button" onClick={() => setF({ ...f })} className="font-semibold text-brand-700 underline">Try again</button></p> : !data ? <div className="mt-5"><Rows n={8} /></div> : !data.users.length ? <div className="mt-5"><Empty>Nobody matches that.</Empty></div> : (
        <>
          <ul className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
            {data.users.map((u) => (
              <li key={u.uid} className="grid gap-x-4 gap-y-0.5 py-3 text-sm md:grid-cols-[7rem_minmax(0,1.2fr)_minmax(0,1.2fr)_8rem]">
                <span className="tnum text-ink-3">{u.nim || "No NIM"}</span>
                <span className="min-w-0"><span className="block truncate font-semibold">{u.name || "No name"}{u.role === "admin" && <span className="ml-2 text-xs font-medium text-brand-700">Admin</span>}</span><span className="block truncate text-ink-3">{[u.major, u.faculty].filter(Boolean).join(", ") || "No major"}</span></span>
                <span className="min-w-0 truncate text-ink-2">{u.email}</span>
                <span className="text-ink-3">{u.isVerified ? "Verified" : "Not verified"}<span className="block text-xs">Joined {day(u.createdAt)}</span></span>
              </li>
            ))}
          </ul>
          {pages > 1 && <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3"><button type="button" disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })} className={smallBtn}>Previous</button><p className="tnum text-sm text-ink-3">Page {f.page} of {pages}</p><button type="button" disabled={f.page >= pages} onClick={() => setF({ ...f, page: f.page + 1 })} className={smallBtn}>Next</button></nav>}
        </>
      )}
    </Panel>
  );
}
