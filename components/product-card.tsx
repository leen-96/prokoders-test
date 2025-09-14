"use client"

import type React from "react"

import type { Product } from "@/lib/products"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Star, Heart, ShoppingCart } from "lucide-react"
import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useAnalytics } from "@/components/analytics-provider"
import { QuickViewButton } from "./quick-view-modal"

interface ProductCardProps {
  product: Product
  onAddToCart?: (product: Product) => void
  onToggleWishlist?: (product: Product) => void
  isInWishlist?: boolean
  position?: number
  listType?: string
}

export function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isInWishlist = false,
  position = 0,
  listType = "grid",
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const analytics = useAnalytics()

  const handleProductClick = () => {
    analytics.trackProductClick(product.id, product.name, position, listType)
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    analytics.trackAddToCart(product.id, product.name, product.price, 1)
    onAddToCart?.(product)
  }

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isInWishlist) {
      analytics.trackWishlistAdd(product.id, product.name, product.price)
    }
    onToggleWishlist?.(product)
  }

  const discountPercentage = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  return (
    <Link href={`/products/${product.id}`} onClick={handleProductClick}>
      <Card
        className={`group cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
          isHovered ? "ring-2 ring-primary/20" : ""
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <CardContent className="p-0">
          {/* Image Container */}
          <div className="relative aspect-square overflow-hidden rounded-t-lg bg-muted">
            <Image
              src={product.images[0] || "/placeholder.svg"}
              alt={product.name}
              fill
              className={`object-cover transition-all duration-500 group-hover:scale-105 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setImageLoaded(true)}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />

            {/* Loading Skeleton */}
            {!imageLoaded && <div className="absolute inset-0 bg-muted animate-pulse" />}

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {product.featured && (
                <Badge
                  variant="secondary"
                  className="bg-primary text-primary-foreground animate-in fade-in duration-500"
                >
                  Featured
                </Badge>
              )}
              {discountPercentage > 0 && (
                <Badge
                  variant="destructive"
                  className="bg-red-500 text-white animate-in fade-in duration-500 delay-100"
                >
                  -{discountPercentage}%
                </Badge>
              )}
              {!product.inStock && (
                <Badge variant="outline" className="bg-background/90 animate-in fade-in duration-500 delay-200">
                  Out of Stock
                </Badge>
              )}
            </div>

            {/* Wishlist Button */}
            <Button
              variant="ghost"
              size="icon"
              className={`absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-background/80 hover:bg-background transform scale-90 group-hover:scale-100 ${
                isInWishlist ? "text-red-500" : "text-muted-foreground"
              }`}
              onClick={handleToggleWishlist}
            >
              <Heart
                className={`h-4 w-4 transition-all duration-200 ${isInWishlist ? "fill-current scale-110" : ""}`}
              />
            </Button>

            {/* Quick View Button */}
            <QuickViewButton
              product={product}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 translate-y-2 group-hover:translate-y-0"
            />

            {/* Quick Add to Cart */}
            {product.inStock && (
              <Button
                className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 bg-primary/90 hover:bg-primary backdrop-blur-sm"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>
            )}
          </div>

          {/* Product Info */}
          <div className="p-4 space-y-3">
            {/* Category */}
            <Badge variant="outline" className="text-xs animate-in fade-in duration-300">
              {product.category}
            </Badge>

            {/* Product Name */}
            <h3 className="font-semibold text-lg leading-tight text-balance group-hover:text-primary transition-colors duration-200">
              {product.name}
            </h3>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 transition-all duration-200 ${
                      i < Math.floor(product.rating)
                        ? "fill-yellow-400 text-yellow-400 scale-100"
                        : "text-muted-foreground scale-90"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {product.rating} ({product.reviewCount})
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-primary transition-colors duration-200">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">${product.originalPrice.toFixed(2)}</span>
              )}
            </div>

            {/* Description Preview */}
            <p className="text-sm text-muted-foreground line-clamp-2 text-pretty leading-relaxed">
              {product.description}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
