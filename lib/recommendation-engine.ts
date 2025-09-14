import { type Product, getProducts } from "./products"
import { analyticsTracker } from "./analytics"
import { behaviorTracker } from "./behavior-tracking"

export interface RecommendationScore {
  productId: string
  score: number
  reasons: string[]
}

export interface RecommendationResult {
  products: Product[]
  algorithm: string
  confidence: number
}

export class RecommendationEngine {
  private static instance: RecommendationEngine
  private allProducts: Product[] = []

  private constructor() {
    this.loadProducts()
  }

  static getInstance(): RecommendationEngine {
    if (!RecommendationEngine.instance) {
      RecommendationEngine.instance = new RecommendationEngine()
    }
    return RecommendationEngine.instance
  }

  private async loadProducts(): Promise<void> {
    try {
      this.allProducts = await getProducts()
    } catch (error) {
      console.error("Error loading products for recommendations:", error)
    }
  }

  // Main recommendation method
  async getRecommendations(excludeProductIds: string[] = [], maxResults = 8): Promise<RecommendationResult> {
    if (this.allProducts.length === 0) {
      await this.loadProducts()
    }

    const behaviorData = behaviorTracker.getRecommendationData()
    const analyticsData = analyticsTracker.getSessionData()

    // Check if we have enough behavioral data for personalized recommendations
    const hasEnoughData =
      behaviorData.viewedProducts.length > 0 ||
      behaviorData.clickedProducts.length > 0 ||
      behaviorData.preferredCategories.length > 0

    if (hasEnoughData) {
      return this.getPersonalizedRecommendations(behaviorData, excludeProductIds, maxResults)
    } else {
      return this.getFallbackRecommendations(excludeProductIds, maxResults)
    }
  }

  // Personalized recommendations based on user behavior
  private async getPersonalizedRecommendations(
    behaviorData: any,
    excludeProductIds: string[],
    maxResults: number,
  ): Promise<RecommendationResult> {
    const scores: RecommendationScore[] = []

    for (const product of this.allProducts) {
      if (excludeProductIds.includes(product.id)) continue

      const score = this.calculatePersonalizedScore(product, behaviorData)
      if (score.score > 0) {
        scores.push(score)
      }
    }

    // Sort by score and take top results
    scores.sort((a, b) => b.score - a.score)
    const topScores = scores.slice(0, maxResults)

    const recommendedProducts = topScores
      .map((score) => this.allProducts.find((p) => p.id === score.productId))
      .filter(Boolean) as Product[]

    return {
      products: recommendedProducts,
      algorithm: "personalized",
      confidence: this.calculateConfidence(behaviorData),
    }
  }

  // Calculate personalized score for a product
  private calculatePersonalizedScore(product: Product, behaviorData: any): RecommendationScore {
    let score = 0
    const reasons: string[] = []

    // Category preference scoring
    const categoryScore = this.getCategoryScore(product.category, behaviorData.preferredCategories)
    if (categoryScore > 0) {
      score += categoryScore * 3
      reasons.push(`Popular in ${product.category}`)
    }

    // Tag similarity scoring
    const tagScore = this.getTagSimilarityScore(product, behaviorData)
    if (tagScore > 0) {
      score += tagScore * 2
      reasons.push("Similar to viewed products")
    }

    // Price range preference
    const priceScore = this.getPriceRangeScore(product, behaviorData)
    if (priceScore > 0) {
      score += priceScore
      reasons.push("In your price range")
    }

    // Rating boost
    if (product.rating >= 4.5) {
      score += 1
      reasons.push("Highly rated")
    }

    // Featured product boost
    if (product.featured) {
      score += 0.5
      reasons.push("Featured product")
    }

    // Stock availability
    if (product.inStock) {
      score += 0.5
    } else {
      score *= 0.1 // Heavily penalize out of stock
    }

    return {
      productId: product.id,
      score,
      reasons,
    }
  }

  // Get category preference score
  private getCategoryScore(category: string, preferredCategories: string[]): number {
    const index = preferredCategories.indexOf(category)
    if (index === -1) return 0

    // Higher score for more preferred categories (earlier in the list)
    return Math.max(0, 3 - index * 0.5)
  }

  // Calculate tag similarity score
  private getTagSimilarityScore(product: Product, behaviorData: any): number {
    const viewedProducts = this.allProducts.filter(
      (p) => behaviorData.viewedProducts.includes(p.id) || behaviorData.clickedProducts.includes(p.id),
    )

    if (viewedProducts.length === 0) return 0

    let maxSimilarity = 0
    for (const viewedProduct of viewedProducts) {
      const similarity = this.calculateTagSimilarity(product.tags, viewedProduct.tags)
      maxSimilarity = Math.max(maxSimilarity, similarity)
    }

    return maxSimilarity
  }

  // Calculate tag similarity between two products
  private calculateTagSimilarity(tags1: string[], tags2: string[]): number {
    const set1 = new Set(tags1.map((tag) => tag.toLowerCase()))
    const set2 = new Set(tags2.map((tag) => tag.toLowerCase()))

    const intersection = new Set([...set1].filter((tag) => set2.has(tag)))
    const union = new Set([...set1, ...set2])

    return union.size > 0 ? intersection.size / union.size : 0
  }

