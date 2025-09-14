"use client"

import { useState, useEffect } from "react"
import { type Product, getProducts } from "@/lib/products"
import { ProductCard } from "./product-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface RelatedProductsProps {
  currentProduct: Product
  maxItems?: number
}

export function RelatedProducts({ currentProduct, maxItems = 8 }: RelatedProductsProps) {
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [wishlist, setWishlist] = useState<Set<string>>(new Set())
  const { toast } = useToast()

  const itemsPerView = 4
  const canScrollLeft = currentIndex > 0
  const canScrollRight = currentIndex < relatedProducts.length - itemsPerView

  useEffect(() => {
    const loadRelatedProducts = async () => {
      try {
        const allProducts = await getProducts()

        // Filter out current product and find related products
        const filtered = allProducts.filter((p) => p.id !== currentProduct.id)

        // Prioritize products from same category
        const sameCategory = filtered.filter((p) => p.category === currentProduct.category)
        const otherProducts = filtered.filter((p) => p.category !== currentProduct.category)

        // Combine and limit results
        const related = [...sameCategory, ...otherProducts].slice(0, maxItems)

        setRelatedProducts(related)
      } catch (error) {
        console.error("Error loading related products:", error)
      } finally {
        setLoading(false)
      }
    }

    loadRelatedProducts()
  }, [currentProduct, maxItems])

  const scrollLeft = () => {
    setCurrentIndex(Math.max(0, currentIndex - itemsPerView))
  }

  const scrollRight = () => {
    setCurrentIndex(Math.min(relatedProducts.length - itemsPerView, currentIndex + itemsPerView))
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
          <CardTitle>Related Products</CardTitle>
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

  if (relatedProducts.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Related Products</CardTitle>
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
            {relatedProducts.map((product) => (
              <div key={product.id} className="flex-shrink-0 w-full md:w-1/2 lg:w-1/4">
                <ProductCard
                  product={product}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                  isInWishlist={wishlist.has(product.id)}
                />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
