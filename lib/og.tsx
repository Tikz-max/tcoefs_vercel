import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Share pictures (WhatsApp, LinkedIn, X, Facebook) for pages without a
// photograph of their own: papers and state figures.

// Paths are written out in full so that only these files are bundled.
export const OG_SIZE = { width: 1200, height: 630 };

export async function shareCard({ kicker, title, figure, note }: { kicker: string; title: string; figure?: string; note?: string }) {
  const [regular, bold, logo] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/open-sans-latin-400-normal.woff")),
    readFile(join(process.cwd(), "assets/fonts/open-sans-latin-700-normal.woff")),
    readFile(join(process.cwd(), "public/brand/icon-192.png")),
  ]);
  const heading = title.length > 190 ? `${title.slice(0, 187).replace(/\s+\S*$/, "")}…` : title;
  const size = heading.length > 140 ? 40 : heading.length > 90 ? 48 : 58;
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#ffffff", fontFamily: "Open Sans" }}>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center", background: "#0b2a1c", color: "#ffffff", padding: "0 72px" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#c8f56a" }}>{kicker}</div>
          {figure ? <div style={{ display: "flex", marginTop: 14, fontSize: 150, fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em" }}>{figure}</div> : null}
          <div style={{ display: "flex", marginTop: figure ? 6 : 22, fontSize: figure ? 42 : size, fontWeight: 700, lineHeight: 1.24 }}>{heading}</div>
          {note ? <div style={{ display: "flex", marginTop: 24, fontSize: 26, color: "rgba(255,255,255,0.8)" }}>{note.length > 120 ? `${note.slice(0, 117)}…` : note}</div> : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", height: 132, padding: "0 60px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" width={100} height={100} src={`data:image/png;base64,${logo.toString("base64")}`} />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 18, color: "#0b2a1c" }}>
            <div style={{ display: "flex", fontSize: 28, fontWeight: 700 }}>TETFund Centre of Excellence in Food Security</div>
            <div style={{ display: "flex", fontSize: 24, color: "#4b5a52" }}>University of Jos, Nigeria</div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Open Sans", data: regular, weight: 400 },
        { name: "Open Sans", data: bold, weight: 700 },
      ],
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
    },
  );
}
