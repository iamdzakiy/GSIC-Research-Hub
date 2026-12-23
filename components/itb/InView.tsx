"use client";
// Marks its box with .in-view the first time it is seen, and with data-still whenever it is off screen so the drawings inside stop animating.
import { useEffect, useRef } from "react";

export default function InView({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      el.toggleAttribute("data-still", !e!.isIntersecting);
      if (e!.isIntersecting) el.classList.add("in-view");
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
