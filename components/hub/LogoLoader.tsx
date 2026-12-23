import BrandMark from "@/components/portal/BrandMark";

/** The one loading screen: the GSIC mark breathing inside a turning ring. Appears only after 150 ms, so quick pages never flash it. */
export default function LogoLoader({ label = "Loading GSIC Hub" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="loader-in flex min-h-[100svh] flex-col items-center justify-center gap-5">
      <span className="relative grid h-28 w-28 place-items-center" aria-hidden="true">
        <span className="loader-ring absolute inset-0 rounded-full" />
        <span className="loader-mark"><BrandMark size={60} /></span>
      </span>
      <p className="font-display text-sm font-semibold tracking-tight text-slate-600">{label}</p>
    </div>
  );
}
