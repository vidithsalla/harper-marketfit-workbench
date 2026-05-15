import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MarketFit Submission Workbench",
  description: "Evidence-backed commercial insurance submission and market-routing workbench."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
