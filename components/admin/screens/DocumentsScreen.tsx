"use client";
import { Empty, Panel, dangerBtn, deleteWithConfirm } from "@/components/admin/ui";
import { useToast } from "@/components/ui/Toast";
import { deleteDocument } from "@/services/documents";
import type { Document } from "@/lib/types";

export default function DocumentsScreen({ documents, reload }: { documents: Document[]; reload: () => Promise<void> }) {
  const { toast } = useToast();
  return (
    <Panel title="Documents" count={documents.length}>
      {!documents.length ? <Empty>No documents yet.</Empty> : (
        <ul className="divide-y divide-slate-100">
          {documents.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0"><p className="truncate text-sm font-semibold">{d.title}</p><p className="truncate text-sm text-ink-3">{d.type}, <a href={d.url} target="_blank" rel="noopener noreferrer" className="underline">{d.url}</a></p></div>
              <button type="button" onClick={async () => { if (await deleteWithConfirm(d.title, () => deleteDocument(d.id), toast)) await reload(); }} className={dangerBtn}>Delete<span className="sr-only"> {d.title}</span></button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
