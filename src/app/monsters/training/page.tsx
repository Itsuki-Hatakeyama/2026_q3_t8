import type { Metadata } from "next";
import { ComingSoon } from "../ComingSoon";

export const metadata: Metadata = {
  title: "育成",
};

export default function TrainingPage() {
  return (
    <ComingSoon
      title="育成"
      summary="モンスターを育てて強くできるようになります。"
    />
  );
}
