import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const alt = `${site.name} — ${site.role}`;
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
          justifyContent: "space-between",
          background: "#faf9f7",
          color: "#17150f",
          padding: 72,
        }}
      >
        <div
          style={{
            fontSize: 20,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#6e6862",
          }}
        >
          {site.location}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 96,
              lineHeight: 1.02,
              letterSpacing: -2,
              fontWeight: 500,
            }}
          >
            <span
              style={{
                color: "#a3502f",
                fontStyle: "italic",
                marginRight: 24,
              }}
            >
              Akbar
            </span>
            <span>Maulana</span>
          </div>
          <div
            style={{
              fontSize: 96,
              lineHeight: 1.02,
              letterSpacing: -2,
              fontWeight: 500,
            }}
          >
            Alfatih
          </div>
          <div style={{ fontSize: 28, marginTop: 28, color: "#6e6862" }}>
            Flutter · React Native · Kotlin · Swift
          </div>
        </div>
        <div style={{ height: 1, width: "100%", background: "#17150f1a" }} />
      </div>
    ),
    size,
  );
}
