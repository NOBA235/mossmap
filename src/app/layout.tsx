import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: "MossMap – Nature Health from Moss & Lichen",
  description:
    "Photograph mosses and lichens to identify species, estimate local environmental stress, and contribute to a live Nature Health map for Oregon & the Pacific Northwest.",
  keywords: [
    "moss",
    "lichen",
    "citizen science",
    "Oregon",
    "bioindicator",
    "air quality",
    "nature health",
  ],
  authors: [{ name: "MossMap Team" }],
  openGraph: {
    title: "MossMap",
    description: "Turn your phone into a nature-health sensor with mosses and lichens.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#06140e",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <Header />
          <main className="mx-auto w-full max-w-lg px-4 pb-24 pt-4">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
