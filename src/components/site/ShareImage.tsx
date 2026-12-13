import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export function shareImage(title: string, category: string) {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "65px 76px",
        color: "#f7eee4",
        backgroundImage: "linear-gradient(130deg, #14110f 50%, #482719 90%, #834526 100%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 70,
            height: 70,
            borderRadius: 6,
            backgroundColor: "#ffab73",
            color: "#1a0e09",
            marginRight: 18,
            fontSize: 28,
          }}
        >
          RW
        </div>
        drWinner
        <span
          style={{ marginLeft: "auto", fontSize: 23, letterSpacing: 3, color: "#ffab73", textTransform: "uppercase" }}
        >
          {category}
        </span>
      </div>
      <div
        style={{
          display: "flex",
          maxWidth: 1030,
          fontSize: title.length > 50 ? 67 : 82,
          fontWeight: 700,
          lineHeight: 1.07,
          letterSpacing: -3,
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "2px solid #8d6347",
          paddingTop: 25,
          fontSize: 28,
        }}
      >
        <span>{site.name}</span>
        <span style={{ color: "#ffab73" }}>{new URL(site.url).hostname}</span>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
