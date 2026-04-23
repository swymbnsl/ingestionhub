import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: {
    default: "IngestionHub — Zapier for Metadata Pipelines",
    template: "%s | IngestionHub",
  },
  description:
    "Connect anything to OpenMetadata. No code required. Build, schedule and monitor metadata ingestion pipelines visually.",
  keywords: [
    "OpenMetadata",
    "metadata",
    "data catalog",
    "ingestion pipeline",
    "no-code",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-[#0f0f10] text-[#f4f4f5]`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
