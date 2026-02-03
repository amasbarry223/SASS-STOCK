"use client"

import { useState, useCallback } from "react"
import { useErrorHandler } from "@/hooks/use-error-handler"

interface UseDataFetchingOptions<T> {
  fetchFn: () => Promise<T>
  onSuccess?: (data: T) => void
  onError?: (error: Error) => void
}

/**
 * Hook générique pour le fetching de données
 * Pattern réutilisable pour éliminer la duplication de code
 * 
 * @template T - Type des données à récupérer
 * @param {UseDataFetchingOptions<T>} options - Options de configuration
 * @param {() => Promise<T>} options.fetchFn - Fonction de récupération des données
 * @param {(data: T) => void} [options.onSuccess] - Callback appelé en cas de succès
 * @param {(error: Error) => void} [options.onError] - Callback appelé en cas d'erreur
 * @returns {Object} Objet contenant:
 *   - data: Les données récupérées
 *   - loading: État de chargement
 *   - error: Erreur éventuelle
 *   - fetch: Fonction pour déclencher le fetch
 *   - refetch: Alias de fetch
 * 
 * @example
 * ```tsx
 * const { data, loading, error, fetch } = useDataFetching({
 *   fetchFn: async () => {
 *     const response = await fetch('/api/data')
 *     return response.json()
 *   },
 *   onSuccess: (data) => console.log('Données chargées:', data),
 *   onError: (error) => console.error('Erreur:', error)
 * })
 * ```
 */
export function useDataFetching<T>(options: UseDataFetchingOptions<T>) {
  const { fetchFn, onSuccess, onError } = options
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const { handleError } = useErrorHandler()

  const fetch = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await fetchFn()
      setData(result)
      onSuccess?.(result)
      return result
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Erreur inconnue")
      setError(error)
      handleError(error)
      onError?.(error)
      throw error
    } finally {
      setLoading(false)
    }
  }, [fetchFn, onSuccess, onError, handleError])

  return {
    data,
    loading,
    error,
    fetch,
    refetch: fetch,
  }
}

