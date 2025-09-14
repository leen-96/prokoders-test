"use client"

import { useState, useEffect, useRef } from "react"
import { type Product, searchProducts } from "@/lib/products"
import { analyticsTracker } from "@/lib/analytics"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Clock, TrendingUp } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

interface SearchSuggestionsProps {
  query: string
  onSelect: (query: string) => void
  isVisible: boolean
  onClose: () => void
}

export function SearchSuggestions({ query, onSelect, isVisible, onClose }: SearchSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Product[]>([])
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load recent searches from analytics
    const searches = analyticsTracker.getTopSearchQueries(5)
    setRecentSearches(searches.map((s) => s.query))
  }, [])

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([])
      return
    }

    const loadSuggestions = async () => {
      setLoading(true)
      try {
        const results = await searchProducts(query)
        setSuggestions(results.slice(0, 6))
      } catch (error) {
        console.error("Error loading search suggestions:", error)
      } finally {
        setLoading(false)
      }
    }

    const debounceTimer = setTimeout(loadSuggestions, 300)
    return () => clearTimeout(debounceTimer)
  }, [query])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    if (isVisible) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isVisible, onClose])

  if (!isVisible) return null

  const hasQuery = query.trim().length > 0
  const hasResults = suggestions.length > 0
  const hasRecentSearches = recentSearches.length > 0

  return (
    <div ref={containerRef} className="absolute top-full left-0 right-0 z-50 mt-2">
      <Card className="shadow-lg border-2">
        <CardContent className="p-0 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-muted-foreground">
              <div className="animate-spin w-4 h-4 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
              Searching...
            </div>
          ) : (
            <div className="divide-y">
              {/* Recent Searches */}
              {!hasQuery && hasRecentSearches && (
                <div className="p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-3">
                    <Clock className="h-4 w-4" />
                    Recent Searches
                  </div>
                  <div className="space-y-2">
                    {recentSearches.map((search, index) => (
                      <button
                        key={index}
                        onClick={() => onSelect(search)}
                        className="flex items-center gap-3 w-full p-2 rounded-md hover:bg-muted transition-colors text-left"
                      >
                        <Search className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{search}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Search Results */}
              {hasQuery && hasResults && (
                <div className="p-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-3">
                    <TrendingUp className="h-4 w-4" />
                    Products ({suggestions.length})
                  </div>
                  <div className="space-y-2">
                    {suggestions.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.id}`}
                        onClick={onClose}
                        className="flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors"
                      >
                        <div className="relative w-10 h-10 bg-muted rounded overflow-hidden flex-shrink-0">
                          <Image
                            src={product.images[0] || "/placeholder.svg"}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">{product.name}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {product.category}
                            </Badge>
                            <span className="text-sm font-medium text-primary">${product.price.toFixed(2)}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* No Results */}
              {hasQuery && !loading && !hasResults && (
                <div className="p-4 text-center text-muted-foreground">
                  <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <div className="text-sm">No products found for "{query}"</div>
                  <div className="text-xs mt-1">Try different keywords or browse categories</div>
                </div>
              )}

              {/* Empty State */}
              {!hasQuery && !hasRecentSearches && (
                <div className="p-4 text-center text-muted-foreground">
                  <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <div className="text-sm">Start typing to search products</div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
