import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/app-sdk";
import AuthGate from "@/components/AuthGate";

export const metadata: Metadata = {
  title: "Mini App Store",
  description: "A personal phone-in-the-browser: vibe-coded mini apps, no app store required.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Mini Apps",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-dvh bg-neutral-950 text-white">
        <AuthProvider>
          <AuthGate>{children}</AuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}
