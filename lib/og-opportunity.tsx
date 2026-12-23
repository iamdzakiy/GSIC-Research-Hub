import { ImageResponse } from "next/og";
import { getOpportunityByKey } from "@/lib/opportunities";
import { typeLabel } from "@/lib/opportunity-config";

export const ogSize = { width: 1200, height: 630 };

/** The share card of one listing: type, title, organizer and the closing date. */
export async function opportunityCard(slug: string) {
  const o = await getOpportunityByKey(slug).catch(() => null);
  const title = o?.title ?? "GSIC Hub";
  const closes = o ? o.deadline.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }) : "";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "#0B1120", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#5CE3B6", textTransform: "uppercase" }}>{o ? typeLabel(o.type) : "Opportunities"}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: title.length > 70 ? 48 : 62, fontWeight: 800, lineHeight: 1.12 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 30, color: "#BDCBF5" }}>{o?.organizer ?? ""}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 30 }}>
          <div style={{ display: "flex" }}>{closes ? `Closes ${closes}` : ""}</div>
          <div style={{ display: "flex", fontWeight: 700 }}>GSIC Hub</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: "linear-gradient(90deg, #374F7A, #748FB9, #38B397, #0CC485)" }} />
      </div>
    ),
    { ...ogSize },
  );
}
