"use client"

import { RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

interface LoadingProps {
  size?: "sm" | "md" | "lg"
  text?: string
  className?: string
  fullScreen?: boolean
}

export function Loading({ size = "md", text, className, fullScreen = false }: LoadingProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  }

  const content = (
    <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <RefreshCw className={cn("animate-spin text-primary", sizeClasses[size])} aria-hidden="true" />
      {text && (
        <p className="text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">
          {text}
        </p>
      )}
      <span className="sr-only">Chargement en cours...</span>
    </div>
  )

  if (fullScreen) {
    return (
      <div className="flex items-center justify-center min-h-screen" role="status" aria-label="Chargement">
        {content}
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center h-64" role="status" aria-label="Chargement">
      {content}
    </div>
  )
}

