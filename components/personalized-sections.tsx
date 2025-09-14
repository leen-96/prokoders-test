"use client"

import type React from "react"

import { useState, useEffect } from "react"
import type { Product } from "@/lib/products"
import { recommendationEngine } from "@/lib/recommendation-engine"
import { analyticsTracker } from "@/lib/analytics"
import { ProductCard } from "./product-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Eye, Search, Heart } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface PersonalizedSectionProps {
  title: string
  icon: React.ReactNode
  products: Product[]
  loading: boolean
  onRefresh?: () => void
}

function PersonalizedSection({ title, icon, products, loading, onRefresh }: PersonalizedSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [wishlist, setWishlist] = useState<Set<string>>(new Set())
  const { toast } = useToast()

  const itemsPerView = 4
  const canScrollLeft = currentIndex > 0
  const canScrollRight = currentIndex < products.length - itemsPerView

  const scrollLeft = () => {
    setCurrentIndex(Math.max(0, currentIndex - itemsPerView))
  }

  const scrollRight = () => {
    setCurrentIndex(Math.min(products.length - itemsPerView, currentIndex + itemsPerView))
  }

  const handleAddToCart = (product: Product) => {
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  const handleToggleWishlist = (product: Product) => {
    const newWishlist = new Set(wishlist)
    if (newWishlist.has(product.id)) {
      newWishlist.delete(product.id)
      toast({
        title: "Removed from wishlist",
        description: `${product.name} has been removed from your wishlist.`,
      })
    } else {
      newWishlist.add(product.id)
      toast({
        title: "Added to wishlist",
        description: `${product.name} has been added to your wishlist.`,
      })
    }
    setWishlist(newWishlist)
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {icon}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted rounded-lg aspect-square mb-4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (products.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {icon}
            {title}
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={scrollLeft} disabled={!canScrollLeft}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={scrollRight} disabled={!canScrollRight}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-300 ease-in-out gap-4"
            style={{ transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)` }}
          >
            {products.map((product, index) => (
              <div key={product.id} className="flex-shrink-0 w-full md:w-1/2 lg:w-1/4">
                <ProductCard
                  product={product}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                  isInWishlist={wishlist.has(product.id)}
                  position={index}
                  listType={title.toLowerCase().replace(/\s+/g, "_")}
                />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function PersonalizedSections() {
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([])
  const [searchBased, setSearchBased] = useState<Product[]>([])
  const [categoryBased, setCategoryBased] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPersonalizedSections = async () => {
      setLoading(true)
      try {
        // Get recently viewed products
        const viewedProductIds = analyticsTracker.getViewedProducts().slice(0, 8)
        const viewedProducts: Product[] = []

        for (const { productId } of viewedProductIds) {
          const similar = await recommendationEngine.getSimilarProducts(productId, 2)
          viewedProducts.push(...similar)
        }
        setRecentlyViewed(viewedProducts.slice(0, 8))

        // Get search-based recommendations
        const topSearches = analyticsTracker.getTopSearchQueries(3)
        const searchRecommendations: Product[] = []

        for (const { query } of topSearches) {
          const searchResults = await recommendationEngine.getSearchBasedRecommendations(query, [], 3)
          searchRecommendations.push(...searchResults)
        }
        setSearchBased(searchRecommendations.slice(0, 8))

        // Get category-based recommendations
        const categoryInterests = analyticsTracker.getCategoryInterests().slice(0, 2)
        const categoryRecommendations: Product[] = []

        for (const { category } of categoryInterests) {
          const categoryResults = await recommendationEngine.getCategoryRecommendations(category, [], 4)
          categoryRecommendations.push(...categoryResults)
        }
        setCategoryBased(categoryRecommendations.slice(0, 8))
      } catch (error) {
        console.error("Error loading personalized sections:", error)
      } finally {
        setLoading(false)
      }
    }

    loadPersonalizedSections()
  }, [])

  return (
    <div className="space-y-8">
      <PersonalizedSection
        title="Because You Viewed"
        icon={<Eye className="h-5 w-5" />}
        products={recentlyViewed}
        loading={loading}
      />

      <PersonalizedSection
        title="Based on Your Searches"
        icon={<Search className="h-5 w-5" />}
        products={searchBased}
        loading={loading}
      />

      <PersonalizedSection
        title="More in Your Favorite Categories"
        icon={<Heart className="h-5 w-5" />}
        products={categoryBased}
        loading={loading}
      />
    </div>
  )
}
