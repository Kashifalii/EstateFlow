import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://estateflow.example"),
  title: {
    default: "EstateFlow – AI Powered Real Estate Platform",
    template: "%s | EstateFlow"
  },
  description:
    "AI-powered real estate platform for smart property search, recommendations, and agent workflows.",
  keywords: [
    "AI real estate platform",
    "smart property search",
    "AI property recommendations",
    "real estate AI assistant",
    "property finder AI",
    "smart housing platform"
  ],
  applicationName: "EstateFlow",
  openGraph: {
    type: "website",
    title: "EstateFlow – AI Powered Real Estate Platform",
    description:
      "Find properties faster with AI recommendations and a real estate assistant."
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-dvh font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

