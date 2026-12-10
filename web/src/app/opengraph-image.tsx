import { ImageResponse } from "next/og";

// Branded Open Graph / Twitter card, generated at build time.
export const alt = "InBetween — Your coach teaches. You never forget.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  // Same family as the site's --font-sans (Outfit, Dome design).
  const outfit = await fetch(
    "https://cdn.jsdelivr.net/npm/@fontsource/outfit@5.0.13/files/outfit-latin-500-normal.woff",
  ).then((r) => r.arrayBuffer());

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "80px",
          fontFamily: "Outfit",
          background:
            "radial-gradient(80% 60% at 104% 0%, rgba(240,194,74,0.42) 0%, rgba(232,181,48,0.16) 34%, rgba(0,0,0,0) 66%), radial-gradient(110% 80% at 0% 30%, #263c62 0%, #17243b 40%, rgba(5,7,11,0) 78%), #05070b",
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: "0.3em", color: "#F0C24A", marginBottom: 44 }}>
          INBETWEEN
        </div>
        <div style={{ fontSize: 64, color: "#ffffff", lineHeight: 1.12, maxWidth: 960 }}>
          Your coach teaches. We capture every correction.
        </div>
        <div style={{ fontSize: 48, color: "#F0C24A", marginTop: 28 }}>
          You never forget.
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Outfit", data: outfit, weight: 500, style: "normal" }] },
  );
}