  // Calculate price range preference score
  private getPriceRangeScore(product: Product, behaviorData: any): number {
    const viewedProducts = this.allProducts.filter(
      (p) => behaviorData.viewedProducts.includes(p.id) || behaviorData.clickedProducts.includes(p.id),
    )

    if (viewedProducts.length === 0) return 0

    const viewedPrices = viewedProducts.map((p) => p.price)
    const avgPrice = viewedPrices.reduce((sum, price) => sum + price, 0) / viewedPrices.length
    const priceStdDev = Math.sqrt(
      viewedPrices.reduce((sum, price) => sum + Math.pow(price - avgPrice, 2), 0) / viewedPrices.length,
    )

    // Score based on how close the product price is to user's preferred range
    const priceDiff = Math.abs(product.price - avgPrice)
    const normalizedDiff = priceStdDev > 0 ? priceDiff / priceStdDev : priceDiff / avgPrice

    return Math.max(0, 2 - normalizedDiff)
  }

  // Fallback recommendations when no behavioral data is available
  private async getFallbackRecommendations(
    excludeProductIds: string[],
    maxResults: number,
  ): Promise<RecommendationResult> {
    const availableProducts = this.allProducts.filter((p) => !excludeProductIds.includes(p.id) && p.inStock)

    // Prioritize featured products, then by rating, then by review count
    const sortedProducts = availableProducts.sort((a, b) => {
      // Featured products first
      if (a.featured && !b.featured) return -1
      if (!a.featured && b.featured) return 1

      // Then by rating
      if (a.rating !== b.rating) return b.rating - a.rating

      // Then by review count
      return b.reviewCount - a.reviewCount
    })

    return {
      products: sortedProducts.slice(0, maxResults),
      algorithm: "trending",
      confidence: 0.3,
    }
  }

  // Calculate confidence score based on available behavioral data
  private calculateConfidence(behaviorData: any): number {
    let confidence = 0

    // More viewed products = higher confidence
    confidence += Math.min(behaviorData.viewedProducts.length * 0.1, 0.4)

    // More clicked products = higher confidence
    confidence += Math.min(behaviorData.clickedProducts.length * 0.15, 0.3)

    // Category preferences = higher confidence
    confidence += Math.min(behaviorData.preferredCategories.length * 0.1, 0.2)

    // Search history = higher confidence
    confidence += Math.min(behaviorData.recentSearches.length * 0.05, 0.1)

    return Math.min(confidence, 1.0)
  }

  // Get recommendations for a specific category
  async getCategoryRecommendations(
    category: string,
    excludeProductIds: string[] = [],
    maxResults = 6,
  ): Promise<Product[]> {
    if (this.allProducts.length === 0) {
      await this.loadProducts()
    }

    const categoryProducts = this.allProducts.filter(
      (p) => p.category === category && !excludeProductIds.includes(p.id) && p.inStock,
    )

    // Sort by rating and review count
    return categoryProducts
      .sort((a, b) => {
        if (a.rating !== b.rating) return b.rating - a.rating
        return b.reviewCount - a.reviewCount
      })
      .slice(0, maxResults)
  }

  // Get recommendations based on search query
  async getSearchBasedRecommendations(
    searchQuery: string,
    excludeProductIds: string[] = [],
    maxResults = 6,
  ): Promise<Product[]> {
    if (this.allProducts.length === 0) {
      await this.loadProducts()
    }

    const query = searchQuery.toLowerCase().trim()
    const matchingProducts = this.allProducts.filter((p) => {
      if (excludeProductIds.includes(p.id) || !p.inStock) return false

      return (
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.tags.some((tag) => tag.toLowerCase().includes(query)) ||
        p.category.toLowerCase().includes(query)
      )
    })

    // Sort by relevance (exact matches first, then partial matches)
    return matchingProducts
      .sort((a, b) => {
        const aExactMatch = a.name.toLowerCase().includes(query) ? 1 : 0
        const bExactMatch = b.name.toLowerCase().includes(query) ? 1 : 0

        if (aExactMatch !== bExactMatch) return bExactMatch - aExactMatch

        if (a.rating !== b.rating) return b.rating - a.rating
        return b.reviewCount - a.reviewCount
      })
      .slice(0, maxResults)
  }

  // Get similar products based on a specific product
  async getSimilarProducts(productId: string, maxResults = 6): Promise<Product[]> {
    if (this.allProducts.length === 0) {
      await this.loadProducts()
    }

    const targetProduct = this.allProducts.find((p) => p.id === productId)
    if (!targetProduct) return []

    const similarProducts = this.allProducts
      .filter((p) => p.id !== productId && p.inStock)
      .map((product) => ({
        product,
        similarity: this.calculateProductSimilarity(targetProduct, product),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, maxResults)
      .map((item) => item.product)

    return similarProducts
  }

  // Calculate similarity between two products
  private calculateProductSimilarity(product1: Product, product2: Product): number {
    let similarity = 0

    // Same category gets high similarity
    if (product1.category === product2.category) {
      similarity += 0.4
    }

    // Tag similarity
    const tagSimilarity = this.calculateTagSimilarity(product1.tags, product2.tags)
    similarity += tagSimilarity * 0.3

    // Price similarity (closer prices = higher similarity)
    const priceDiff = Math.abs(product1.price - product2.price)
    const avgPrice = (product1.price + product2.price) / 2
    const priceSimiliarity = Math.max(0, 1 - priceDiff / avgPrice)
    similarity += priceSimiliarity * 0.2

    // Rating similarity
    const ratingDiff = Math.abs(product1.rating - product2.rating)
    const ratingSimilarity = Math.max(0, 1 - ratingDiff / 5)
    similarity += ratingSimilarity * 0.1

    return similarity
  }
}

export const recommendationEngine = RecommendationEngine.getInstance()
