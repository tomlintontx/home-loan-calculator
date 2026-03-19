import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Home Loan Calculator | Boerne, TX",
  description: "Estimate your monthly mortgage payment including property tax and homeowner's insurance for Boerne, Texas.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50">{children}</body>
    </html>
  );
}
