import type { Metadata } from "next";
import { CollectionView } from "./CollectionView";

export const metadata: Metadata = {
  title: "モンスター図鑑",
};

export default function CollectionPage() {
  return <CollectionView />;
}
