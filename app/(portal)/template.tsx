"use client";
import { useEffect } from "react";
import { m } from "framer-motion";
import { DUR } from "@/lib/motion";

let loaded = false;

/**
 * Re-mounts on every navigation, so each page cross-fades in. Opacity only: no layout shift, and fine under reduced
 * motion. The first page is sent visible, otherwise it would stay blank until the scripts have run.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => { loaded = true; }, []);
  return <m.div initial={loaded ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: DUR.base, ease: "easeOut" }}>{children}</m.div>;
}
