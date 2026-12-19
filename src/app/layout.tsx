import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist } from "next/font/google";
import "./globals.css";
import Providers, { themeScript } from "@/components/Providers";
import AppShell from "@/components/AppShell";
import PageLoader from "@/components/PageLoader";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = { title: "HRMS", description: "Human Resource Management System" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} antialiased dark`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="min-h-screen font-sans">
        <Suspense fallback={<PageLoader full />}>
          <Providers><AppShell>{children}</AppShell></Providers>
        </Suspense>
      </body>
    </html>
  );
}
