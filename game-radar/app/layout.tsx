import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "GAME RADAR | PCゲームニュース",
  description: "PCゲームの最新ニュースを自動収集。重要ポイントを日本語でチェック。",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ja"><body>{children}</body></html>;
}