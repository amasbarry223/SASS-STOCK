import { MockProduct, MockStockEntry, MockLocation } from "./mock-data"

export interface StockAlert {
  type: 'low_stock' | 'out_of_stock' | 'overstock' | 'expiring' | 'expired'
  productId: string
  productName: string
  productSku: string
  locationId?: string
  locationName?: string
  currentQuantity: number
  threshold?: number
  expirationDate?: string
  daysUntilExpiration?: number
  severity: 'low' | 'medium' | 'high'
}

export interface StockAlertConfig {
  lowStockThreshold?: number // Pourcentage du stock minimum
  overstockThreshold?: number // Pourcentage du stock maximum
  expirationAlertDays?: number // Jours avant expiration pour alerter
}

/**
 * Vérifie les alertes de stock pour un produit
 */
export function checkProductStockAlerts(
  product: MockProduct,
  stockEntries: MockStockEntry[],
  locations: MockLocation[],
  config: StockAlertConfig = {}
): StockAlert[] {
  const alerts: StockAlert[] = []
  const productStockEntries = stockEntries.filter(se => se.productId === product.id)
  const totalStock = productStockEntries.reduce((sum, se) => sum + se.quantity, 0)

  // Alerte rupture de stock
  if (totalStock === 0) {
    alerts.push({
      type: 'out_of_stock',
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      currentQuantity: 0,
      severity: 'high',
    })
  }

  // Alerte stock bas
  if (product.minStock > 0 && totalStock > 0 && totalStock <= product.minStock) {
    const threshold = config.lowStockThreshold || 1.0
    if (totalStock <= product.minStock * threshold) {
      alerts.push({
        type: 'low_stock',
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        currentQuantity: totalStock,
        threshold: product.minStock,
        severity: totalStock === 0 ? 'high' : 'medium',
      })
    }
  }

  // Alerte surstockage
  if (product.maxStock > 0 && totalStock > product.maxStock) {
    const threshold = config.overstockThreshold || 1.2
    if (totalStock >= product.maxStock * threshold) {
      alerts.push({
        type: 'overstock',
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        currentQuantity: totalStock,
        threshold: product.maxStock,
        severity: 'low',
      })
    }
  }

  // Alertes par emplacement
  productStockEntries.forEach(entry => {
    const location = locations.find(l => l.id === entry.locationId)
    
    if (entry.quantity === 0) {
      alerts.push({
        type: 'out_of_stock',
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        locationId: entry.locationId,
        locationName: location?.name,
        currentQuantity: 0,
        severity: 'high',
      })
    } else if (product.minStock > 0 && entry.quantity <= product.minStock) {
      alerts.push({
        type: 'low_stock',
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        locationId: entry.locationId,
        locationName: location?.name,
        currentQuantity: entry.quantity,
        threshold: product.minStock,
        severity: 'medium',
      })
    }
  })

  // Alerte expiration
  if (product.expirationDate) {
    const expDate = new Date(product.expirationDate)
    const today = new Date()
    const daysUntilExp = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    const alertDays = product.expirationAlertDays || config.expirationAlertDays || 30

    if (daysUntilExp < 0) {
      alerts.push({
        type: 'expired',
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        currentQuantity: totalStock,
        expirationDate: product.expirationDate,
        daysUntilExpiration: daysUntilExp,
        severity: 'high',
      })
    } else if (daysUntilExp <= alertDays) {
      alerts.push({
        type: 'expiring',
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        currentQuantity: totalStock,
        expirationDate: product.expirationDate,
        daysUntilExpiration: daysUntilExp,
        severity: daysUntilExp <= 7 ? 'high' : 'medium',
      })
    }
  }

  return alerts
}

/**
 * Vérifie toutes les alertes de stock pour tous les produits
 */
export function checkAllStockAlerts(
  products: MockProduct[],
  stockEntries: MockStockEntry[],
  locations: MockLocation[],
  config: StockAlertConfig = {}
): StockAlert[] {
  const allAlerts: StockAlert[] = []

  products.forEach(product => {
    const alerts = checkProductStockAlerts(product, stockEntries, locations, config)
    allAlerts.push(...alerts)
  })

  // Trier par sévérité (high > medium > low)
  const severityOrder = { high: 3, medium: 2, low: 1 }
  return allAlerts.sort((a, b) => severityOrder[b.severity] - severityOrder[a.severity])
}

