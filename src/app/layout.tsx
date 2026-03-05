import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VetProfit — Service Profitability Intelligence for Veterinary Practices",
  description: "Stop losing $50K/yr to missed charges and underpriced services. Service profitability intelligence for veterinary practices. $29/mo.",
  openGraph: {
    title: "VetProfit — Know Which Services Make You Money",
    description: "Service profitability intelligence for veterinary practices. Missed charge detection, pricing benchmarks, client lifetime value, compliance tracking.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
