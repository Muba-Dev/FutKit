import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaInstall } from "@/components/pwa-install";

export const metadata: Metadata = {
  title: "FUTKIT · FUTMINNA Student Study Hub",
  description:
    "FUTKIT brings together lecture notes, solved past questions, and CBT practice for FUTMINNA students.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/futkit.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FUTKIT",
  },
};

export const viewport: Viewport = {
  themeColor: "#1e1b4b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement;var t=localStorage.getItem('futkit:dark');if(t===null)t=localStorage.getItem('fut-study:dark');if(t==='true'){d.dataset.theme='dark';d.style.colorScheme='dark';}else{d.dataset.theme='light';}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-canvas text-ink antialiased">
        {children}
        <PwaInstall />
      </body>
    </html>
  );
}
