"use client"

import { useState, useEffect } from "react"
import { analyticsTracker } from "@/lib/analytics"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Search, TrendingUp, Clock } from "lucide-react"
import { Separator } from "@/components/ui/separator"

export function BehaviorInsights() {
  const [sessionData, setSessionData] = useState<any>(null)
  const [topSearches, setTopSearches] = useState<Array<{ query: string; count: number }>>([])
  const [viewedProducts, setViewedProducts] = useState<
    Array<{ productId: string; viewCount: number; lastViewed: number }>
  >([])
  const [categoryInterests, setCategoryInterests] = useState<Array<{ category: string; score: number }>>([])

  useEffect(() => {
    const loadInsights = () => {
      setSessionData(analyticsTracker.getSessionData())
      setTopSearches(analyticsTracker.getTopSearchQueries(5))
      setViewedProducts(analyticsTracker.getViewedProducts().slice(0, 5))
      setCategoryInterests(analyticsTracker.getCategoryInterests().slice(0, 5))
    }

    loadInsights()

    // Update insights every 30 seconds
    const interval = setInterval(loadInsights, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleClearData = () => {
    analyticsTracker.clearAnalytics()
    setSessionData(analyticsTracker.getSessionData())
    setTopSearches([])
    setViewedProducts([])
    setCategoryInterests([])
  }

  if (!sessionData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Behavior Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const sessionDuration = Math.round((sessionData.lastActivity - sessionData.startTime) / 1000 / 60)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Your Shopping Behavior
          </CardTitle>
          <Button variant="outline" size="sm" onClick={handleClearData}>
            Clear Data
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Session Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{sessionData.pageViews}</div>
              <div className="text-sm text-muted-foreground">Pages Viewed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{sessionData.events.length}</div>
              <div className="text-sm text-muted-foreground">Total Actions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{sessionDuration}m</div>
              <div className="text-sm text-muted-foreground">Session Time</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {analyticsTracker.getEventsByType("product_view").length}
              </div>
              <div className="text-sm text-muted-foreground">Products Viewed</div>
            </div>
          </div>

          <Separator />

          {/* Top Searches */}
          {topSearches.length > 0 && (
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Search className="h-4 w-4" />
                Recent Searches
              </h4>
              <div className="flex flex-wrap gap-2">
                {topSearches.map((search, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {search.query} ({search.count})
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Category Interests */}
          {categoryInterests.length > 0 && (
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Category Interests
              </h4>
              <div className="space-y-2">
                {categoryInterests.map((category, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm">{category.category}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, (category.score / Math.max(...categoryInterests.map((c) => c.score))) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground w-8">{category.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recently Viewed Products */}
          {viewedProducts.length > 0 && (
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Recently Viewed
              </h4>
              <div className="space-y-2">
                {viewedProducts.map((product, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span>Product {product.productId}</span>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span>{product.viewCount} views</span>
                      <span>•</span>
                      <span>{new Date(product.lastViewed).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Activity Timeline */}
          <div>
            <h4 className="font-semibold mb-3">Recent Activity</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {analyticsTracker
                .getRecentEvents(10)
                .reverse()
                .map((event, index) => (
                  <div key={index} className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                    <span className="capitalize">{event.type.replace("_", " ")}</span>
                    <span>•</span>
                    <span>{new Date(event.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
