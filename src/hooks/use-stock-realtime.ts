import { useState, useEffect, useCallback } from "react"
import { MockProduct, MockStockEntry, mockStockEntries, fetchMockProducts } from "@/lib/mock-data"
import { fetchMockLocations } from "@/lib/mock-data"

interface StockRealtimeData {
  products: MockProduct[]
  stockEntries: MockStockEntry[]
  locations: any[]
  loading: boolean
  error: Error | null
}

interface UseStockRealtimeOptions {
  organizationId?: string
  pollInterval?: number // en millisecondes
  enabled?: boolean
}

/**
 * Hook pour suivre le stock en temps réel
 * Simule un suivi en temps réel avec polling
 */
export function useStockRealtime(options: UseStockRealtimeOptions = {}) {
  const { organizationId, pollInterval = 5000, enabled = true } = options

  const [data, setData] = useState<StockRealtimeData>({
    products: [],
    stockEntries: [],
    locations: [],
    loading: true,
    error: null,
  })

  const fetchStockData = useCallback(async () => {
    try {
      const [products, locations] = await Promise.all([
        fetchMockProducts(),
        fetchMockLocations(),
      ])

      // Filtrer par organisation si spécifiée
      const filteredProducts = organizationId
        ? products.filter(p => p.organizationId === organizationId)
        : products

      // Récupérer les entrées de stock depuis localStorage ou utiliser les mock
      const stored = localStorage.getItem('mockStockEntries')
      const stockEntries = stored ? JSON.parse(stored) : mockStockEntries

      // Calculer le stock total par produit (somme sur tous les emplacements)
      const productsWithTotalStock = filteredProducts.map(product => {
        const productEntries = stockEntries.filter(
          (se: MockStockEntry) => se.productId === product.id
        )
        const totalStock = productEntries.reduce(
          (sum: number, se: MockStockEntry) => sum + se.quantity,
          0
        )
        return {
          ...product,
          currentStock: totalStock,
        }
      })

      setData({
        products: productsWithTotalStock,
        stockEntries,
        locations,
        loading: false,
        error: null,
      })
    } catch (error) {
      setData(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error : new Error("Erreur lors du chargement"),
      }))
    }
  }, [organizationId])

  useEffect(() => {
    if (!enabled) return

    // Chargement initial
    fetchStockData()

    // Polling pour mise à jour automatique
    const interval = setInterval(() => {
      fetchStockData()
    }, pollInterval)

    return () => clearInterval(interval)
  }, [enabled, pollInterval, fetchStockData])

  const refresh = useCallback(() => {
    fetchStockData()
  }, [fetchStockData])

  return {
    ...data,
    refresh,
  }
}

