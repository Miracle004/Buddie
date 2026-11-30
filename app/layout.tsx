import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/Toaster";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F59E0B",
};

/**
 * WHY Plus Jakarta Sans:
 * - Warm, modern, slightly playful — matches Buddie's personality
 * - Variable font = one file for all weights (better performance)
 * - `next/font` automatically self-hosts it (no Google Fonts DNS lookup at runtime)
 */
const font = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap", // WHY swap: Text renders immediately with fallback font, then swaps
});

export const metadata: Metadata = {
  title: {
    default: "Buddie — Your Money Buddy",
    template: "%s | Buddie",
  },
  description:
    "Track expenses, hit savings goals, and take control of your finances — with a little help from Buddie.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={font.variable}>
      <body className="min-h-screen bg-slate-50 font-sans antialiased">
        {children}
        {/* WHY Toaster at root: Toast notifications need to be outside the page
            hierarchy so they render on top of modals and overlays */}
        <Toaster />
      </body>
    </html>
  );
}
