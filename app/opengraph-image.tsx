import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Bebra and Jubilee — A Beautiful Becoming, wedding keepsake";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const portrait = await readFile(join(process.cwd(), "public/photos/TBS_6924.webp"));
  const photo = `data:image/webp;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#f4eee5", color: "#392b2b" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600, flexShrink: 0, padding: "68px 40px 58px 70px" }}>
        <div style={{ display: "flex", fontFamily: "sans-serif", fontSize: 17, letterSpacing: 5, color: "#713c49" }}>THE WEDDING KEEPSAKE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "serif", fontSize: 82, lineHeight: 0.94 }}>Bebra &amp;</div>
          <div style={{ display: "flex", fontFamily: "serif", fontSize: 82, lineHeight: 0.94 }}>Jubilee</div>
          <div style={{ display: "flex", fontFamily: "serif", fontStyle: "italic", fontSize: 41, marginTop: 28, color: "#713c49" }}>A Beautiful Becoming.</div>
        </div>
        <div style={{ display: "flex", fontFamily: "sans-serif", fontSize: 18, letterSpacing: 1 }}>TWO LIVES. ONE COVENANT.</div>
      </div>
      <div style={{ display: "flex", width: 600, height: 630, flexShrink: 0, overflow: "hidden" }}>
        {/* The portrait is positioned to keep both faces in the shared preview crop. */}
        <img src={photo} alt="" style={{ width: 600, height: 630, objectFit: "cover", objectPosition: "center 37%" }} />
      </div>
    </div>,
    size,
  );
}
