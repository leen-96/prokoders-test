"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, X } from "lucide-react"
import { SearchSuggestions } from "./search-suggestions"
import { behaviorTracker } from "@/lib/behavior-tracking"

interface SearchBarProps {
  onSearch: (query: string) => void
  placeholder?: string
  className?: string
}

export function SearchBar({ onSearch, placeholder = "Search products...", className = "" }: SearchBarProps) {
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  // Trigger search when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim()) {
      behaviorTracker.trackSearch(debouncedQuery)
    }
    onSearch(debouncedQuery)
  }, [debouncedQuery, onSearch])

  const handleClear = () => {
    setQuery("")
    setDebouncedQuery("")
    setShowSuggestions(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      behaviorTracker.trackSearch(query)
      onSearch(query)
      setShowSuggestions(false)
    }
  }

  const handleFocus = () => {
    setIsFocused(true)
    setShowSuggestions(true)
  }

  const handleBlur = () => {
    setIsFocused(false)
    // Delay hiding suggestions to allow for clicks
    setTimeout(() => {
      if (!isFocused) {
        setShowSuggestions(false)
      }
    }, 200)
  }

  const handleSuggestionSelect = (selectedQuery: string) => {
    setQuery(selectedQuery)
    setDebouncedQuery(selectedQuery)
    setShowSuggestions(false)
    behaviorTracker.trackSearch(selectedQuery)
    onSearch(selectedQuery)
  }

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={`pl-10 pr-10 h-12 text-base transition-all duration-200 ${
            isFocused ? "ring-2 ring-primary/20 border-primary" : ""
          }`}
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 hover:bg-muted"
            onClick={handleClear}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Search Suggestions */}
      <SearchSuggestions
        query={query}
        onSelect={handleSuggestionSelect}
        isVisible={showSuggestions}
        onClose={() => setShowSuggestions(false)}
      />
    </form>
  )
}
