"use client";
// "These need fixing": one row per wrong field, each a button that jumps to it.
import { useEffect, useRef } from "react";
import { AlertCircle, ArrowRight } from "lucide-react";
import { focusField } from "@/lib/focus-field";

export interface FieldRef { id: string; label: string }

export default function ErrorSummary({
  errors, fields, attempt, title = "Fix these to continue",
}: {
  errors: Record<string, string | undefined>;
  /** Error key to the element id and the label people see, in page order. */
  fields: Record<string, FieldRef>;
  /** Bump on each failed submit: jumps to the first wrong field. */
  attempt: number;
  title?: string;
}) {
  const bad = Object.keys(fields).filter((k) => errors[k]);
  const first = bad[0] ? fields[bad[0]]!.id : null;
  const seen = useRef(0);
  useEffect(() => {
    if (attempt === seen.current || !first) return;
    seen.current = attempt;
    focusField(first);
  }, [attempt, first]);

  if (!attempt || !bad.length) return null;
  return (
    <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-left">
      <p className="flex items-center gap-2 text-sm font-semibold text-rose-900"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{title} ({bad.length})</p>
      <ul className="mt-2 space-y-1">
        {bad.map((k) => (
          <li key={k}>
            <button type="button" onClick={() => focusField(fields[k]!.id)} className="group flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-sm text-rose-900 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500">
              <span className="min-w-0 flex-1"><span className="font-semibold underline">{fields[k]!.label}</span>: {errors[k]}</span>
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
