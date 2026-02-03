"use client"

import { useState, useEffect, useCallback } from "react"
import { useToast } from "@/hooks/use-toast"

interface Category {
  id: string
  name: string
  slug: string
  description?: string
  organizationId: string
  _count?: {
    products: number
  }
}

/**
 * Hook personnalisé pour gérer les catégories
 * 
 * @param {string} [organizationId] - ID de l'organisation (optionnel, récupère toutes les catégories si non fourni)
 * @returns {Object} Objet contenant:
 *   - categories: Liste des catégories
 *   - loading: État de chargement
 *   - error: Message d'erreur éventuel
 *   - refetch: Fonction pour recharger les catégories
 * 
 * @example
 * ```tsx
 * const { categories, loading } = useCategories(organizationId)
 * ```
 */
export function useCategories(organizationId?: string) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const fetchCategories = useCallback(async (orgId?: string) => {
    try {
      setLoading(true)
      setError(null)
      const url = orgId 
        ? `/api/categories?organizationId=${orgId}`
        : "/api/categories"
      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error("Erreur lors de la récupération des catégories")
      }

      const data = await response.json()
      setCategories(data)
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erreur inconnue"
      setError(errorMessage)
      console.error("Error fetching categories:", err)
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      })
      return []
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    fetchCategories(organizationId)
  }, [organizationId, fetchCategories])

  return {
    categories,
    loading,
    error,
    refetch: () => fetchCategories(organizationId),
  }
}

