export interface UserBehavior {
  productViews: string[]
  productClicks: string[]
  categoryViews: string[]
  searchQueries: string[]
  timestamp: number
}

export interface RecommendationData {
  viewedProducts: string[]
  clickedProducts: string[]
  preferredCategories: string[]
  recentSearches: string[]
}

const STORAGE_KEY = "ecommerce_user_behavior"

export class BehaviorTracker {
  private static instance: BehaviorTracker
  private behavior: UserBehavior

  private constructor() {
    this.behavior = this.loadBehavior()
  }

  static getInstance(): BehaviorTracker {
    if (!BehaviorTracker.instance) {
      BehaviorTracker.instance = new BehaviorTracker()
    }
    return BehaviorTracker.instance
  }

  private loadBehavior(): UserBehavior {
    if (typeof window === "undefined") {
      return {
        productViews: [],
        productClicks: [],
        categoryViews: [],
        searchQueries: [],
        timestamp: Date.now(),
      }
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (error) {
      console.error("Error loading behavior data:", error)
    }

    return {
      productViews: [],
      productClicks: [],
      categoryViews: [],
      searchQueries: [],
      timestamp: Date.now(),
    }
  }

  private saveBehavior(): void {
    if (typeof window === "undefined") return

    try {
      this.behavior.timestamp = Date.now()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.behavior))
    } catch (error) {
      console.error("Error saving behavior data:", error)
    }
  }

  trackProductView(productId: string): void {
    if (!this.behavior.productViews.includes(productId)) {
      this.behavior.productViews.unshift(productId)
      // Keep only last 20 views
      this.behavior.productViews = this.behavior.productViews.slice(0, 20)
      this.saveBehavior()
    }
  }

  trackProductClick(productId: string): void {
    if (!this.behavior.productClicks.includes(productId)) {
      this.behavior.productClicks.unshift(productId)
      // Keep only last 15 clicks
      this.behavior.productClicks = this.behavior.productClicks.slice(0, 15)
      this.saveBehavior()
    }
  }

  trackCategoryView(category: string): void {
    if (!this.behavior.categoryViews.includes(category)) {
      this.behavior.categoryViews.unshift(category)
      // Keep only last 10 categories
      this.behavior.categoryViews = this.behavior.categoryViews.slice(0, 10)
      this.saveBehavior()
    }
  }

  trackSearch(query: string): void {
    const trimmedQuery = query.trim().toLowerCase()
    if (trimmedQuery && !this.behavior.searchQueries.includes(trimmedQuery)) {
      this.behavior.searchQueries.unshift(trimmedQuery)
      // Keep only last 10 searches
      this.behavior.searchQueries = this.behavior.searchQueries.slice(0, 10)
      this.saveBehavior()
    }
  }

  getRecommendationData(): RecommendationData {
    return {
      viewedProducts: [...this.behavior.productViews],
      clickedProducts: [...this.behavior.productClicks],
      preferredCategories: [...this.behavior.categoryViews],
      recentSearches: [...this.behavior.searchQueries],
    }
  }

  clearBehavior(): void {
    this.behavior = {
      productViews: [],
      productClicks: [],
      categoryViews: [],
      searchQueries: [],
      timestamp: Date.now(),
    }
    this.saveBehavior()
  }
}

export const behaviorTracker = BehaviorTracker.getInstance()
