"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { type Product, getProduct } from "@/lib/products"
import { ImageGallery } from "@/components/image-gallery"
import { ReviewsSection } from "@/components/reviews-section"
import { RelatedProducts } from "@/components/related-products"
import { YouMightLike } from "@/components/you-might-like"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Star, Heart, ShoppingCart, Truck, Shield, RotateCcw, ArrowLeft, Plus, Minus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAnalytics } from "@/components/analytics-provider"
import Link from "next/link"

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const analytics = useAnalytics()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [isInWishlist, setIsInWishlist] = useState(false)

  useEffect(() => {
    const loadProduct = async () => {
      if (!params.id) return

      try {
        const productData = await getProduct(params.id as string)
        if (productData) {
          setProduct(productData)
          // Track product view with analytics
          analytics.trackProductView(productData.id, productData.name, productData.category, productData.price)
        } else {
          router.push("/404")
        }
      } catch (error) {
        console.error("Error loading product:", error)
        router.push("/404")
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [params.id, router, analytics])

  const handleAddToCart = () => {
    if (!product) return

    analytics.trackAddToCart(product.id, product.name, product.price, quantity)
    toast({
      title: "Added to cart",
      description: `${quantity} × ${product.name} added to your cart.`,
    })
  }

  const handleToggleWishlist = () => {
    if (!product) return

    if (!isInWishlist) {
      analytics.trackWishlistAdd(product.id, product.name, product.price)
    }

    setIsInWishlist(!isInWishlist)
    toast({
      title: isInWishlist ? "Removed from wishlist" : "Added to wishlist",
      description: `${product.name} has been ${isInWishlist ? "removed from" : "added to"} your wishlist.`,
    })
  }

  const handleBuyNow = () => {
    if (!product) return

    analytics.trackAddToCart(product.id, product.name, product.price, quantity)
    toast({
      title: "Redirecting to checkout",
      description: `Proceeding to checkout with ${quantity} × ${product.name}.`,
    })
  }

  const incrementQuantity = () => setQuantity((prev) => prev + 1)
  const decrementQuantity = () => setQuantity((prev) => Math.max(1, prev - 1))

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="aspect-square bg-muted rounded-lg"></div>
              <div className="space-y-4">
                <div className="h-8 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-6 bg-muted rounded w-1/4"></div>
                <div className="h-20 bg-muted rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <Link href="/">
            <Button>Return to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  const discountPercentage = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground transition-colors">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Products
            </Button>
          </Link>
        </nav>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Image Gallery */}
          <div>
            <ImageGallery images={product.images} productName={product.name} />
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Category & Featured Badge */}
            <div className="flex items-center gap-2">
              <Badge variant="outline">{product.category}</Badge>
              {product.featured && <Badge className="bg-primary text-primary-foreground">Featured</Badge>}
              {discountPercentage > 0 && <Badge variant="destructive">-{discountPercentage}% OFF</Badge>}
            </div>

            {/* Product Name */}
            <h1 className="text-3xl font-bold text-balance leading-tight">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>
              <span className="text-lg font-medium">{product.rating}</span>
              <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4">
              <span className="text-4xl font-bold text-primary">${product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <span className="text-xl text-muted-foreground line-through">${product.originalPrice.toFixed(2)}</span>
              )}
            </div>

            {/* Description */}
            <div className="prose prose-sm max-w-none">
              <p className="text-muted-foreground leading-relaxed text-pretty">{product.description}</p>
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${product.inStock ? "bg-green-500" : "bg-red-500"}`} />
              <span className={product.inStock ? "text-green-600" : "text-red-600"}>
                {product.inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <span className="font-medium">Quantity:</span>
              <div className="flex items-center border rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={decrementQuantity}
                  disabled={quantity <= 1}
                  className="h-10 w-10"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="px-4 py-2 min-w-[3rem] text-center">{quantity}</span>
                <Button variant="ghost" size="icon" onClick={incrementQuantity} className="h-10 w-10">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" onClick={handleAddToCart} disabled={!product.inStock} className="flex-1">
                <ShoppingCart className="h-5 w-5 mr-2" />
                Add to Cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleBuyNow}
                disabled={!product.inStock}
                className="flex-1 bg-transparent"
              >
                Buy Now
              </Button>
              <Button size="lg" variant="outline" onClick={handleToggleWishlist}>
                <Heart className={`h-5 w-5 ${isInWishlist ? "fill-current text-red-500" : ""}`} />
              </Button>
            </div>

            {/* Features */}
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">Free Shipping</div>
                      <div className="text-sm text-muted-foreground">On orders over $50</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">Warranty</div>
                      <div className="text-sm text-muted-foreground">1 year coverage</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <RotateCcw className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">Returns</div>
                      <div className="text-sm text-muted-foreground">30-day policy</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Separator className="my-12" />

        {/* Personalized Recommendations */}
        <div className="mb-12">
          <YouMightLike title="You Might Also Like" excludeProductIds={[product.id]} maxResults={6} />
        </div>

        <Separator className="my-12" />

        {/* Reviews Section */}
        <div className="mb-12">
          <ReviewsSection productId={product.id} averageRating={product.rating} totalReviews={product.reviewCount} />
        </div>

        <Separator className="my-12" />

        {/* Related Products */}
        <RelatedProducts currentProduct={product} />
      </div>
    </div>
  )
}
