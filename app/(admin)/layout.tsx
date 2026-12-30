import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../globals.css";
import { Manrope, Playfair_Display } from "next/font/google";
import localFont from "next/font/local";

const asgard = localFont({
  src: "../../fonts/AsgardTrial-FitRegular.ttf",
  variable: "--font-asgard",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const satoshi = localFont({
  src: "../../fonts/Satoshi-Variable.ttf",
  variable: "--font-satoshi",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Admin Panel - Hanmeini",
  description: "Admin area for portfolio management",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${manrope.variable} ${satoshi.variable} ${asgard.variable} ${playfair.variable} no-scrollbar`}
    >
      <body>{children}</body>
    </html>
  );
}
