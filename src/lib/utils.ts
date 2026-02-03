import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formate un montant en devise
 */
export function formatCurrency(value: number, currency: string = "EUR"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
  }).format(value)
}

/**
 * Fonction utilitaire pour faire des appels API sécurisés
 * Vérifie que la réponse est OK et de type JSON avant de parser
 */
export async function safeFetch(url: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(url, options)
  
  if (!response.ok) {
    // Vérifier si la réponse est du JSON avant de parser
    const contentType = response.headers.get("content-type")
    if (contentType && contentType.includes("application/json")) {
      const error = await response.json().catch(() => ({ error: "Erreur inconnue" }))
      throw new Error(error.error || `Erreur HTTP ${response.status}`)
    } else {
      // Si ce n'est pas du JSON, c'est probablement une page d'erreur HTML
      throw new Error(`Erreur HTTP ${response.status}: ${response.statusText}`)
    }
  }
  
  // Vérifier que la réponse est bien du JSON
  const contentType = response.headers.get("content-type")
  if (!contentType || !contentType.includes("application/json")) {
    throw new Error("La réponse n'est pas au format JSON")
  }
  
  return response
}

/**
 * Fonction utilitaire pour parser une réponse JSON de manière sécurisée
 */
export async function safeJsonResponse<T = any>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type")
  if (!contentType || !contentType.includes("application/json")) {
    throw new Error("La réponse n'est pas au format JSON")
  }
  
  try {
    return await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("Impossible de parser la réponse JSON")
    }
    throw error
  }
}

/**
 * Fonction utilitaire pour parser une réponse d'erreur JSON de manière sécurisée
 * Retourne un objet avec une propriété error, ou null si la réponse n'est pas du JSON
 */
export async function safeParseErrorResponse(response: Response): Promise<{ error: string } | null> {
  const contentType = response.headers.get("content-type")
  if (!contentType || !contentType.includes("application/json")) {
    return { error: `Erreur HTTP ${response.status}: ${response.statusText}` }
  }
  
  try {
    return await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { error: `Erreur HTTP ${response.status}: ${response.statusText}` }
    }
    return { error: "Erreur inconnue" }
  }
}
