"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { behaviorTracker } from "@/lib/behavior-tracking"

interface CategoryFilterProps {
  categories: string[]
  selectedCategory: string | null
  onCategoryChange: (category: string | null) => void
  className?: string
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onCategoryChange,
  className = "",
}: CategoryFilterProps) {
  const handleCategoryClick = (category: string | null) => {
    if (category) {
      behaviorTracker.trackCategoryView(category)
    }
    onCategoryChange(category)
  }

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <Button
        variant={selectedCategory === null ? "default" : "outline"}
        size="sm"
        onClick={() => handleCategoryClick(null)}
        className="rounded-full"
      >
        All Products
        {selectedCategory === null && (
          <Badge variant="secondary" className="ml-2 bg-primary-foreground text-primary">
            Active
          </Badge>
        )}
      </Button>

      {categories.map((category) => (
        <Button
          key={category}
          variant={selectedCategory === category ? "default" : "outline"}
          size="sm"
          onClick={() => handleCategoryClick(category)}
          className="rounded-full"
        >
          {category}
          {selectedCategory === category && (
            <Badge variant="secondary" className="ml-2 bg-primary-foreground text-primary">
              Active
            </Badge>
          )}
        </Button>
      ))}
    </div>
  )
}
