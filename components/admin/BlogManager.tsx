"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { m } from "framer-motion";
import { Plus, Edit3, Trash2, Pencil, Globe, FileWarning, Save, Clock, ImagePlus, X, Loader2 } from "lucide-react";
import { BlogPost, PostStatus } from "@/lib/types";
import { createBlogPost, updateBlogPost, deleteBlogPost, CreateBlogInput } from "@/services/blog";
import TipTapEditor, { uploadImage } from "@/components/ui/TipTapEditor";
import { getAuthHeaders } from "@/lib/apiFetch";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/ui/Toast";
import { deleteWithConfirm } from "@/components/admin/ui";
import { useDialog } from "@/lib/hooks/useDialog";
import { canLeave, useUnsavedGuard } from "@/lib/hooks/useUnsavedGuard";
import { BLOG_SERIES, needsSources } from "@/lib/validation/blog";

interface Draft {
  title: string;
  content: string;
  excerpt: string;
  coverImage: string;
  tags: string;
  slug: string;
  status: "draft" | "published";
  series: string;
  seriesOrder: string;
  lang: "id" | "en";
  byline: string;
  reviewer: string;
  checkedAt: string;
}

const emptyDraft = (): Draft => ({
  title: "",
  content: "<p></p>",
  excerpt: "",
  coverImage: "",
  tags: "",
  slug: "",
  status: "draft",
  series: "",
  seriesOrder: "",
  lang: "id",
  byline: "",
  reviewer: "",
  checkedAt: "",
});

