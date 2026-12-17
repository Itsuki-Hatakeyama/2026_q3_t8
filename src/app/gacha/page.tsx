import type { Metadata } from "next";
import { GachaClient } from "./GachaClient";

export const metadata: Metadata = {
  title: "ガチャ",
};

export default function GachaPage() {
  return <GachaClient />;
}
