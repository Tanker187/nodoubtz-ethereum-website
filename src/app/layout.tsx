/**
 * @fileoverview Root Layout for Ethereum Ecosystem Portal
 * @author Shannon Joy Fletcher
 *
 * I structured this root layout for fast static shell rendering and responsive metadata.
 */
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nodoubtz Ethereum Portal | Mainnet & L2 Explorer",
  description: "Live Ethereum Mainnet telemetry, Layer 2 rollup benchmarks, and developer infrastructure dashboard."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
