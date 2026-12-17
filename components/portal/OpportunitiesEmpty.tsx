import Link from "next/link";
import { SearchX } from "lucide-react";
import { toQueryString, type OpportunityFilters } from "@/lib/opportunity-query";

type ListKey = "level" | "type" | "scope" | "benefit" | "funding" | "mode" | "status";
const LISTS: ListKey[] = ["level", "type", "scope", "benefit", "funding", "mode", "status"];

/** Empty list: say what is filtering things out and offer one-tap ways to widen it. */
export default function OpportunitiesEmpty({ filters }: { filters: OpportunityFilters }) {
  const hrefWithout = (patch: Partial<OpportunityFilters>) => {
    const qs = toQueryString({ ...filters, page: 1, ...patch });
    return qs ? `/opportunities?${qs}` : "/opportunities";
  };
  const active: { label: string; href: string }[] = [];
  if (filters.q) active.push({ label: `"${filters.q}"`, href: hrefWithout({ q: "" }) });
  for (const k of LISTS) for (const v of filters[k]) active.push({ label: v, href: hrefWithout({ [k]: filters[k].filter((x) => x !== v) } as Partial<OpportunityFilters>) });

  if (!active.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <SearchX className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
        <h2 className="mt-4 text-base font-semibold text-slate-900">Belum ada peluang yang dibuka</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">Daftar ini diisi tim GSIC secara berkala. Sambil menunggu, cari tim atau ikut event.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3 text-sm font-medium">
          <Link href="/partners" className="text-brand-700 hover:underline">Cari tim</Link>
          <Link href="/events" className="text-brand-700 hover:underline">Lihat event</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <SearchX className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
      <h2 className="mt-4 text-base font-semibold text-slate-900">Belum ada yang cocok dengan filter ini</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">Coba lepas salah satu filter di bawah. Satu ketukan, daftarnya melebar lagi.</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {active.map((a) => (
          <li key={a.label}>
            <Link href={a.href} className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-brand-600 hover:text-brand-700">
              {a.label} <span aria-hidden="true">×</span><span className="sr-only">lepas filter</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/opportunities" className="mt-5 inline-block text-sm font-medium text-brand-700 hover:underline">Hapus semua filter</Link>
    </div>
  );
}
