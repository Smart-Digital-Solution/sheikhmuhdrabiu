import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display, Amiri } from "next/font/google";
import "./globals.css";
import { SCHOOL_INFO } from "@/lib/constants";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SCHOOL_INFO.name} | Official Portal`,
    template: `%s | ${SCHOOL_INFO.shortName}`,
  },
  description:
    "Official multi-branch online admission and student management portal for Muassasatu Sheikh Muhammad Rabiu Littahfizul Quran — Sani Mai Nagge (Main Branch) and Goran Dutse (Second Branch).",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} ${amiri.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#0b4f32] selection:text-white">
        {children}
      </body>
    </html>
  );
}
