"use client"

import type React from "react"

import { motion } from "framer-motion"
import { Button, type ButtonProps } from "@/components/ui/button"
import type { ReactNode } from "react"

interface EnhancedButtonProps extends ButtonProps {
  children: ReactNode
  loading?: boolean
  success?: boolean
}

export function EnhancedButton({
  children,
  loading = false,
  success = false,
  disabled,
  onClick,
  ...props
}: EnhancedButtonProps) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (loading || disabled) return
    onClick?.(e)
  }

  return (
    <motion.div
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      transition={{ duration: 0.1 }}
    >
      <Button
        {...props}
        disabled={disabled || loading}
        onClick={handleClick}
        className={`relative overflow-hidden transition-all duration-200 ${props.className || ""}`}
      >
        <motion.div
          className="flex items-center justify-center gap-2"
          animate={{
            opacity: loading ? 0.7 : 1,
          }}
          transition={{ duration: 0.2 }}
        >
          {loading && (
            <motion.div
              className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
            />
          )}
          {success ? (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.3, ease: "backOut" }}>
              ✓
            </motion.div>
          ) : (
            children
          )}
        </motion.div>

        {/* Ripple effect */}
        <motion.div
          className="absolute inset-0 bg-white/20 rounded-full"
          initial={{ scale: 0, opacity: 0 }}
          whileTap={{ scale: 4, opacity: [0, 1, 0] }}
          transition={{ duration: 0.4 }}
        />
      </Button>
    </motion.div>
  )
}
