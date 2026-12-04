import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ドパガキ対策ゲーム",
    template: "%s | ドパガキ対策ゲーム",
  },
  description:
    "スマホを触らなかった日数に応じて、ガチャで高レアのキャラが出やすくなるWebゲーム",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
