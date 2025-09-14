"use client"

import { createContext, useContext, useEffect, type ReactNode } from "react"
import { analyticsTracker } from "@/lib/analytics"
import { usePathname } from "next/navigation"

interface AnalyticsContextType {
  trackPageView: (path: string, title?: string) => void
  trackProductView: (productId: string, productName: string, category: string, price: number) => void
  trackProductClick: (productId: string, productName: string, position: number, listType: string) => void
  trackSearch: (query: string, resultsCount: number, filters?: Record<string, any>) => void
  trackCategoryView: (category: string, productsCount: number) => void
  trackAddToCart: (productId: string, productName: string, price: number, quantity: number) => void
  trackWishlistAdd: (productId: string, productName: string, price: number) => void
}

const AnalyticsContext = createContext<AnalyticsContextType | null>(null)

interface AnalyticsProviderProps {
  children: ReactNode
}

export function AnalyticsProvider({ children }: AnalyticsProviderProps) {
  const pathname = usePathname()

  useEffect(() => {
    // Track page view on route change
    analyticsTracker.trackPageView(pathname)
  }, [pathname])

  const contextValue: AnalyticsContextType = {
    trackPageView: analyticsTracker.trackPageView.bind(analyticsTracker),
    trackProductView: analyticsTracker.trackProductView.bind(analyticsTracker),
    trackProductClick: analyticsTracker.trackProductClick.bind(analyticsTracker),
    trackSearch: analyticsTracker.trackSearch.bind(analyticsTracker),
    trackCategoryView: analyticsTracker.trackCategoryView.bind(analyticsTracker),
    trackAddToCart: analyticsTracker.trackAddToCart.bind(analyticsTracker),
    trackWishlistAdd: analyticsTracker.trackWishlistAdd.bind(analyticsTracker),
  }

  return <AnalyticsContext.Provider value={contextValue}>{children}</AnalyticsContext.Provider>
}

export function useAnalytics() {
  const context = useContext(AnalyticsContext)
  if (!context) {
    throw new Error("useAnalytics must be used within an AnalyticsProvider")
  }
  return context
}
