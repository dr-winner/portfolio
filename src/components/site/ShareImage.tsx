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
        color: "#101529",
        backgroundImage: "linear-gradient(112deg, #fdfbf5 27%, #d2dfff 100%)",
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
            borderRadius: 18,
            backgroundColor: "#213fdd",
            color: "white",
            marginRight: 18,
            fontSize: 28,
          }}
        >
          RW
        </div>
        drWinner
        <span
          style={{ marginLeft: "auto", fontSize: 23, letterSpacing: 3, color: "#213fdd", textTransform: "uppercase" }}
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
          borderTop: "2px solid #aeb8d3",
          paddingTop: 25,
          fontSize: 28,
        }}
      >
        <span>{site.name}</span>
        <span style={{ color: "#213fdd" }}>{new URL(site.url).hostname}</span>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
