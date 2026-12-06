import type { Metadata } from "next";
import { ReleaseRoom } from "./ReleaseRoom";
import "./release-room.css";

export const metadata: Metadata = {
  title: "The 17:42 Release",
  description: "A fictional, interactive product-security release review by Richard Winner Duvor.",
  alternates: { canonical: "/release-room" },
};

export default function ReleaseRoomPage() {
  return <ReleaseRoom />;
}
