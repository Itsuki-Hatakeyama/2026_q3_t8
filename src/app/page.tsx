import { ScreenPlaceholder } from "@/components/ScreenPlaceholder";

// index（トップ）
export default function IndexPage() {
  return (
    <ScreenPlaceholder
      title="ドパガキ対策ゲーム"
      items={["ゲームの説明", "新規登録・ログインへの導線"]}
      links={[
        { href: "/signup", label: "新規登録" },
        { href: "/signin", label: "ログイン" },
      ]}
    />
  );
}
