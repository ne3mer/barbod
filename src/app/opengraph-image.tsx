import { ImageResponse } from "next/og";

export const alt = "Barbod Barber — Precision Haircuts & Beard Grooming in Budapest";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #0B0C0E 0%, #14171C 60%, #0B0C0E 100%)",
          color: "#F5F5F0",
          border: "2px solid rgba(197, 160, 89, 0.35)",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "20px",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: "#C5A059",
              fontFamily: "sans-serif",
              fontWeight: 700,
            }}
          >
            <span>BARBOD BARBER</span>
          </div>
          <div
            style={{
              fontSize: "16px",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#9E9EA0",
              fontFamily: "sans-serif",
            }}
          >
            BUDAPEST · HUNGARY
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "74px",
              lineHeight: 1.02,
              fontWeight: 400,
              letterSpacing: "-0.02em",
              color: "#F5F5F0",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>THE CRAFT OF</span>
            <span style={{ color: "#C5A059", fontStyle: "italic" }}>
              BESPOKE GROOMING.
            </span>
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#B4B4B8",
              fontFamily: "sans-serif",
              fontWeight: 300,
              maxWidth: "820px",
              lineHeight: 1.4,
            }}
          >
            Precision haircuts, skin fades, and traditional straight-razor beard
            grooming in Budapest. Book online with your preferred barber.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            paddingTop: "24px",
            fontFamily: "sans-serif",
            fontSize: "18px",
            color: "#9E9EA0",
          }}
        >
          <span>barbodbarber.com</span>
          <span
            style={{
              color: "#0B0C0E",
              background: "#C5A059",
              padding: "10px 24px",
              borderRadius: "4px",
              fontWeight: 700,
              fontSize: "16px",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            BOOK APPOINTMENT
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
