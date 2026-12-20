import { ImageResponse } from "next/og";
import { APP_NAME, APP_TAGLINE, CAMPUSES } from "@/config/app";

// The picture shown when a link to the site is shared (iMessage, Instagram, X, Slack...).
// Next.js serves it at /opengraph-image and adds the og:image tags automatically.

export const alt = `${APP_NAME}: ${APP_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#fafafa",
          color: "#171717",
        }}
      >
        <div style={{ fontSize: 144, fontWeight: 700, letterSpacing: "-0.04em" }}>{APP_NAME}</div>
        <div style={{ marginTop: 24, fontSize: 44, color: "#404040", maxWidth: 960 }}>
          {APP_TAGLINE}
        </div>
        <div style={{ marginTop: 48, display: "flex", gap: 16 }}>
          {CAMPUSES.map((c) => (
            <div
              key={c.id}
              style={{
                padding: "10px 24px",
                borderRadius: 999,
                background: "#171717",
                color: "#ffffff",
                fontSize: 30,
              }}
            >
              {c.name}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
