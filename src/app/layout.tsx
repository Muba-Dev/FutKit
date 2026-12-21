import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "katex/dist/katex.min.css";
import { AppShell } from "@/components/layout/app-shell";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FutKit — FUTMINNA Academic Hub",
    template: "%s | FutKit",
  },
  description:
    "Study smarter at FUTMINNA. Find lecture notes, solved past questions, and CBT practice for your level and department.",
  manifest: "/manifest.webmanifest",
  keywords: ["FUTMINNA", "past questions", "CBT practice", "lecture notes", "MTH101", "CHM101", "PHY101"],
};

export const viewport: Viewport = {
  themeColor: "#1E1B4B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${sans.variable} ${mono.variable} min-h-screen`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
