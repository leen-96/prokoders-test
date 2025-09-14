"use client"

import { motion } from "framer-motion"
import { Card, type CardProps } from "@/components/ui/card"
import type { ReactNode } from "react"

interface EnhancedCardProps extends CardProps {
  children: ReactNode
  hover?: boolean
  delay?: number
}

export function EnhancedCard({ children, hover = true, delay = 0, className, ...props }: EnhancedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay,
        ease: "easeOut",
      }}
      whileHover={
        hover
          ? {
              y: -4,
              transition: { duration: 0.2 },
            }
          : undefined
      }
    >
      <Card {...props} className={`transition-all duration-300 ${hover ? "hover:shadow-lg" : ""} ${className || ""}`}>
        {children}
      </Card>
    </motion.div>
  )
}
