import type { Metadata } from "next";
import { Exo_2, Inter, Press_Start_2P } from "next/font/google";
import "./globals.css";
import { symposium } from "@/lib/data";
import { MotionProvider, ScrollProgress } from "@/components/Motion";

const body = Exo_2({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const display = Exo_2({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["800", "900"],
  style: ["italic", "normal"],
});
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "500", "600"] });
const pixel = Press_Start_2P({ variable: "--font-pixel", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: `${symposium.name} | ${symposium.kind} – ${symposium.collegeShort}`,
  description: `${symposium.name}: CTF, Prompting, Poster Design, and Forensic. ${symposium.kind} by the ${symposium.department}, ${symposium.college}.`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${pixel.variable} ${inter.variable}`}>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <MotionProvider>
          <ScrollProgress />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
