import type { Metadata } from "next";
import { ComingSoon } from "../ComingSoon";

export const metadata: Metadata = {
  title: "モンスター図鑑",
};

export default function CollectionPage() {
  return (
    <ComingSoon
      title="図鑑"
      summary="手に入れたモンスターを図鑑に登録して、いつでも見返せるようになります。"
    />
  );
}
