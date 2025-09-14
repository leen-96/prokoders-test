"use client"

import { useState, useEffect, useCallback } from "react"
import { type Product, getProducts, searchProducts, getProductsByCategory } from "@/lib/products"
import { ProductGrid } from "@/components/product-grid"
import { SearchBar } from "@/components/search-bar"
import { CategoryFilter } from "@/components/category-filter"
import { BehaviorInsights } from "@/components/behavior-insights"
import { YouMightLike } from "@/components/you-might-like"
import { PersonalizedSections } from "@/components/personalized-sections"
import { FloatingElements } from "@/components/floating-elements"
import { EnhancedCard } from "@/components/enhanced-card"
import { useAnalytics } from "@/components/analytics-provider"
import { Button } from "@/components/ui/button"
import { SlidersHorizontal, Grid3X3, List, BarChart3, Sparkles } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [sortBy, setSortBy] = useState<"name" | "price" | "rating">("name")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")
  const analytics = useAnalytics()

  // Get unique categories from products
  const categories = Array.from(new Set(products.map((p) => p.category))).sort()

  const loadProducts = useCallback(async () => {
    setLoading(true)
    try {
      let result: Product[] = []

      if (searchQuery.trim()) {
        result = await searchProducts(searchQuery)
      } else if (selectedCategory) {
        result = await getProductsByCategory(selectedCategory)
      } else {
        result = await getProducts()
      }

      // Apply sorting
      result.sort((a, b) => {
        let comparison = 0
        switch (sortBy) {
          case "name":
            comparison = a.name.localeCompare(b.name)
            break
          case "price":
            comparison = a.price - b.price
            break
          case "rating":
            comparison = a.rating - b.rating
            break
        }
        return sortOrder === "asc" ? comparison : -comparison
      })

      setProducts(result)
    } catch (error) {
      console.error("Error loading products:", error)
    } finally {
      setLoading(false)
    }
  }, [searchQuery, selectedCategory, sortBy, sortOrder])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setSelectedCategory(null) // Clear category when searching
  }

  const handleCategoryChange = (category: string | null) => {
    setSelectedCategory(category)
    setSearchQuery("") // Clear search when filtering by category
    if (category) {
      const categoryProducts = products.filter((p) => p.category === category)
      analytics.trackCategoryView(category, categoryProducts.length)
    }
  }

  useEffect(() => {
    if (searchQuery.trim() && products.length >= 0) {
      analytics.trackSearch(searchQuery, products.length)
    }
  }, [searchQuery, products.length, analytics])

  // Show personalized sections when no search/filter is active
  const showPersonalizedSections = !searchQuery && !selectedCategory

  return (
    <div className="min-h-screen bg-background relative">
      <FloatingElements />

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-glass border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="animate-fade-in">
              <h1 className="text-3xl font-bold text-balance gradient-text">ShopSmart</h1>
              <p className="text-muted-foreground text-pretty animate-slide-up">
                Discover products tailored to your preferences
              </p>
            </div>

            <div className="flex items-center gap-2 animate-fade-in">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="icon" className="animate-glow bg-transparent">
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5" />
                      Shopping Insights
                    </DialogTitle>
                  </DialogHeader>
                  <BehaviorInsights />
                </DialogContent>
              </Dialog>

              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className="transition-all duration-200"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("list")}
                className="transition-all duration-200"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="animate-scale-in">
            <SearchBar
              onSearch={handleSearch}
              placeholder="Search for products, brands, or categories..."
              className="max-w-2xl mx-auto mb-4"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 animate-slide-up">
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={handleCategoryChange}
            />

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Sort by:</span>
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split("-")
                    setSortBy(field as "name" | "price" | "rating")
                    setSortOrder(order as "asc" | "desc")
                  }}
                  className="text-sm border rounded px-2 py-1 bg-background transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                >
                  <option value="name-asc">Name (A-Z)</option>
                  <option value="name-desc">Name (Z-A)</option>
                  <option value="price-asc">Price (Low to High)</option>
                  <option value="price-desc">Price (High to Low)</option>
                  <option value="rating-desc">Rating (High to Low)</option>
                  <option value="rating-asc">Rating (Low to High)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {showPersonalizedSections ? (
          // Personalized homepage experience
          <div className="space-y-12">
            {/* Main recommendations */}
            <EnhancedCard hover={false} className="animate-bounce-in">
              <YouMightLike title="Recommended for You" maxResults={8} />
            </EnhancedCard>

            <Separator className="animate-fade-in" />

            {/* Personalized sections */}
            <div className="animate-slide-up">
              <PersonalizedSections />
            </div>

            <Separator className="animate-fade-in" />

            {/* All products fallback */}
            <EnhancedCard delay={0.3}>
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-6 gradient-text">All Products</h2>
                <ProductGrid products={products} loading={loading} />
              </div>
            </EnhancedCard>
          </div>
        ) : (
          // Search/filter results
          <div>
            {/* Results Info */}
            <div className="flex items-center justify-between mb-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-semibold">
                  {searchQuery
                    ? `Search results for "${searchQuery}"`
                    : selectedCategory
                      ? `${selectedCategory} Products`
                      : "All Products"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {loading ? "Loading..." : `${products.length} products found`}
                </p>
              </div>
            </div>

            <Separator className="mb-8 animate-fade-in" />

            {/* Product Grid */}
            <div className="animate-slide-up">
              <ProductGrid products={products} loading={loading} />
            </div>

            {/* Recommendations based on current view */}
            {!loading && products.length > 0 && (
              <div className="mt-12">
                <Separator className="mb-8 animate-fade-in" />
                <EnhancedCard delay={0.2}>
                  <YouMightLike
                    title="You Might Also Like"
                    excludeProductIds={products.map((p) => p.id)}
                    maxResults={6}
                  />
                </EnhancedCard>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