function fmtDate(d?: string): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export default function BlogManager({ openId }: { openId?: string | null }) {
  const { toast } = useToast();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coverBusy, setCoverBusy] = useState(false);
  const [builtIn, setBuiltIn] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | PostStatus>("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const get = async (status: string): Promise<BlogPost[]> => {
        const r = await fetch(`/api/blog?status=${status}&pageSize=100`, { headers });
        if (!r.ok) throw new Error(`Could not load ${status} posts (${r.status})`);
        return (await r.json()).posts ?? [];
      };
      const [drafts, published] = await Promise.all([get("draft"), get("published")]);
      setPosts([...published, ...drafts]);
      setError(null);
      const seed = await fetch("/api/admin/blog/seed", { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      setBuiltIn(seed?.pending ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load posts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const start = useRef("");
  const dirty = editorOpen && JSON.stringify(draft) !== start.current;
  useUnsavedGuard(dirty);
  const box = useRef<HTMLDivElement>(null);
  const close = async () => { if (!dirty || (await canLeave())) setEditorOpen(false); };
  useDialog(box, editorOpen, () => void close());

  // Coming from Today: open the story that was picked there.
  const opened = useRef<string | null>(null);
  useEffect(() => {
    const p = openId && opened.current !== openId ? posts.find((x) => x.id === openId) : null;
    if (p) { opened.current = p.id; openEdit(p); }
  });

  const publishBuiltIn = async () => {
    setPublishing(true);
    try {
      const r = await fetch("/api/admin/blog/seed", { method: "POST", headers: await getAuthHeaders() });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.error ?? `Could not publish (${r.status})`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not publish.");
    } finally {
      setPublishing(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    const d = emptyDraft();
    start.current = JSON.stringify(d);
    setDraft(d);
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingId(post.id);
    const d: Draft = {
      title: post.title,
      content: post.content,
      excerpt: post.excerpt || "",
      coverImage: post.coverImage || "",
      tags: (post.tags || []).join(", "),
      slug: post.slug,
      status: post.status,
      series: post.series ?? "",
      seriesOrder: post.seriesOrder?.toString() ?? "",
      lang: post.lang === "en" ? "en" : "id",
      byline: post.byline ?? "",
      reviewer: post.reviewer ?? "",
      checkedAt: post.checkedAt?.slice(0, 10) ?? "",
    };
    start.current = JSON.stringify(d);
    setDraft(d);
    setError(null);
    setEditorOpen(true);
  };

  const toggleStatus = async (post: BlogPost) => {
    const next: PostStatus = post.status === "published" ? "draft" : "published";
    try {
      await updateBlogPost(post.id, { status: next });
      toast("success", next === "published" ? `"${post.title}" is on the blog.` : `"${post.title}" is a draft again.`, { label: "Undo", onClick: () => void updateBlogPost(post.id, { status: post.status }).then(load) });
    } catch (e) { toast("error", e instanceof Error ? e.message : "Could not save."); }
    await load();
  };

  const remove = async (post: BlogPost) => {
    if (await deleteWithConfirm(post.title, () => deleteBlogPost(post.id), toast)) await load();
  };

  const save = async () => {
    if (!draft.title.trim() || !draft.content || draft.content === "<p></p>") {
      setError("A title and some content are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload: CreateBlogInput = {
        title: draft.title.trim(),
        content: draft.content,
        excerpt: draft.excerpt.trim() || undefined,
        coverImage: draft.coverImage.trim() || undefined,
        tags: draft.tags.split(",").map((t) => t.trim()).filter(Boolean),
        slug: draft.slug.trim() || undefined,
        status: draft.status,
        series: draft.series.trim() || null,
        seriesOrder: draft.seriesOrder ? Number(draft.seriesOrder) : null,
        lang: draft.lang,
        byline: draft.byline.trim() || null,
        reviewer: draft.reviewer.trim() || null,
        checkedAt: draft.checkedAt || null,
      };
      if (editingId) {
        await updateBlogPost(editingId, payload);
      } else {
        await createBlogPost(payload);
      }
      setEditorOpen(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the post.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = activeFilter === "all" ? posts : posts.filter((p) => p.status === activeFilter);
  const ordered = [...filtered].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return (
    <div className="space-y-6">
      <div className="border border-slate-200 bg-white rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-semibold flex items-center gap-2 font-display">
            <Pencil className="w-4 h-4 text-mint-800" /> Blog Posts ({posts.length})
          </h3>
          <button
            onClick={openCreate}
            className="flex items-center gap-1 text-sm bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-full font-medium transition"
          >
            <Plus className="w-4 h-4" /> New Post
          </button>
        </div>

        {builtIn > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-mint-300 bg-mint-50 px-4 py-3 text-sm">
            <p><strong>{builtIn}</strong> built-in {builtIn === 1 ? "article is" : "articles are"} not on the blog yet.</p>
            <button type="button" onClick={publishBuiltIn} disabled={publishing} className="rounded-full bg-mint px-4 py-2 font-semibold text-navy disabled:opacity-60">{publishing ? "Publishing…" : "Publish them now"}</button>
          </div>
        )}

        <div className="flex gap-2 mb-4">
          {(["all", "published", "draft"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f as any)}
              className={cn("text-xs px-3 py-1.5 rounded-full border capitalize transition", activeFilter === f ? "bg-brand-600/40 border-brand-600 text-ink" : "bg-slate-50 border-slate-200 text-ink-3 hover:text-ink")}
            >{f}</button>
          ))}
        </div>

        {!editorOpen && error && <div role="alert" className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</div>}
        {loading ? (
          <div className="text-center py-10 text-ink-3">Loading posts…</div>
        ) : ordered.length === 0 ? (
          <div className="text-center py-10 text-ink-3">No posts yet. Create the first one.</div>
        ) : (
          <div className="space-y-2">
            {ordered.map((post) => (
              <div key={post.id} className="flex items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{post.title}</p>
                  <p className="text-xs text-ink-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {fmtDate(post.publishedAt || post.createdAt)}</span>
                    <span className={cn("flex items-center gap-1", post.status === "published" ? "text-mint-800" : "text-warning-800")}>
                      {post.status === "published" ? <Globe className="w-3 h-3" /> : <FileWarning className="w-3 h-3" />}
                      {post.status}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => toggleStatus(post)}
                    title={post.status === "published" ? "Move to draft" : "Publish"}
                    className={cn("text-xs px-2.5 py-1 rounded-full border transition",
                      post.status === "published" ? "bg-mint-100 text-mint-800 border-mint-300 hover:bg-mint-200" : "bg-warning-50 text-warning-800 border-warning hover:bg-warning-50")}
                  >
                    {post.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button onClick={() => openEdit(post)} className="p-2 rounded-lg text-ink-3 hover:text-ink hover:bg-slate-100 transition" title="Edit"><Edit3 className="w-4 h-4" /></button>
                  <button onClick={() => remove(post)} className="p-2 rounded-lg text-ink-3 hover:text-rose-700 hover:bg-slate-100 transition" title="Delete"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editorOpen && (
        <div className="fixed inset-0 z-[105] flex items-start justify-center p-4 bg-navy/60 overflow-y-auto">
          <m.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} ref={box} role="dialog" aria-modal="true" aria-label={editingId ? "Edit post" : "New post"} className="relative w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-lift my-6">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <h3 className="font-bold text-ink font-display">{editingId ? "Edit Post" : "New Post"}</h3>
              <button aria-label="Close" onClick={() => void close()} className="p-2 rounded-lg text-ink-3 hover:text-ink hover:bg-slate-100 transition">✕</button>
            </div>
            <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              <input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="Post title"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-display font-semibold text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600"
              />
              <TipTapEditor value={draft.content} onChange={(html) => setDraft({ ...draft, content: html })} placeholder="Start writing…" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={draft.excerpt} onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })} placeholder="Short excerpt (optional)" className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600" />
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-ink">
                  {draft.coverImage ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={draft.coverImage} alt="" className="h-9 w-14 rounded object-cover" />
                      <span className="min-w-0 flex-1 truncate text-xs text-ink-3">Cover image set</span>
                      <button type="button" onClick={() => setDraft({ ...draft, coverImage: "" })} aria-label="Remove cover image" className="rounded p-1 text-ink-3 hover:text-ink"><X className="h-4 w-4" /></button>
                    </>
                  ) : (
                    <label className="flex w-full cursor-pointer items-center gap-2 text-ink-3 hover:text-ink">
                      {coverBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                      <span>{coverBusy ? "Uploading…" : "Upload cover image"}</span>
                      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={async (e) => {
                        const f = e.target.files?.[0]; e.target.value = "";
                        if (!f) return;
                        setCoverBusy(true); setError(null);
                        try { const url = await uploadImage(f); setDraft((d) => ({ ...d, coverImage: url })); }
                        catch (er) { setError(er instanceof Error ? er.message : "Upload failed"); }
                        finally { setCoverBusy(false); }
                      }} />
                    </label>
                  )}
                </div>
                <input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} placeholder="URL slug (auto)" className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600" />
                <input value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} placeholder="Tags (comma separated)" className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input list="blog-series" aria-label="Series" value={draft.series} onChange={(e) => setDraft({ ...draft, series: e.target.value })} placeholder="Series" className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600" />
                <datalist id="blog-series">{BLOG_SERIES.map((s) => <option key={s} value={s} />)}</datalist>
                <input type="number" aria-label="Order in series" value={draft.seriesOrder} onChange={(e) => setDraft({ ...draft, seriesOrder: e.target.value })} placeholder="Order in series" className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600" />
                <select aria-label="Language" value={draft.lang} onChange={(e) => setDraft({ ...draft, lang: e.target.value as "id" | "en" })} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600"><option value="id" className="text-ink">Indonesian</option><option value="en" className="text-ink">English</option></select>
                <input aria-label="Byline" value={draft.byline} onChange={(e) => setDraft({ ...draft, byline: e.target.value })} placeholder="Byline (blank = your name)" className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600" />
                <input aria-label="Reviewer" value={draft.reviewer} onChange={(e) => setDraft({ ...draft, reviewer: e.target.value })} placeholder="Reviewer" className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600" />
                <label className="flex items-center gap-2 text-xs text-ink-3">Last checked <input type="date" value={draft.checkedAt} onChange={(e) => setDraft({ ...draft, checkedAt: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-600 flex-1" /></label>
              </div>
              {needsSources(draft.content) && <p role="status" className="text-sm text-warning-800">This post has figures but no &quot;Sumber&quot; section. Add numbered sources with links before publishing.</p>}
              <div className="flex items-center justify-end gap-2">
                <label className="text-xs text-ink-3 mr-auto flex items-center gap-2">
                  Status
                  <button
                    onClick={() => setDraft((d) => ({ ...d, status: d.status === "published" ? "draft" : "published" }))}
                    className={cn("text-xs px-3 py-1 rounded-full border transition",
                      draft.status === "published" ? "bg-mint-100 text-mint-800 border-mint-300" : "bg-warning-50 text-warning-800 border-warning")}
                  >
                    {draft.status === "published" ? "Published" : "Draft"}
                  </button>
                </label>
                <button onClick={save} disabled={saving}
                  className="flex items-center gap-2 text-sm bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-full font-medium disabled:opacity-50 transition">
                  <Save className="w-4 h-4" /> {saving ? "Saving…" : "Save Post"}
                </button>
              </div>
              {error && <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2">{error}</div>}
            </div>
          </m.div>
        </div>
      )}
    </div>
  );
}