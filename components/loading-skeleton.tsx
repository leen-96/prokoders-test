import { Card, CardContent } from "@/components/ui/card"

interface LoadingSkeletonProps {
  variant?: "product" | "list" | "detail" | "review"
  count?: number
}

export function LoadingSkeleton({ variant = "product", count = 1 }: LoadingSkeletonProps) {
  const skeletons = Array.from({ length: count }, (_, i) => i)

  if (variant === "product") {
    return (
      <>
        {skeletons.map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-0">
              <div className="aspect-square bg-muted rounded-t-lg mb-4"></div>
              <div className="p-4 space-y-3">
                <div className="h-4 bg-muted rounded w-1/4"></div>
                <div className="h-5 bg-muted rounded w-3/4"></div>
                <div className="flex items-center gap-2">
                  <div className="h-4 bg-muted rounded w-20"></div>
                  <div className="h-4 bg-muted rounded w-16"></div>
                </div>
                <div className="h-6 bg-muted rounded w-1/3"></div>
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </>
    )
  }

  if (variant === "list") {
    return (
      <div className="space-y-4">
        {skeletons.map((i) => (
          <div key={i} className="flex gap-4 p-4 border rounded-lg animate-pulse">
            <div className="w-24 h-24 bg-muted rounded"></div>
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-muted rounded w-3/4"></div>
              <div className="h-4 bg-muted rounded w-1/2"></div>
              <div className="h-4 bg-muted rounded w-1/4"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (variant === "detail") {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
        <div className="space-y-4">
          <div className="aspect-square bg-muted rounded-lg"></div>
          <div className="flex gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="w-16 h-16 bg-muted rounded"></div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="flex gap-2">
            <div className="h-6 bg-muted rounded w-20"></div>
            <div className="h-6 bg-muted rounded w-16"></div>
          </div>
          <div className="h-8 bg-muted rounded w-3/4"></div>
          <div className="h-6 bg-muted rounded w-1/2"></div>
          <div className="h-10 bg-muted rounded w-1/3"></div>
          <div className="space-y-2">
            <div className="h-4 bg-muted rounded w-full"></div>
            <div className="h-4 bg-muted rounded w-5/6"></div>
            <div className="h-4 bg-muted rounded w-4/6"></div>
          </div>
          <div className="flex gap-4">
            <div className="h-12 bg-muted rounded flex-1"></div>
            <div className="h-12 bg-muted rounded flex-1"></div>
            <div className="h-12 bg-muted rounded w-12"></div>
          </div>
        </div>
      </div>
    )
  }

  if (variant === "review") {
    return (
      <div className="space-y-6">
        {skeletons.map((i) => (
          <div key={i} className="space-y-3 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-muted rounded-full"></div>
              <div className="space-y-1">
                <div className="h-4 bg-muted rounded w-24"></div>
                <div className="h-3 bg-muted rounded w-32"></div>
              </div>
            </div>
            <div className="space-y-2 pl-13">
              <div className="h-4 bg-muted rounded w-full"></div>
              <div className="h-4 bg-muted rounded w-4/5"></div>
              <div className="h-4 bg-muted rounded w-3/5"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return null
}
