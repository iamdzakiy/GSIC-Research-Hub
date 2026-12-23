"use client";

import { useState } from "react";
import { m } from "framer-motion";
import { RefreshCw, CheckCircle2, AlertTriangle, Users, ClipboardList, TestTube2, Database } from "lucide-react";
import { triggerSync } from "@/services/sync";
import { apiFetch } from "@/lib/apiFetch";
import { cn } from "@/lib/cn";

export default function DataSyncPanel() {
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<{ success: boolean; error?: string; summary?: { users: number; registrations: number; testResults: number } } | null>(null);

  const runSync = async () => {
    if (syncing) return;
    setSyncing(true);
    setResult(null);
    try {
      const res = await triggerSync();
      setResult({ success: res.success, summary: res.summary });
    } catch (e) {
      setResult({ success: false, error: e instanceof Error ? e.message : "Sync failed." });
    } finally {
      setSyncing(false);
    }
  };

  const [sheetMsg, setSheetMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sheetBusy, setSheetBusy] = useState(false);
  const resyncMatchmaking = async () => {
    if (sheetBusy) return;
    setSheetBusy(true);
    setSheetMsg(null);
    try {
      const res = await apiFetch("/api/matchmaking/sync", { method: "POST" });
      const body = await res.json().catch(() => null);
      setSheetMsg(res.ok ? { ok: true, text: `${body.total} profiles checked: ${body.added} added, ${body.updated} updated.` } : { ok: false, text: body?.error ?? "Re-sync failed." });
    } catch {
      setSheetMsg({ ok: false, text: "Could not reach the server." });
    } finally {
      setSheetBusy(false);
    }
  };

  const configured =
    !!process.env.NEXT_PUBLIC_GOOGLE_SHEETS_CLIENT_EMAIL ||
    !!process.env.GOOGLE_SHEETS_CLIENT_EMAIL;

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 bg-white rounded-2xl p-6">
        <h3 className="font-semibold mb-2 flex items-center gap-2 font-display">
          <Database className="w-4 h-4 text-mint-800" /> Google Sheets Data Sync
        </h3>
        <p className="text-sm text-ink-3 mb-5">
          One-click sync of users, event registrations and test analytics to your Google
          Spreadsheet via the Sheets API v4.
        </p>

        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={runSync}
            disabled={syncing}
            className="flex items-center gap-2 text-sm bg-brand-600 text-white hover:bg-brand-700 text-white px-6 py-2.5 rounded-full font-medium disabled:opacity-50 transition"
          >
            <RefreshCw className={cn("w-4 h-4", syncing && "animate-spin")} />
            {syncing ? "Syncing…" : "Sync Now"}
          </button>
          {configured ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-mint-800 bg-mint-50 border border-mint-300 rounded-full px-3 py-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Sheets configured
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-warning-800 bg-warning-50 border border-warning rounded-full px-3 py-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Awaiting credentials
            </span>
          )}
        </div>

        {result && (
          <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "rounded-xl border p-4 text-sm",
              result.success
                ? "bg-mint-50 border-mint-300 text-mint-800"
                : "bg-rose-50 border-rose-200 text-rose-700"
            )}
          >
            {result.success ? (
              <div>
                <p className="font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Sync completed
                </p>
                <div className="mt-3 grid grid-cols-3 gap-3 max-w-md">
                  <Stat icon={<Users className="w-4 h-4" />} label="Users" value={result.summary?.users ?? 0} />
                  <Stat icon={<ClipboardList className="w-4 h-4" />} label="Registrations" value={result.summary?.registrations ?? 0} />
                  <Stat icon={<TestTube2 className="w-4 h-4" />} label="Test Results" value={result.summary?.testResults ?? 0} />
                </div>
              </div>
            ) : (
              <div>
                <p className="font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Sync failed
                </p>
                <p className="mt-1 text-xs text-ink-3">{result.error}</p>
              </div>
            )}
          </m.div>
        )}

        <div className="mb-6 rounded-xl border border-slate-200 p-4">
          <p className="text-sm font-medium">Match-making sheet</p>
          <p className="mt-1 text-xs text-ink-3">Pushes every profile to the "GSIC Connection Matching Team Database" tab. Rows are matched by Email; hand-typed rows are left alone.</p>
          <button onClick={resyncMatchmaking} disabled={sheetBusy} className="mt-3 inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2 text-sm hover:bg-slate-100 disabled:opacity-50">
            <RefreshCw className={cn("w-4 h-4", sheetBusy && "animate-spin")} />
            {sheetBusy ? "Re-syncing…" : "Re-sync to sheet"}
          </button>
          {sheetMsg && <p role="status" className={cn("mt-3 text-xs", sheetMsg.ok ? "text-mint-800" : "text-rose-700")}>{sheetMsg.text}</p>}
        </div>

        <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-ink-3 mb-2">Required environment variables:</p>
          <code className="text-xs text-mint-800 block whitespace-pre-wrap">
            {`GOOGLE_SHEETS_CLIENT_EMAIL\nGOOGLE_SHEETS_PRIVATE_KEY\nGOOGLE_SHEETS_SPREADSHEET_ID\nMATCHMAKING_SHEET_ID (optional)\n\nOptional sheet-title overrides:\nGOOGLE_SHEETS_SHEET_USERS, _REGISTRATIONS, _TESTRESULTS`}
          </code>
          <p className="text-xs text-ink-3 mt-2">
            Share your spreadsheet with the service account email first.
          </p>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="bg-slate-50 rounded-xl p-3 text-center">
      <div className="flex items-center justify-center gap-1.5 text-mint-800">{icon}</div>
      <p className="mt-1 text-xl font-bold text-ink font-display">{value}</p>
      <p className="text-xs text-ink-3">{label}</p>
    </div>
  );
}