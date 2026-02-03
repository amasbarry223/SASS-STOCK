"use client"

import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface ErrorStateProps {
  title?: string
  description?: string
  error?: Error | string
  onRetry?: () => void
  retryLabel?: string
  className?: string
}

export function ErrorState({
  title = "Une erreur est survenue",
  description = "Impossible de charger les données. Veuillez réessayer.",
  error,
  onRetry,
  retryLabel = "Réessayer",
  className,
}: ErrorStateProps) {
  const errorMessage = error instanceof Error ? error.message : typeof error === "string" ? error : undefined

  return (
    <Card className={cn("border-destructive/50", className)} role="alert" aria-live="assertive">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-destructive" aria-hidden="true" />
          <CardTitle className="text-destructive">{title}</CardTitle>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {errorMessage && (
        <CardContent>
          <p className="text-sm text-muted-foreground font-mono bg-muted p-2 rounded">
            {errorMessage}
          </p>
        </CardContent>
      )}
      {onRetry && (
        <CardFooter>
          <Button onClick={onRetry} variant="outline" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            {retryLabel}
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}

