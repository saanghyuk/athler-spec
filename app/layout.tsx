import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "신규 유저 첫 화면 개인화 실험 — 구현 스펙",
  description: "Athler × Airbridge 실험 구현 스펙 문서",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="font-sans antialiased text-slate-900">{children}</body>
    </html>
  );
}
