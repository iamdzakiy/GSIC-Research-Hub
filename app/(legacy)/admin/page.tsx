"use client";
// The admin shell: which screen is open, what waits, and the lists several screens share. Each screen lives in its own file.
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Download, Shield } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import Navbar from "@/components/Navbar";
import AdminNav, { hashToTab, tabToHash } from "@/components/admin/AdminNav";
import AdminToday, { type QueueItem } from "@/components/admin/AdminToday";
import { Rows, smallBtn } from "@/components/admin/ui";
import LogoLoader from "@/components/hub/LogoLoader";
import { useToast } from "@/components/ui/Toast";
import { apiFetch } from "@/lib/apiFetch";
import { canLeave, hasUnsaved } from "@/lib/hooks/useUnsavedGuard";
import type { Document, GSICEvent, Opportunity, Speaker, Test } from "@/lib/types";
import { getDocuments } from "@/services/documents";
import { getEvents } from "@/services/events";
import { getOpportunities } from "@/services/opportunities";
import { getSpeakers } from "@/services/speakers";
import { getTests } from "@/services/tests";

const OpportunitiesScreen = dynamic(() => import("@/components/admin/screens/OpportunitiesScreen"), { ssr: false, loading: () => <Rows /> });
const EventsScreen = dynamic(() => import("@/components/admin/screens/EventsScreen"), { ssr: false, loading: () => <Rows /> });
const SpeakersScreen = dynamic(() => import("@/components/admin/screens/SpeakersScreen"), { ssr: false, loading: () => <Rows /> });
const UsersScreen = dynamic(() => import("@/components/admin/screens/UsersScreen"), { ssr: false, loading: () => <Rows /> });
const DocumentsScreen = dynamic(() => import("@/components/admin/screens/DocumentsScreen"), { ssr: false, loading: () => <Rows /> });
const BlogManager = dynamic(() => import("@/components/admin/BlogManager"), { ssr: false, loading: () => <Rows /> });
const LinksManager = dynamic(() => import("@/components/admin/LinksManager"), { ssr: false, loading: () => <Rows /> });
const GalleryManager = dynamic(() => import("@/components/admin/GalleryManager"), { ssr: false, loading: () => <Rows /> });
const DataSyncPanel = dynamic(() => import("@/components/admin/DataSyncPanel"), { ssr: false, loading: () => <Rows /> });
const GrowthPanel = dynamic(() => import("@/components/admin/GrowthPanel"), { ssr: false, loading: () => <Rows /> });
const HubOpsPanel = dynamic(() => import("@/components/admin/HubOpsPanel"), { ssr: false, loading: () => <Rows /> });
const OpportunityInbox = dynamic(() => import("@/components/admin/OpportunityInbox"), { ssr: false, loading: () => <Rows /> });
const AssessmentsPanel = dynamic(() => import("@/components/admin/AssessmentsPanel"), { ssr: false, loading: () => <Rows /> });
const ResultsPanel = dynamic(() => import("@/components/admin/ResultsPanel"), { ssr: false, loading: () => <Rows /> });
const OpportunityEditor = dynamic(() => import("@/components/admin/OpportunityEditor"), { ssr: false });

const ALL = { pageSize: 100 };

