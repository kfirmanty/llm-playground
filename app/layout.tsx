import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Toolkit",
  description: "AI-powered creative tools",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased dark`}>
      <body className="h-full bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist)] flex flex-col">
        <nav className="h-11 shrink-0 flex items-center px-4 border-b border-zinc-800 bg-zinc-900">
          <Link href="/" className="text-sm font-semibold text-zinc-300 hover:text-white transition-colors">
            AI Toolkit
          </Link>
          <div className="ml-6 flex gap-4">
            <Link href="/design" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
              Design
            </Link>
            <Link href="/dungeon-master" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
              Dungeon Master
            </Link>
            <Link href="/pitch-deck" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
              Pitch Deck
            </Link>
          </div>
        </nav>
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </body>
    </html>
  );
}
