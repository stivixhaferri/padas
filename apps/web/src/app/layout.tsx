import type { Metadata } from "next";

import "@fontsource-variable/inter";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

import "../index.css";
import Providers from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const generalSans = localFont({
  variable: "--font-general",
  src: [
    { path: "../fonts/GeneralSans-400.woff2", weight: "400" },
    { path: "../fonts/GeneralSans-500.woff2", weight: "500" },
    { path: "../fonts/GeneralSans-600.woff2", weight: "600" },
  ],
});

const generalSansVariable = localFont({
  variable: "--font-general-variable",
  src: "../fonts/GeneralSansVariable.woff2",
  weight: "200 700",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL ?? "http://localhost:3001"),
  title: { default: "Padas — Modern everyday apparel", template: "%s — Padas" },
  description:
    "Modern apparel designed for everyday wear, combining timeless style, premium quality, and versatile comfort.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${generalSans.variable} ${generalSansVariable.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
