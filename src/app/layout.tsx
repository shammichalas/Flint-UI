import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thought Compression Engine",
  description: "A Cognitive Operating System that transforms raw PDFs, research papers, and documents into deep, structured understanding.",
  keywords: ["AI", "Cognitive OS", "Thought Compression", "Knowledge Graph", "Neural Canvas", "Spaced Repetition"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} dark antialiased`} suppressHydrationWarning>
      <body className="cyber-grid purple-radial-glow blue-radial-glow min-h-screen">
        {children}
      </body>
    </html>
  );
}
