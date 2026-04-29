import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChinaTravel AI Studio",
  description: "AI驱动的中国文旅内容海外分发矩阵",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
