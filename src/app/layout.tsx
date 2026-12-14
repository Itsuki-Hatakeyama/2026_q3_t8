import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ドパッとモンスター",
    template: "%s | ドパッとモンスター",
  },
  description:
    "スマホを触らなかった日数に応じて、ガチャで高レアのキャラが出やすくなるWebゲーム",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className="antialiased">
      <body>
        <div className="game-shell">
          {children}
        </div>
      </body>
    </html>
  );
}
