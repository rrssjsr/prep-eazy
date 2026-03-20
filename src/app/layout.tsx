import type { Metadata } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Prep-Eazy — Cook it. Don't order it.",
  description:
    "Mumbai's home cooking kit — pre-measured, pre-washed, delivered to your door. Dinner in 25 minutes, made by you.",
  openGraph: {
    title: "Prep-Eazy — Cook it. Don't order it.",
    description:
      "Pre-measured, pre-washed meal kits delivered to your door. Cook dinner in 25 minutes.",
    siteName: "Prep-Eazy",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="font-body antialiased bg-background text-secondary">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
