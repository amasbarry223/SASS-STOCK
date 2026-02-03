import { checkAllStockAlerts, StockAlert } from "@/lib/stock-alerts"
import { fetchMockProducts, fetchMockStockEntries, fetchMockLocations } from "@/lib/mock-data"
import { fetchMockPurchaseOrders, fetchMockSupplierInvoices } from "@/lib/mock-data"
import { notificationService } from "./notification-service"
import { MockNotification } from "@/lib/mock-data"

/**
 * Planificateur d'alertes automatiques
 */
class AlertScheduler {
  private intervalId: NodeJS.Timeout | null = null
  private isRunning = false

  /**
   * Démarre la vérification périodique des alertes
   */
  start(intervalMs: number = 60000): void {
    if (this.isRunning) {
      this.stop()
    }

    this.isRunning = true
    this.intervalId = setInterval(() => {
      this.checkAllAlerts()
    }, intervalMs)

    // Vérification immédiate au démarrage
    this.checkAllAlerts()
  }

  /**
   * Arrête la vérification périodique
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.isRunning = false
  }

  /**
   * Vérifie toutes les alertes
   */
  private async checkAllAlerts(): Promise<void> {
    try {
      const [products, stockEntries, locations, purchaseOrders, invoices] = await Promise.all([
        fetchMockProducts(),
        fetchMockStockEntries(),
        fetchMockLocations(),
        fetchMockPurchaseOrders(),
        fetchMockSupplierInvoices(),
      ])

      // Alertes de stock
      const stockAlerts = checkAllStockAlerts(products, stockEntries, locations)
      for (const alert of stockAlerts) {
        await this.createNotificationFromStockAlert(alert)
      }

      // Alertes de commandes en retard
      const delayedOrders = purchaseOrders.filter(po => {
        if (po.status !== 'confirmed' && po.status !== 'sent') return false
        if (!po.expectedDeliveryDate) return false
        const expectedDate = new Date(po.expectedDeliveryDate)
        return expectedDate < new Date()
      })

      for (const order of delayedOrders) {
        await notificationService.createNotification({
          type: 'order_delayed',
          title: 'Commande en retard',
          message: `La commande ${order.orderNumber} est en retard de livraison`,
          purchaseOrderId: order.id,
          organizationId: order.organizationId,
        })
      }

      // Alertes de factures échéantes
      const dueInvoices = invoices.filter(inv => {
        if (inv.status === 'paid') return false
        const dueDate = new Date(inv.dueDate)
        const daysUntilDue = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        return daysUntilDue <= 7 && daysUntilDue >= 0
      })

      for (const invoice of dueInvoices) {
        await notificationService.createNotification({
          type: 'invoice_due',
          title: 'Facture échéante',
          message: `La facture ${invoice.invoiceNumber} arrive à échéance`,
          invoiceId: invoice.id,
          organizationId: invoice.organizationId,
        })
      }
    } catch (error) {
      console.error('Erreur lors de la vérification des alertes:', error)
    }
  }

  /**
   * Crée une notification à partir d'une alerte de stock
   */
  private async createNotificationFromStockAlert(alert: StockAlert): Promise<void> {
    const typeMap: Record<StockAlert['type'], string> = {
      low_stock: 'stock_low',
      out_of_stock: 'stock_out',
      overstock: 'stock_high',
      expiring: 'product_expiring',
      expired: 'product_expired',
    }

    await notificationService.createNotification({
      type: typeMap[alert.type] || alert.type,
      title: this.getAlertTitle(alert.type),
      message: this.getAlertMessage(alert),
      productId: alert.productId,
      productName: alert.productName,
      productSku: alert.productSku,
      currentQuantity: alert.currentQuantity,
      threshold: alert.threshold,
      organizationId: 'org-1', // TODO: Récupérer depuis le contexte
    })
  }

  private getAlertTitle(type: StockAlert['type']): string {
    const titles: Record<StockAlert['type'], string> = {
      low_stock: 'Stock bas',
      out_of_stock: 'Rupture de stock',
      overstock: 'Surstockage',
      expiring: 'Produit expirant',
      expired: 'Produit expiré',
    }
    return titles[type] || 'Alerte stock'
  }

  private getAlertMessage(alert: StockAlert): string {
    const location = alert.locationName ? ` (${alert.locationName})` : ''
    switch (alert.type) {
      case 'low_stock':
        return `Le produit ${alert.productName} (${alert.productSku})${location} est en stock bas: ${alert.currentQuantity} unités (seuil: ${alert.threshold})`
      case 'out_of_stock':
        return `Le produit ${alert.productName} (${alert.productSku})${location} est en rupture de stock`
      case 'overstock':
        return `Le produit ${alert.productName} (${alert.productSku})${location} est en surstockage: ${alert.currentQuantity} unités (max: ${alert.threshold})`
      case 'expiring':
        return `Le produit ${alert.productName} (${alert.productSku}) expire dans ${alert.daysUntilExpiration} jour(s)`
      case 'expired':
        return `Le produit ${alert.productName} (${alert.productSku}) est expiré`
      default:
        return `Alerte pour ${alert.productName}`
    }
  }
}

export const alertScheduler = new AlertScheduler()

// Démarrer automatiquement en mode développement
if (typeof window !== 'undefined') {
  alertScheduler.start(60000) // Vérifier toutes les minutes
}

