import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Work_Sans, Open_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { AnalyticsProvider } from "@/components/analytics-provider"
import { FloatingCart } from "@/components/floating-cart"
import { ScrollToTop } from "@/components/scroll-to-top"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-work-sans",
  display: "swap",
})

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  display: "swap",
})

export const metadata: Metadata = {
  title: "ShopSmart - Your Personalized Shopping Experience",
  description: "Discover products tailored to your preferences with our intelligent recommendation system",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={`font-sans ${GeistSans.variable} ${GeistMono.variable} ${workSans.variable} ${openSans.variable}`}
      >
        <AnalyticsProvider>
          <Suspense fallback={null}>{children}</Suspense>
          <FloatingCart />
          <ScrollToTop />
          <Toaster />
        </AnalyticsProvider>
        <Analytics />
      </body>
    </html>
  )
}