export default function AdminPage() {
  const { loading, isAdmin } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState("tabToday");
  const tabRef = useRef(tab);
  tabRef.current = tab;
  const [queue, setQueue] = useState<QueueItem[] | null>(null);
  const [queueError, setQueueError] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [events, setEvents] = useState<GSICEvent[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [editor, setEditor] = useState<{ key: number; open: boolean; opp: Opportunity | null }>({ key: 0, open: false, opp: null });
  const [saved, setSaved] = useState(0);
  const [storyId, setStoryId] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    setQueueError("");
    try {
      const r = await apiFetch("/api/admin/today");
      if (!r.ok) throw new Error();
      setQueue(((await r.json()) as { queue: QueueItem[] }).queue);
    } catch { setQueueError("Could not check what is waiting."); }
  }, []);
  const loadLists = useCallback(async () => {
    // One failing list must not blank the others.
    const r = await Promise.allSettled([getEvents(ALL).then(setEvents), getTests(ALL).then(setTests), getDocuments(ALL).then(setDocuments), getSpeakers(ALL).then(setSpeakers)]);
    setLoadError(r.some((x) => x.status === "rejected"));
  }, []);

  // The open screen lives in the URL hash, so reload, bookmarks and the back button all work.
  const openTab = useCallback(async (id: string) => {
    if (id === tabRef.current || !(await canLeave())) return;
    window.history.pushState(window.history.state, "", tabToHash(id));
    setStoryId(null);
    setTab(id);
    window.scrollTo({ top: 0 });
  }, []);
  useEffect(() => {
    const sync = async () => {
      const next = hashToTab(window.location.hash) ?? "tabToday";
      if (next === tabRef.current) return;
      if (hasUnsaved()) {
        // Stay on the form until the answer is in, then follow the browser.
        window.history.pushState(window.history.state, "", tabToHash(tabRef.current));
        if (!(await canLeave())) return;
        window.history.replaceState(window.history.state, "", tabToHash(next));
      }
      setTab(next);
    };
    void sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => { window.removeEventListener("popstate", sync); window.removeEventListener("hashchange", sync); };
  }, []);
  useEffect(() => { if (isAdmin) void loadLists(); }, [isAdmin, loadLists]);
  useEffect(() => { if (isAdmin) void loadQueue(); }, [isAdmin, tab, saved, loadQueue]);

  const edit = (opp: Opportunity | null) => setEditor((e) => ({ key: e.key + 1, open: true, opp }));
  const editById = async (id: string | null) => {
    if (!id) return edit(null);
    try {
      const r = await apiFetch(`/api/opportunities?slug=${encodeURIComponent(id)}`);
      const row = r.ok ? ((await r.json()) as Opportunity[])[0] : null;
      if (row) edit(row); else toast("error", "Could not open this listing. Try again.");
    } catch { toast("error", "Could not open this listing. Try again."); }
  };
  const exportAll = async () => {
    try {
      const opportunities: Opportunity[] = [];
      for (let page = 1; ; page++) { const l = await getOpportunities({ page, pageSize: 100 }); opportunities.push(...l); if (l.length < 100) break; }
      const url = URL.createObjectURL(new Blob([JSON.stringify({ opportunities, events, tests, documents }, null, 2)], { type: "application/json" }));
      const a = document.createElement("a"); a.href = url; a.download = `gsic-admin-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
      toast("success", "Backup downloaded.");
    } catch { toast("error", "Could not make the backup. Try again."); }
  };

  if (loading) return <LogoLoader label="Loading admin" />;
  if (!isAdmin) return (
    <div className="min-h-screen pt-16"><Navbar />
      <div className="mx-auto max-w-md px-4 py-20 text-center"><Shield className="mx-auto h-12 w-12 text-ink-3" aria-hidden="true" /><h1 className="mt-4 font-display text-2xl font-bold">This page is for admins</h1><p className="mt-2 text-sm text-ink-2">Sign in with an admin account, or ask the GSIC team for access.</p></div>
    </div>
  );

  const badges: Record<string, number> = {};
  for (const q of queue ?? []) if (q.count) badges[q.tab] = (badges[q.tab] ?? 0) + q.count;
  return (
    <div className="min-h-screen pt-16">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 lg:mb-8">
          <div><h1 className="font-display text-3xl font-extrabold tracking-tight text-ink">Admin</h1><p className="mt-1 text-sm text-ink-3">Clear what is waiting, then keep the hub current.</p></div>
          <button type="button" onClick={() => void exportAll()} className={smallBtn}><Download className="h-4 w-4" aria-hidden="true" />Download a backup</button>
        </div>
        <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
          <AdminNav active={tab} onSelect={(id) => void openTab(id)} badges={badges} />
          <div className="min-w-0">
            {loadError && <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><span>Some admin data did not load, so the lists below may be empty or old.</span><button type="button" onClick={() => void loadLists()} className="font-semibold underline">Try again</button></div>}
            {tab === "tabToday" && <AdminToday key={saved} queue={queue} error={queueError} onOpen={(id) => void openTab(id)} onChanged={loadQueue} onEditDraft={(d) => edit(d as Opportunity)} onEditStory={(id) => void openTab("tabBlog").then(() => setStoryId(id))} />}
            {tab === "tabGrowth" && <GrowthPanel onReviewStories={() => void openTab("tabToday")} />}
            {tab === "tabOpps" && <OpportunitiesScreen refreshKey={saved} onEdit={(id) => void editById(id)} onImport={() => void openTab("tabInbox")} onChanged={loadQueue} />}
            {tab === "tabInbox" && <OpportunityInbox refreshKey={saved} onEdit={(d) => edit(d as Opportunity)} />}
            {tab === "tabEvents" && <EventsScreen events={events} setEvents={setEvents} reload={loadLists} />}
            {tab === "tabSpeakers" && <SpeakersScreen speakers={speakers} reload={loadLists} />}
            {tab === "tabTests" && <AssessmentsPanel events={events} tests={tests} reload={loadLists} />}
            {tab === "tabResults" && <ResultsPanel events={events} />}
            {tab === "tabBlog" && <BlogManager openId={storyId} />}
            {tab === "tabGallery" && <GalleryManager />}
            {tab === "tabDocs" && <DocumentsScreen documents={documents} reload={loadLists} />}
            {tab === "tabLinks" && <LinksManager />}
            {tab === "tabUsers" && <UsersScreen />}
            {tab === "tabSync" && <div className="space-y-6"><HubOpsPanel /><DataSyncPanel /></div>}
          </div>
        </div>
      </main>
      {editor.open && (
        <OpportunityEditor key={editor.key} open initial={editor.opp as never} onClose={() => setEditor((e) => ({ ...e, open: false }))}
          onSaved={(title, created) => { setEditor((e) => ({ ...e, open: false })); setSaved((n) => n + 1); toast("success", `"${title}" ${created ? "is live" : "saved"}.`); }} />
      )}
    </div>
  );
}
