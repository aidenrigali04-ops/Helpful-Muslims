import type { Metadata } from "next";
import { Figtree, IBM_Plex_Sans_Arabic } from "next/font/google";
import { DemoBar, Toasts } from "@/components/demo";
import "./globals.css";

const fig = Figtree({ variable: "--font-fig", subsets: ["latin"] });
const ar = IBM_Plex_Sans_Arabic({ variable: "--font-ar", subsets: ["arabic"], weight: ["400", "600"], preload: false });

export const metadata: Metadata = {
  title: { default: "Helpful Muslims: trusted local help, rooted in the Muslim community", template: "%s | Helpful Muslims" },
  description: "Post a job, compare offers from vetted neighbors and pay when it's done. Built by the Muslim community in Tacoma, open to everyone.",
  robots: { index: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${fig.variable} ${ar.variable} antialiased`} suppressHydrationWarning>
      <body className="min-h-dvh pb-24">
        {children}
        <DemoBar />
        <Toasts />
      </body>
    </html>
  );
}
