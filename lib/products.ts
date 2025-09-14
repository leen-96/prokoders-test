export interface Product {
  id: string
  name: string
  price: number
  originalPrice?: number
  description: string
  category: string
  tags: string[]
  images: string[]
  rating: number
  reviewCount: number
  inStock: boolean
  featured?: boolean
}

export interface Review {
  id: string
  productId: string
  userName: string
  rating: number
  comment: string
  date: string
  verified: boolean
}

// Mock product data
export const products: Product[] = [
  {
    id: "1",
    name: "Premium Wireless Headphones",
    price: 299.99,
    originalPrice: 399.99,
    description:
      "High-quality wireless headphones with noise cancellation and premium sound quality. Perfect for music lovers and professionals.",
    category: "Electronics",
    tags: ["wireless", "audio", "premium", "noise-cancelling"],
    images: ["/premium-wireless-headphones-black.jpg", "/wireless-headphones-side.png", "/headphones-with-case.png"],
    rating: 4.8,
    reviewCount: 124,
    inStock: true,
    featured: true,
  },
  {
    id: "2",
    name: "Smart Fitness Watch",
    price: 199.99,
    description: "Advanced fitness tracking with heart rate monitoring, GPS, and smartphone integration.",
    category: "Wearables",
    tags: ["fitness", "smartwatch", "health", "gps"],
    images: ["/smart-fitness-watch-black.jpg", "/fitness-watch-on-wrist.png", "/smartwatch-display-screen.jpg"],
    rating: 4.6,
    reviewCount: 89,
    inStock: true,
    featured: true,
  },
  {
    id: "3",
    name: "Ergonomic Office Chair",
    price: 449.99,
    originalPrice: 599.99,
    description:
      "Professional ergonomic office chair with lumbar support and adjustable height. Perfect for long work sessions.",
    category: "Furniture",
    tags: ["office", "ergonomic", "chair", "furniture"],
    images: ["/ergonomic-office-chair-black.jpg", "/office-chair-side-view.png", "/chair-lumbar-support-detail.jpg"],
    rating: 4.7,
    reviewCount: 156,
    inStock: true,
  },
  {
    id: "4",
    name: "Mechanical Gaming Keyboard",
    price: 129.99,
    description: "RGB mechanical keyboard with customizable keys and gaming-optimized switches.",
    category: "Electronics",
    tags: ["gaming", "keyboard", "mechanical", "rgb"],
    images: ["/mechanical-gaming-keyboard-rgb.jpg", "/keyboard-keys-close-up.jpg", "/gaming-keyboard-lighting.jpg"],
    rating: 4.5,
    reviewCount: 203,
    inStock: true,
  },
  {
    id: "5",
    name: "Portable Bluetooth Speaker",
    price: 79.99,
    originalPrice: 99.99,
    description: "Compact waterproof Bluetooth speaker with 360-degree sound and long battery life.",
    category: "Electronics",
    tags: ["bluetooth", "speaker", "portable", "waterproof"],
    images: ["/portable-bluetooth-speaker.jpg", "/speaker-waterproof-design.jpg", "/bluetooth-speaker-size-comparison.jpg"],
    rating: 4.4,
    reviewCount: 67,
    inStock: true,
  },
  {
    id: "6",
    name: "Professional Camera Lens",
    price: 899.99,
    description: "High-quality 85mm portrait lens with image stabilization and fast autofocus.",
    category: "Photography",
    tags: ["camera", "lens", "photography", "portrait"],
    images: ["/professional-camera-lens-85mm.jpg", "/camera-lens-mounted-on-camera.jpg", "/lens-optical-elements.jpg"],
    rating: 4.9,
    reviewCount: 45,
    inStock: true,
    featured: true,
  },
]

// Mock reviews data
export const reviews: Review[] = [
  {
    id: "r1",
    productId: "1",
    userName: "Alex Johnson",
    rating: 5,
    comment: "Amazing sound quality and the noise cancellation is incredible. Worth every penny!",
    date: "2024-01-15",
    verified: true,
  },
  {
    id: "r2",
    productId: "1",
    userName: "Sarah Chen",
    rating: 4,
    comment: "Great headphones, very comfortable for long listening sessions. Battery life is excellent.",
    date: "2024-01-10",
    verified: true,
  },
  {
    id: "r3",
    productId: "2",
    userName: "Mike Rodriguez",
    rating: 5,
    comment: "Perfect fitness companion. Accurate heart rate monitoring and GPS tracking.",
    date: "2024-01-12",
    verified: true,
  },
]

// API functions
export async function getProducts(): Promise<Product[]> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 100))
  return products
}

export async function getProduct(id: string): Promise<Product | null> {
  await new Promise((resolve) => setTimeout(resolve, 100))
  return products.find((p) => p.id === id) || null
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  await new Promise((resolve) => setTimeout(resolve, 100))
  return products.filter((p) => p.category === category)
}

export async function getFeaturedProducts(): Promise<Product[]> {
  await new Promise((resolve) => setTimeout(resolve, 100))
  return products.filter((p) => p.featured)
}

export async function getReviews(productId: string): Promise<Review[]> {
  await new Promise((resolve) => setTimeout(resolve, 100))
  return reviews.filter((r) => r.productId === productId)
}

export async function searchProducts(query: string): Promise<Product[]> {
  await new Promise((resolve) => setTimeout(resolve, 100))
  const lowercaseQuery = query.toLowerCase()
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(lowercaseQuery) ||
      p.description.toLowerCase().includes(lowercaseQuery) ||
      p.tags.some((tag) => tag.toLowerCase().includes(lowercaseQuery)),
  )
}
