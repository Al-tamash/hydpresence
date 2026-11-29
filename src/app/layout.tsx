import type { Metadata } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "HydPresence — Digital Presence Audit for Small Businesses in Hyderabad",
  description:
    "Inspect live business websites, score digital presence across five pillars, compare against Hyderabad benchmarks, and generate a 90-day local growth roadmap.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-paper text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>

        <SiteHeader />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <footer className="no-print border-t border-border bg-subtle/60 mt-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-sm text-muted">
            <div>
              <p className="font-medium text-ink">HydPresence</p>
              <p className="mt-0.5">
                BCA Semester VI Major Project (ETMJ100) — Impact of Digital Presence on Growth of Small Businesses in Hyderabad
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-ink font-medium">MD Altamash Kalim</p>
              <p className="mt-0.5">Amity University Online · Supervised by Sambul, Edone Solutions</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
