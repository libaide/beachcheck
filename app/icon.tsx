import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "linear-gradient(135deg, #071111 0%, #064e3b 55%, #22d3ee 100%)",
          color: "#ecfeff",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          width: "100%",
        }}
      >
        <div
          style={{
            alignItems: "center",
            border: "14px solid rgba(236, 254, 255, 0.34)",
            borderRadius: 128,
            display: "flex",
            flexDirection: "column",
            height: 332,
            justifyContent: "center",
            width: 332,
          }}
        >
          <div style={{ fontSize: 118, fontWeight: 900, lineHeight: 1 }}>BC</div>
          <div style={{ fontSize: 34, fontWeight: 800, marginTop: 10 }}>La Ceiba</div>
        </div>
      </div>
    ),
    size
  );
}
