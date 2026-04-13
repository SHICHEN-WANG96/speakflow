import type { Metadata } from "next";
import { Inter, Noto_Sans_SC } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sc",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SpeakFlow - 开口说英语",
  description: "场景化、游戏化学习，让英语口语练习变得有趣高效",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${inter.variable} ${notoSansSC.variable} font-sans h-full antialiased bg-gradient-to-br from-slate-50 to-blue-50`}
      >
        {children}
      </body>
    </html>
  );
}
