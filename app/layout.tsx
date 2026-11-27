import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Asset Inventory Planner",
  description: "Risk-based planning for utility substation assets.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
