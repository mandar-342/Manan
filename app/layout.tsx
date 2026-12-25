import type { Metadata, Viewport } from "next";
import { Figtree, Geist_Mono, Source_Serif_4, Tiro_Devanagari_Marathi } from "next/font/google";
import "./globals.css";

const sans = Figtree({ variable: "--font-ui", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-display", subsets: ["latin"], style: ["normal", "italic"] });
const mono = Geist_Mono({ variable: "--font-code", subsets: ["latin"] });
const deva = Tiro_Devanagari_Marathi({ variable: "--font-devanagari", subsets: ["devanagari", "latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Manan — read any page, remember it",
  description:
    "Point your phone at a printed page in an Indian language. Manan reads it aloud, explains hard words in your language, answers your questions and helps you remember it.",
};

export const viewport: Viewport = { themeColor: "#f4ecdd" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${deva.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
