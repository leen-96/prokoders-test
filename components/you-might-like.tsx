"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import type { Product } from "@/lib/products"
import { recommendationEngine, type RecommendationResult } from "@/lib/recommendation-engine"
import { ProductCard } from "./product-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, Sparkles, TrendingUp, Target } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface YouMightLikeProps {
  excludeProductIds?: string[]
  maxResults?: number
  title?: string
  className?: string
}

export function YouMightLike({
  excludeProductIds = [],
  maxResults = 8,
  title = "You Might Like",
  className = "",
}: YouMightLikeProps) {
  const [recommendations, setRecommendations] = useState<RecommendationResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [wishlist, setWishlist] = useState<Set<string>>(new Set())
  const { toast } = useToast()

  const memoizedExcludeIds = useMemo(() => excludeProductIds, [excludeProductIds.join(",")])

  const loadRecommendations = useCallback(async () => {
    setLoading(true)
    try {
      const result = await recommendationEngine.getRecommendations(memoizedExcludeIds, maxResults)
      setRecommendations(result)
    } catch (error) {
      console.error("Error loading recommendations:", error)
    } finally {
      setLoading(false)
    }
  }, [memoizedExcludeIds, maxResults])

  useEffect(() => {
    loadRecommendations()
  }, [loadRecommendations])

  const handleRefresh = () => {
    loadRecommendations()
    toast({
      title: "Recommendations refreshed",
      description: "We've updated your personalized recommendations.",
    })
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

  const getAlgorithmIcon = (algorithm: string) => {
    switch (algorithm) {
      case "personalized":
        return <Target className="h-4 w-4" />
      case "trending":
        return <TrendingUp className="h-4 w-4" />
      default:
        return <Sparkles className="h-4 w-4" />
    }
  }

  const getAlgorithmLabel = (algorithm: string) => {
    switch (algorithm) {
      case "personalized":
        return "Personalized for you"
      case "trending":
        return "Trending products"
      default:
        return "Recommended"
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.7) return "bg-green-500"
    if (confidence >= 0.4) return "bg-yellow-500"
    return "bg-gray-500"
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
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

  if (!recommendations || recommendations.products.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">No recommendations available at the moment.</p>
            <Button onClick={handleRefresh} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              {title}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="flex items-center gap-1">
                {getAlgorithmIcon(recommendations.algorithm)}
                {getAlgorithmLabel(recommendations.algorithm)}
              </Badge>
              {recommendations.algorithm === "personalized" && (
                <div className="flex items-center gap-1">
                  <div className={`w-2 h-2 rounded-full ${getConfidenceColor(recommendations.confidence)}`} />
                  <span className="text-xs text-muted-foreground">
                    {Math.round(recommendations.confidence * 100)}% match
                  </span>
                </div>
              )}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendations.products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              isInWishlist={wishlist.has(product.id)}
              position={index}
              listType="recommendations"
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
