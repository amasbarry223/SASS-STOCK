/**
 * Types pour les rapports et statistiques
 */

export interface ProductWithRelations {
  id: string
  name: string
  sku: string
  currentStock: number
  purchasePrice: number
  sellingPrice: number
  minStock: number
  maxStock: number
  category?: {
    id: string
    name: string
  } | null
  supplier?: {
    id: string
    name: string
  } | null
  locations?: Array<{
    location: {
      id: string
      name: string
      code: string
    }
    quantity: number
  }>
}

export interface MovementWithRelations {
  id: string
  type: string
  quantity: number
  createdAt: Date
  productId: string
  product?: {
    id: string
    name: string
    sku: string
  } | null
  user?: {
    firstName: string | null
    lastName: string | null
  } | null
  fromLocation?: {
    name: string
    code: string
  } | null
  toLocation?: {
    name: string
    code: string
  } | null
}

export interface TopProduct {
  id: string
  name: string
  sku: string
  stock: number
  stockValue: number
  potentialRevenue: number
  category: string
}

export interface CategoryBreakdown {
  category: string
  productCount: number
  totalStock: number
  totalValue: number
}

export interface StockByLocation {
  location: string
  code: string
  productCount: number
  totalStock: number
  totalValue: number
}

export interface MovementStats {
  total: number
  entries: number
  exits: number
  transfers: number
}

export interface MostMovedProduct {
  productName: string
  productSku: string
  movementCount: number
  totalIn: number
  totalOut: number
}

export interface ReportData {
  totalProducts: number
  totalStockValue: number
  totalPotentialRevenue: number
  grossMargin: number
  lowStockCount: number
  outOfStockCount: number
  movements: MovementWithRelations[]
  movementStats: MovementStats
  topProducts: TopProduct[]
  mostMovedProducts: MostMovedProduct[]
  categoryBreakdown: CategoryBreakdown[]
  stockByLocation: StockByLocation[]
}

export interface DashboardStats {
  totalProducts: number
  totalStockValue: number
  totalPotentialRevenue: number
  lowStockProducts: number
  outOfStockProducts: number
  recentMovements: MovementWithRelations[]
  topProducts: Array<{
    name: string
    stockValue: number
    stock: number
  }>
}

