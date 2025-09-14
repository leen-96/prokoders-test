export interface AnalyticsEvent {
  id: string
  type:
    | "page_view"
    | "product_view"
    | "product_click"
    | "search"
    | "category_view"
    | "add_to_cart"
    | "wishlist_add"
    | "purchase"
  timestamp: number
  data: Record<string, any>
  sessionId: string
  userId?: string
}

export interface UserSession {
  id: string
  startTime: number
  lastActivity: number
  pageViews: number
  events: AnalyticsEvent[]
}

const ANALYTICS_STORAGE_KEY = "ecommerce_analytics"
const SESSION_TIMEOUT = 30 * 60 * 1000 // 30 minutes

export class AnalyticsTracker {
  private static instance: AnalyticsTracker
  private session: UserSession
  private eventQueue: AnalyticsEvent[] = []

  private constructor() {
    this.session = this.initializeSession()
    this.startSessionTracking()
  }

  static getInstance(): AnalyticsTracker {
    if (!AnalyticsTracker.instance) {
      AnalyticsTracker.instance = new AnalyticsTracker()
    }
    return AnalyticsTracker.instance
  }

  private initializeSession(): UserSession {
    if (typeof window === "undefined") {
      return this.createNewSession()
    }

    try {
      const stored = localStorage.getItem(ANALYTICS_STORAGE_KEY)
      if (stored) {
        const session: UserSession = JSON.parse(stored)
        const now = Date.now()

        // Check if session is still valid
        if (now - session.lastActivity < SESSION_TIMEOUT) {
          session.lastActivity = now
          return session
        }
      }
    } catch (error) {
      console.error("Error loading analytics session:", error)
    }

    return this.createNewSession()
  }

  private createNewSession(): UserSession {
    return {
      id: this.generateSessionId(),
      startTime: Date.now(),
      lastActivity: Date.now(),
      pageViews: 0,
      events: [],
    }
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private startSessionTracking(): void {
    if (typeof window === "undefined") return

    // Track page visibility changes
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        this.updateLastActivity()
      }
    })

    // Track mouse movement to detect activity
    let activityTimer: NodeJS.Timeout
    document.addEventListener("mousemove", () => {
      clearTimeout(activityTimer)
      activityTimer = setTimeout(() => {
        this.updateLastActivity()
      }, 1000)
    })

    // Save session periodically
    setInterval(() => {
      this.saveSession()
    }, 10000) // Save every 10 seconds

    // Save session before page unload
    window.addEventListener("beforeunload", () => {
      this.saveSession()
    })
  }

  private updateLastActivity(): void {
    this.session.lastActivity = Date.now()
  }

  private saveSession(): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(this.session))
    } catch (error) {
      console.error("Error saving analytics session:", error)
    }
  }

  private createEvent(type: AnalyticsEvent["type"], data: Record<string, any>): AnalyticsEvent {
    return {
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      timestamp: Date.now(),
      data,
      sessionId: this.session.id,
    }
  }

  trackPageView(path: string, title?: string): void {
    const event = this.createEvent("page_view", {
      path,
      title: title || document.title,
      referrer: document.referrer,
    })

    this.session.pageViews++
    this.session.events.push(event)
    this.eventQueue.push(event)
    this.updateLastActivity()
    this.saveSession()
  }

  trackProductView(productId: string, productName: string, category: string, price: number): void {
    const event = this.createEvent("product_view", {
      productId,
      productName,
      category,
      price,
      viewDuration: 0, // Will be updated when user leaves
    })

    this.session.events.push(event)
    this.eventQueue.push(event)
    this.updateLastActivity()
    this.saveSession()
  }

  trackProductClick(productId: string, productName: string, position: number, listType: string): void {
    const event = this.createEvent("product_click", {
      productId,
      productName,
      position,
      listType, // 'search_results', 'category', 'recommendations', etc.
    })

    this.session.events.push(event)
    this.eventQueue.push(event)
    this.updateLastActivity()
    this.saveSession()
  }

  trackSearch(query: string, resultsCount: number, filters?: Record<string, any>): void {
    const event = this.createEvent("search", {
      query: query.toLowerCase().trim(),
      resultsCount,
      filters: filters || {},
    })

    this.session.events.push(event)
    this.eventQueue.push(event)
    this.updateLastActivity()
    this.saveSession()
  }

  trackCategoryView(category: string, productsCount: number): void {
    const event = this.createEvent("category_view", {
      category,
      productsCount,
    })

    this.session.events.push(event)
    this.eventQueue.push(event)
    this.updateLastActivity()
    this.saveSession()
  }

  trackAddToCart(productId: string, productName: string, price: number, quantity: number): void {
    const event = this.createEvent("add_to_cart", {
      productId,
      productName,
      price,
      quantity,
      totalValue: price * quantity,
    })

    this.session.events.push(event)
    this.eventQueue.push(event)
    this.updateLastActivity()
    this.saveSession()
  }

  trackWishlistAdd(productId: string, productName: string, price: number): void {
    const event = this.createEvent("wishlist_add", {
      productId,
      productName,
      price,
    })

    this.session.events.push(event)
    this.eventQueue.push(event)
    this.updateLastActivity()
    this.saveSession()
  }

  // Analytics queries
  getSessionData(): UserSession {
    return { ...this.session }
  }

  getRecentEvents(limit = 50): AnalyticsEvent[] {
    return this.session.events.slice(-limit)
  }

  getEventsByType(type: AnalyticsEvent["type"]): AnalyticsEvent[] {
    return this.session.events.filter((event) => event.type === type)
  }

  getTopSearchQueries(limit = 10): Array<{ query: string; count: number }> {
    const searches = this.getEventsByType("search")
    const queryCount: Record<string, number> = {}

    searches.forEach((event) => {
      const query = event.data.query
      queryCount[query] = (queryCount[query] || 0) + 1
    })

    return Object.entries(queryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([query, count]) => ({ query, count }))
  }

  getViewedProducts(): Array<{ productId: string; viewCount: number; lastViewed: number }> {
    const views = this.getEventsByType("product_view")
    const productViews: Record<string, { count: number; lastViewed: number }> = {}

    views.forEach((event) => {
      const productId = event.data.productId
      if (!productViews[productId]) {
        productViews[productId] = { count: 0, lastViewed: 0 }
      }
      productViews[productId].count++
      productViews[productId].lastViewed = Math.max(productViews[productId].lastViewed, event.timestamp)
    })

    return Object.entries(productViews)
      .map(([productId, data]) => ({
        productId,
        viewCount: data.count,
        lastViewed: data.lastViewed,
      }))
      .sort((a, b) => b.lastViewed - a.lastViewed)
  }

  getCategoryInterests(): Array<{ category: string; score: number }> {
    const categoryViews = this.getEventsByType("category_view")
    const productViews = this.getEventsByType("product_view")

    const categoryScores: Record<string, number> = {}

    // Score from category views
    categoryViews.forEach((event) => {
      const category = event.data.category
      categoryScores[category] = (categoryScores[category] || 0) + 2
    })

    // Score from product views
    productViews.forEach((event) => {
      const category = event.data.category
      categoryScores[category] = (categoryScores[category] || 0) + 1
    })

    return Object.entries(categoryScores)
      .map(([category, score]) => ({ category, score }))
      .sort((a, b) => b.score - a.score)
  }

  clearAnalytics(): void {
    this.session = this.createNewSession()
    this.eventQueue = []
    this.saveSession()
  }
}

export const analyticsTracker = AnalyticsTracker.getInstance()
