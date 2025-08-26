// app/layout.tsx
import "./globals.css"
import { Inter } from "next/font/google"
import type { Metadata } from "next"
import ClientOnlyWrapper from "@/components/ClientOnlyWrapper"
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "PCBest",
  description: "PCBest - Gear for Gamers",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi">
      <head>
        <link
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.className} min-h-screen bg-[#ECECEC] text-black`}>
        {children}
        <Toaster />
        <ClientOnlyWrapper />
      </body>
    </html>
  )
}
