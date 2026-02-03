"use client"

import { useState, useEffect, useCallback } from "react"
import { useToast } from "@/hooks/use-toast"
import { fetchMockOrganizations } from "@/lib/mock-data"

interface Organization {
  id: string
  name: string
  slug?: string
  role?: string
}

/**
 * Hook personnalisé pour gérer les organisations de l'utilisateur
 * Élimine la duplication de code dans les pages dashboard
 * 
 * @returns {Object} Objet contenant:
 *   - organizations: Liste des organisations de l'utilisateur
 *   - loading: État de chargement
 *   - error: Message d'erreur éventuel
 *   - refetch: Fonction pour recharger les organisations
 * 
 * @example
 * ```tsx
 * const { organizations, loading, error, refetch } = useOrganizations()
 * ```
 */
export function useOrganizations() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const fetchOrganizations = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      // TODO: Remplacer par un appel API réel
      // const response = await fetch("/api/organizations")
      // if (!response.ok) {
      //   throw new Error("Erreur lors de la récupération des organisations")
      // }
      // const data = await response.json()

      // Utilisation de données mock
      const data = await fetchMockOrganizations()
      setOrganizations(data)
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erreur inconnue"
      setError(errorMessage)
      console.error("Error fetching organizations:", err)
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
    fetchOrganizations()
  }, [fetchOrganizations])

  return {
    organizations,
    loading,
    error,
    refetch: fetchOrganizations,
  }
}

