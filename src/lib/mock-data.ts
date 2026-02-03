// Mock data pour le développement frontend
// À remplacer par des appels API réels lors de l'intégration backend

export interface ProductVariant {
  id: string
  name: string
  attributes: {
    [key: string]: string // Ex: { size: "M", color: "Red" }
  }
  sku: string
  price?: number // Prix spécifique pour cette variante
  stock: number
  barcode?: string
}

export interface MockProduct {
  id: string
  sku: string
  name: string
  description?: string
  currentStock: number
  minStock: number
  maxStock: number
  purchasePrice: number
  sellingPrice: number
  unit: string
  category?: { id: string; name: string }
  supplier?: { id: string; name: string }
  organizationId: string
  // Nouvelles propriétés
  barcode?: string
  qrCode?: string
  images: string[]
  variants?: ProductVariant[]
  expirationDate?: string
  expirationAlertDays?: number
  margin?: number // Marge bénéficiaire calculée automatiquement
  supplierId?: string
}

export interface MockMovement {
  id: string
  type: string
  quantity: number
  unitPrice: number
  totalPrice: number
  reason?: string
  referenceNumber?: string
  notes?: string
  createdAt: string
  product: {
    id: string
    name: string
    sku: string
  }
  user?: {
    firstName?: string
    lastName?: string
  }
  fromLocation?: {
    name: string
    code: string
  }
  toLocation?: {
    name: string
    code: string
  }
}

export interface MockSupplier {
  id: string
  name: string
  contactPerson?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  postalCode?: string
  country?: string
  notes?: string
  rating: number
  organizationId: string
  _count?: {
    products: number
  }
}

export interface MockCategory {
  id: string
  name: string
  slug: string
  description?: string
  parentId?: string
  organizationId: string
  _count: {
    products: number
  }
}

export interface MockInventory {
  id: string
  name: string
  status: string
  inventoryDate: string
  completedAt?: string
  notes?: string
  createdBy: {
    firstName?: string
    lastName?: string
  }
  _count: {
    items: number
  }
}

export interface MockTransfer {
  id: string
  productId: string
  product: {
    name: string
    sku: string
  }
  fromLocation: {
    name: string
    code: string
  }
  toLocation: {
    name: string
    code: string
  }
  quantity: number
  reason?: string
  notes?: string
  createdAt: string
  user?: {
    firstName?: string
    lastName?: string
  }
}

// Modèles pour gestion des stocks multi-entrepôts
export interface MockStockEntry {
  id: string
  productId: string
  locationId: string
  quantity: number
  reservedQuantity?: number
  organizationId: string
}

// Modèles pour gestion des ventes
export interface SaleItem {
  id: string
  productId: string
  productName: string
  productSku: string
  variantId?: string
  variantName?: string
  quantity: number
  unitPrice: number
  discount?: number
  total: number
}

export interface MockSale {
  id: string
  saleNumber: string
  items: SaleItem[]
  subtotal: number
  discount: number
  tax: number
  total: number
  paymentMethod: 'cash' | 'card' | 'mobile_money' | 'transfer'
  customerId?: string
  customer?: {
    id: string
    firstName: string
    lastName: string
  }
  organizationId: string
  createdAt: string
  user?: {
    firstName?: string
    lastName?: string
  }
  notes?: string
}

export interface MockSaleReturn {
  id: string
  returnNumber: string
  saleId: string
  saleNumber: string
  items: Array<{
    saleItemId: string
    productId: string
    productName: string
    quantity: number
    refundAmount: number
  }>
  totalRefund: number
  reason?: string
  createdAt: string
  user?: {
    firstName?: string
    lastName?: string
  }
}

// Modèles pour gestion des achats
export interface PurchaseOrderItem {
  id: string
  productId: string
  productName: string
  productSku: string
  quantity: number
  unitPrice: number
  receivedQuantity?: number
  total: number
}

export interface MockPurchaseOrder {
  id: string
  orderNumber: string
  supplierId: string
  supplier?: {
    id: string
    name: string
  }
  items: PurchaseOrderItem[]
  status: 'draft' | 'sent' | 'confirmed' | 'received' | 'cancelled'
  expectedDeliveryDate?: string
  receivedAt?: string
  organizationId: string
  createdAt: string
  createdBy?: {
    firstName?: string
    lastName?: string
  }
  notes?: string
  total: number
}

export interface MockSupplierInvoice {
  id: string
  invoiceNumber: string
  supplierId: string
  supplier?: {
    id: string
    name: string
  }
  purchaseOrderId?: string
  purchaseOrder?: {
    id: string
    orderNumber: string
  }
  amount: number
  paidAmount: number
  status: 'pending' | 'partial' | 'paid'
  dueDate: string
  paidAt?: string
  organizationId: string
  createdAt: string
  notes?: string
}

// Modèles pour gestion des clients
export interface MockCustomer {
  id: string
  firstName: string
  lastName: string
  email?: string
  phone?: string
  address?: string
  city?: string
  postalCode?: string
  country?: string
  loyaltyPoints: number
  totalSpent: number
  creditLimit?: number
  currentDebt: number
  segment?: 'vip' | 'regular' | 'new'
  organizationId: string
  createdAt: string
  notes?: string
}

// Données mock
export const mockProducts: MockProduct[] = [
  {
    id: "1",
    sku: "PROD-001",
    name: "Ordinateur portable",
    description: "Ordinateur portable 15 pouces",
    currentStock: 25,
    minStock: 10,
    maxStock: 100,
    purchasePrice: 800,
    sellingPrice: 1200,
    unit: "unité",
    category: { id: "cat-1", name: "Informatique" },
    supplier: { id: "sup-1", name: "TechCorp" },
    organizationId: "org-1",
    barcode: "1234567890123",
    qrCode: "PROD-001",
    images: [],
    margin: 50, // ((1200 - 800) / 800) * 100
    supplierId: "sup-1",
  },
  {
    id: "2",
    sku: "PROD-002",
    name: "Souris sans fil",
    description: "Souris optique sans fil",
    currentStock: 5,
    minStock: 20,
    maxStock: 200,
    purchasePrice: 15,
    sellingPrice: 25,
    unit: "unité",
    category: { id: "cat-1", name: "Informatique" },
    supplier: { id: "sup-1", name: "TechCorp" },
    organizationId: "org-1",
    barcode: "1234567890124",
    qrCode: "PROD-002",
    images: [],
    margin: 66.67, // ((25 - 15) / 15) * 100
    supplierId: "sup-1",
  },
  {
    id: "3",
    sku: "PROD-003",
    name: "Clavier mécanique",
    description: "Clavier mécanique RGB",
    currentStock: 0,
    minStock: 15,
    maxStock: 150,
    purchasePrice: 80,
    sellingPrice: 120,
    unit: "unité",
    category: { id: "cat-1", name: "Informatique" },
    supplier: { id: "sup-2", name: "KeyTech" },
    organizationId: "org-1",
    barcode: "1234567890125",
    qrCode: "PROD-003",
    images: [],
    variants: [
      {
        id: "var-1",
        name: "Clavier mécanique - Rouge",
        attributes: { color: "Rouge", layout: "AZERTY" },
        sku: "PROD-003-RED",
        price: 120,
        stock: 0,
        barcode: "1234567890126",
      },
      {
        id: "var-2",
        name: "Clavier mécanique - Bleu",
        attributes: { color: "Bleu", layout: "AZERTY" },
        sku: "PROD-003-BLUE",
        price: 120,
        stock: 0,
        barcode: "1234567890127",
      },
    ],
    margin: 50,
    supplierId: "sup-2",
  },
  {
    id: "4",
    sku: "PROD-004",
    name: "Écran 27 pouces",
    description: "Écran 4K 27 pouces",
    currentStock: 12,
    minStock: 5,
    maxStock: 50,
    purchasePrice: 300,
    sellingPrice: 450,
    unit: "unité",
    category: { id: "cat-1", name: "Informatique" },
    supplier: { id: "sup-1", name: "TechCorp" },
    organizationId: "org-1",
    barcode: "1234567890128",
    qrCode: "PROD-004",
    images: [],
    margin: 50,
    supplierId: "sup-1",
  },
  {
    id: "5",
    sku: "PROD-005",
    name: "Casque audio",
    description: "Casque audio professionnel",
    currentStock: 8,
    minStock: 10,
    maxStock: 100,
    purchasePrice: 50,
    sellingPrice: 80,
    unit: "unité",
    category: { id: "cat-2", name: "Audio" },
    supplier: { id: "sup-3", name: "SoundPro" },
    organizationId: "org-1",
    barcode: "1234567890129",
    qrCode: "PROD-005",
    images: [],
    margin: 60,
    supplierId: "sup-3",
    expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 an
    expirationAlertDays: 30,
  },
]

export const mockMovements: MockMovement[] = [
  {
    id: "mov-1",
    type: "in",
    quantity: 10,
    unitPrice: 800,
    totalPrice: 8000,
    reason: "Réception fournisseur",
    referenceNumber: "FACT-2024-001",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    product: { id: "1", name: "Ordinateur portable", sku: "PROD-001" },
    user: { firstName: "Jean", lastName: "Dupont" },
  },
  {
    id: "mov-2",
    type: "out",
    quantity: 2,
    unitPrice: 1200,
    totalPrice: 2400,
    reason: "Vente client",
    referenceNumber: "CMD-2024-001",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    product: { id: "1", name: "Ordinateur portable", sku: "PROD-001" },
    user: { firstName: "Marie", lastName: "Martin" },
  },
  {
    id: "mov-3",
    type: "in",
    quantity: 50,
    unitPrice: 15,
    totalPrice: 750,
    reason: "Réception fournisseur",
    referenceNumber: "FACT-2024-002",
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    product: { id: "2", name: "Souris sans fil", sku: "PROD-002" },
    user: { firstName: "Jean", lastName: "Dupont" },
  },
]

export const mockSuppliers: MockSupplier[] = [
  {
    id: "sup-1",
    name: "TechCorp",
    contactPerson: "Pierre Durand",
    email: "contact@techcorp.fr",
    phone: "+33 1 23 45 67 89",
    address: "123 Rue de la Tech",
    city: "Paris",
    postalCode: "75001",
    country: "France",
    rating: 4.5,
    organizationId: "org-1",
    _count: {
      products: 4,
    },
  },
  {
    id: "sup-2",
    name: "KeyTech",
    contactPerson: "Sophie Bernard",
    email: "info@keytech.fr",
    phone: "+33 1 98 76 54 32",
    address: "456 Avenue des Claviers",
    city: "Lyon",
    postalCode: "69001",
    country: "France",
    rating: 4.0,
    organizationId: "org-1",
    _count: {
      products: 1,
    },
  },
  {
    id: "sup-3",
    name: "SoundPro",
    contactPerson: "Marc Lefebvre",
    email: "sales@soundpro.fr",
    phone: "+33 1 11 22 33 44",
    address: "789 Boulevard du Son",
    city: "Marseille",
    postalCode: "13001",
    country: "France",
    rating: 4.8,
    organizationId: "org-1",
    _count: {
      products: 1,
    },
  },
]

export const mockCategories: MockCategory[] = [
  {
    id: "cat-1",
    name: "Informatique",
    slug: "informatique",
    description: "Produits informatiques",
    organizationId: "org-1",
    _count: { products: 4 },
  },
  {
    id: "cat-2",
    name: "Audio",
    slug: "audio",
    description: "Équipements audio",
    organizationId: "org-1",
    _count: { products: 1 },
  },
  {
    id: "cat-3",
    name: "Accessoires",
    slug: "accessoires",
    description: "Accessoires divers",
    organizationId: "org-1",
    _count: { products: 0 },
  },
]

export const mockInventories: MockInventory[] = [
  {
    id: "inv-1",
    name: "Inventaire janvier 2024",
    status: "completed",
    inventoryDate: new Date(2024, 0, 15).toISOString(),
    completedAt: new Date(2024, 0, 20).toISOString(),
    createdBy: { firstName: "Jean", lastName: "Dupont" },
    _count: { items: 25 },
  },
  {
    id: "inv-2",
    name: "Inventaire février 2024",
    status: "in_progress",
    inventoryDate: new Date(2024, 1, 15).toISOString(),
    createdBy: { firstName: "Marie", lastName: "Martin" },
    _count: { items: 18 },
  },
  {
    id: "inv-3",
    name: "Inventaire mars 2024",
    status: "draft",
    inventoryDate: new Date(2024, 2, 15).toISOString(),
    createdBy: { firstName: "Jean", lastName: "Dupont" },
    _count: { items: 0 },
  },
]

export const mockTransfers: MockTransfer[] = [
  {
    id: "trans-1",
    productId: "1",
    product: { name: "Ordinateur portable", sku: "PROD-001" },
    fromLocation: { name: "Entrepôt principal", code: "WH-001" },
    toLocation: { name: "Zone A", code: "ZONE-A" },
    quantity: 5,
    reason: "Réorganisation stock",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    user: { firstName: "Jean", lastName: "Dupont" },
  },
  {
    id: "trans-2",
    productId: "2",
    product: { name: "Souris sans fil", sku: "PROD-002" },
    fromLocation: { name: "Zone A", code: "ZONE-A" },
    toLocation: { name: "Zone B", code: "ZONE-B" },
    quantity: 10,
    reason: "Réapprovisionnement",
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    user: { firstName: "Marie", lastName: "Martin" },
  },
]

export interface MockLocation {
  id: string
  name: string
  code: string
  type: string
  parentId?: string | null
  address?: string
  capacity?: number | null
  organizationId: string
  _count: {
    products: number
    children: number
  }
  parent?: {
    id: string
    name: string
    code: string
  }
  children?: MockLocation[]
}

export const mockLocations: MockLocation[] = [
  {
    id: "loc-1",
    name: "Entrepôt principal",
    code: "WH-001",
    type: "warehouse",
    address: "123 Rue de l'Entrepôt, 75001 Paris",
    capacity: 10000,
    organizationId: "org-1",
    _count: { products: 15, children: 3 },
  },
  {
    id: "loc-2",
    name: "Zone A",
    code: "ZONE-A",
    type: "zone",
    parentId: "loc-1",
    capacity: 5000,
    organizationId: "org-1",
    _count: { products: 8, children: 2 },
    parent: { id: "loc-1", name: "Entrepôt principal", code: "WH-001" },
  },
  {
    id: "loc-3",
    name: "Zone B",
    code: "ZONE-B",
    type: "zone",
    parentId: "loc-1",
    capacity: 3000,
    organizationId: "org-1",
    _count: { products: 5, children: 0 },
    parent: { id: "loc-1", name: "Entrepôt principal", code: "WH-001" },
  },
  {
    id: "loc-4",
    name: "Étagère 1",
    code: "SHELF-1",
    type: "shelf",
    parentId: "loc-2",
    capacity: 100,
    organizationId: "org-1",
    _count: { products: 3, children: 0 },
    parent: { id: "loc-2", name: "Zone A", code: "ZONE-A" },
  },
  {
    id: "loc-5",
    name: "Étagère 2",
    code: "SHELF-2",
    type: "shelf",
    parentId: "loc-2",
    capacity: 100,
    organizationId: "org-1",
    _count: { products: 5, children: 0 },
    parent: { id: "loc-2", name: "Zone A", code: "ZONE-A" },
  },
]

export const fetchMockLocations = async (): Promise<MockLocation[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  // Récupérer depuis localStorage si disponible
  const stored = localStorage.getItem('mockLocations')
  if (stored) {
    return JSON.parse(stored)
  }
  return mockLocations
}

// Fonctions helper pour simuler des appels API
export const fetchMockProducts = async (): Promise<MockProduct[]> => {
  // Simuler un délai réseau
  await new Promise((resolve) => setTimeout(resolve, 500))
  // Récupérer depuis localStorage si disponible
  const stored = localStorage.getItem('mockProducts')
  if (stored) {
    return JSON.parse(stored)
  }
  return mockProducts
}

export const fetchMockMovements = async (): Promise<MockMovement[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  // Récupérer depuis localStorage si disponible
  const stored = localStorage.getItem('mockMovements')
  if (stored) {
    return JSON.parse(stored)
  }
  return mockMovements
}

export interface CreateMovementData {
  type: string
  productId: string
  quantity: number
  unitPrice: number
  reason?: string
  referenceNumber?: string
  notes?: string
  organizationId: string
}

export const createMockMovement = async (data: CreateMovementData): Promise<MockMovement> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  // Trouver le produit pour obtenir ses informations
  const product = mockProducts.find(p => p.id === data.productId)
  if (!product) {
    throw new Error("Produit non trouvé")
  }

  // Calculer le prix total
  const totalPrice = data.quantity * data.unitPrice

  // Créer le nouveau mouvement
  const newMovement: MockMovement = {
    id: `mov-${Date.now()}`,
    type: data.type,
    quantity: data.quantity,
    unitPrice: data.unitPrice,
    totalPrice,
    reason: data.reason,
    referenceNumber: data.referenceNumber,
    notes: data.notes,
    createdAt: new Date().toISOString(),
    product: {
      id: product.id,
      name: product.name,
      sku: product.sku,
    },
    user: {
      firstName: "Utilisateur",
      lastName: "Actuel",
    },
  }

  // Récupérer les mouvements existants
  const existingMovements = await fetchMockMovements()
  
  // Ajouter le nouveau mouvement
  const updatedMovements = [newMovement, ...existingMovements]
  
  // Sauvegarder dans localStorage
  localStorage.setItem('mockMovements', JSON.stringify(updatedMovements))
  
  // Mettre à jour le stock du produit si nécessaire
  if (data.type === "in") {
    product.currentStock += data.quantity
  } else if (data.type === "out") {
    product.currentStock = Math.max(0, product.currentStock - data.quantity)
  }
  
  // Sauvegarder les produits mis à jour
  const storedProducts = localStorage.getItem('mockProducts')
  const allProducts = storedProducts ? JSON.parse(storedProducts) : mockProducts
  const productIndex = allProducts.findIndex((p: MockProduct) => p.id === product.id)
  if (productIndex !== -1) {
    allProducts[productIndex] = product
    localStorage.setItem('mockProducts', JSON.stringify(allProducts))
  }
  
  return newMovement
}

export const fetchMockSuppliers = async (): Promise<MockSupplier[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  // Calculer le nombre de produits pour chaque fournisseur
  return mockSuppliers.map(supplier => ({
    ...supplier,
    _count: {
      products: mockProducts.filter(p => p.supplier?.id === supplier.id).length
    }
  }))
}

export const fetchMockCategories = async (): Promise<MockCategory[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  // Récupérer depuis localStorage si disponible
  const stored = localStorage.getItem('mockCategories')
  if (stored) {
    return JSON.parse(stored)
  }
  return mockCategories
}

export const fetchMockInventories = async (): Promise<MockInventory[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  // Récupérer depuis localStorage si disponible
  const stored = localStorage.getItem('mockInventories')
  if (stored) {
    return JSON.parse(stored)
  }
  return mockInventories
}

export interface MockInventoryItem {
  id: string
  productId: string
  locationId: string | null
  expectedQuantity: number
  countedQuantity: number
  difference: number
  notes: string | null
  product: {
    id: string
    name: string
    sku: string
    currentStock: number
  }
  location: {
    id: string
    name: string
    code: string
  } | null
}

export interface MockInventoryWithItems extends MockInventory {
  items: MockInventoryItem[]
  notes?: string
  createdAt: string
  completedAt?: string | null
}

export interface CreateInventoryData {
  name: string
  inventoryDate: string
  notes?: string
  organizationId: string
}

export const createMockInventory = async (data: CreateInventoryData): Promise<MockInventory> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const newInventory: MockInventory = {
    id: `inv-${Date.now()}`,
    name: data.name,
    status: "draft",
    inventoryDate: data.inventoryDate,
    createdBy: {
      firstName: "Utilisateur",
      lastName: "Actuel",
    },
    _count: { items: 0 },
  }

  // Récupérer les inventaires existants
  const existingInventories = await fetchMockInventories()
  
  // Ajouter le nouveau inventaire
  const updatedInventories = [newInventory, ...existingInventories]
  
  // Sauvegarder dans localStorage
  localStorage.setItem('mockInventories', JSON.stringify(updatedInventories))
  
  return newInventory
}

export const getMockInventory = async (id: string): Promise<MockInventoryWithItems> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const inventories = await fetchMockInventories()
  const inventory = inventories.find(inv => inv.id === id)
  
  if (!inventory) {
    throw new Error("Inventaire non trouvé")
  }

  // Générer des items mock pour l'inventaire
  const items: MockInventoryItem[] = mockProducts.slice(0, 5).map((product, index) => ({
    id: `item-${inventory.id}-${index}`,
    productId: product.id,
    locationId: mockLocations[index % mockLocations.length]?.id || null,
    expectedQuantity: product.currentStock,
    countedQuantity: product.currentStock,
    difference: 0,
    notes: null,
    product: {
      id: product.id,
      name: product.name,
      sku: product.sku,
      currentStock: product.currentStock,
    },
    location: mockLocations[index % mockLocations.length] ? {
      id: mockLocations[index % mockLocations.length].id,
      name: mockLocations[index % mockLocations.length].name,
      code: mockLocations[index % mockLocations.length].code,
    } : null,
  }))

  return {
    ...inventory,
    items,
    notes: undefined,
    createdAt: inventory.inventoryDate,
    completedAt: inventory.status === "completed" ? new Date().toISOString() : null,
  }
}

export interface UpdateInventoryData {
  name?: string
  status?: string
  items?: MockInventoryItem[]
  notes?: string
}

export const updateMockInventory = async (id: string, data: UpdateInventoryData): Promise<MockInventory> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const inventories = await fetchMockInventories()
  const inventoryIndex = inventories.findIndex(inv => inv.id === id)
  
  if (inventoryIndex === -1) {
    throw new Error("Inventaire non trouvé")
  }

  const updatedInventory: MockInventory = {
    ...inventories[inventoryIndex],
    ...data,
    _count: {
      items: data.items ? data.items.length : inventories[inventoryIndex]._count.items,
    },
  }

  inventories[inventoryIndex] = updatedInventory
  
  // Sauvegarder dans localStorage
  localStorage.setItem('mockInventories', JSON.stringify(inventories))
  
  return updatedInventory
}

export const deleteMockInventory = async (id: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const inventories = await fetchMockInventories()
  const filteredInventories = inventories.filter(inv => inv.id !== id)
  
  // Sauvegarder dans localStorage
  localStorage.setItem('mockInventories', JSON.stringify(filteredInventories))
}

export const fetchMockTransfers = async (): Promise<MockTransfer[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  // Récupérer depuis localStorage si disponible
  const stored = localStorage.getItem('mockTransfers')
  if (stored) {
    return JSON.parse(stored)
  }
  return mockTransfers
}

export interface CreateTransferData {
  productId: string
  fromLocationId: string
  toLocationId: string
  quantity: number
  reason?: string
  notes?: string
  referenceNumber?: string
  organizationId: string
}

export const createMockTransfer = async (data: CreateTransferData): Promise<MockTransfer> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  // Trouver le produit et les emplacements
  const product = mockProducts.find(p => p.id === data.productId)
  const fromLocation = mockLocations.find(l => l.id === data.fromLocationId)
  const toLocation = mockLocations.find(l => l.id === data.toLocationId)
  
  if (!product) {
    throw new Error("Produit non trouvé")
  }
  if (!fromLocation) {
    throw new Error("Emplacement source non trouvé")
  }
  if (!toLocation) {
    throw new Error("Emplacement destination non trouvé")
  }

  // Créer le nouveau transfert
  const newTransfer: MockTransfer = {
    id: `trans-${Date.now()}`,
    productId: product.id,
    product: {
      name: product.name,
      sku: product.sku,
    },
    fromLocation: {
      name: fromLocation.name,
      code: fromLocation.code,
    },
    toLocation: {
      name: toLocation.name,
      code: toLocation.code,
    },
    quantity: data.quantity,
    reason: data.reason || undefined,
    notes: data.notes || undefined,
    createdAt: new Date().toISOString(),
    user: {
      firstName: "Utilisateur",
      lastName: "Actuel",
    },
  }

  // Récupérer les transferts existants
  const existingTransfers = await fetchMockTransfers()
  
  // Ajouter le nouveau transfert
  const updatedTransfers = [newTransfer, ...existingTransfers]
  
  // Sauvegarder dans localStorage
  localStorage.setItem('mockTransfers', JSON.stringify(updatedTransfers))
  
  return newTransfer
}

export interface MockReportData {
  totalProducts: number
  totalStockValue: number
  totalPotentialRevenue: number
  grossMargin: number
  lowStockCount: number
  outOfStockCount: number
  movements: any[]
  movementStats: {
    total: number
    entries: number
    exits: number
    transfers: number
  }
  topProducts: {
    id: string
    name: string
    sku: string
    stock: number
    stockValue: number
    potentialRevenue: number
    category: string
  }[]
  mostMovedProducts: {
    productName: string
    productSku: string
    movementCount: number
    totalIn: number
    totalOut: number
  }[]
  categoryBreakdown: {
    category: string
    productCount: number
    totalStock: number
    totalValue: number
  }[]
  stockByLocation: {
    location: string
    code: string
    productCount: number
    totalStock: number
    totalValue: number
  }[]
}

export const fetchMockReports = async (): Promise<MockReportData> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  
  // Calculer les statistiques de base
  const totalProducts = mockProducts.length
  const totalStockValue = mockProducts.reduce((sum, p) => sum + (p.currentStock * p.purchasePrice), 0)
  const totalPotentialRevenue = mockProducts.reduce((sum, p) => sum + (p.currentStock * p.sellingPrice), 0)
  const grossMargin = totalPotentialRevenue - totalStockValue
  const lowStockCount = mockProducts.filter(p => p.currentStock > 0 && p.currentStock < p.minStock).length
  const outOfStockCount = mockProducts.filter(p => p.currentStock === 0).length

  // Statistiques des mouvements
  const entries = mockMovements.filter(m => m.type === "in").length
  const exits = mockMovements.filter(m => m.type === "out").length
  const transfers = mockTransfers.length
  const movementStats = {
    total: mockMovements.length + transfers,
    entries,
    exits,
    transfers
  }

  // Top produits par valeur de stock
  const topProducts = mockProducts
    .map(p => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      stock: p.currentStock,
      stockValue: p.currentStock * p.purchasePrice,
      potentialRevenue: p.currentStock * p.sellingPrice,
      category: p.category?.name || "Sans catégorie"
    }))
    .sort((a, b) => b.stockValue - a.stockValue)
    .slice(0, 10)

  // Produits les plus déplacés
  const productMovementMap = new Map<string, { count: number; totalIn: number; totalOut: number; name: string; sku: string }>()
  
  mockMovements.forEach(m => {
    const key = m.product.id
    if (!productMovementMap.has(key)) {
      productMovementMap.set(key, { count: 0, totalIn: 0, totalOut: 0, name: m.product.name, sku: m.product.sku })
    }
    const stats = productMovementMap.get(key)!
    stats.count++
    if (m.type === "in") stats.totalIn += m.quantity
    if (m.type === "out") stats.totalOut += m.quantity
  })

  const mostMovedProducts = Array.from(productMovementMap.values())
    .map(item => ({
      productName: item.name,
      productSku: item.sku,
      movementCount: item.count,
      totalIn: item.totalIn,
      totalOut: item.totalOut
    }))
    .sort((a, b) => b.movementCount - a.movementCount)
    .slice(0, 10)

  // Répartition par catégorie
  const categoryMap = new Map<string, { productCount: number; totalStock: number; totalValue: number }>()
  
  mockProducts.forEach(p => {
    const catName = p.category?.name || "Sans catégorie"
    if (!categoryMap.has(catName)) {
      categoryMap.set(catName, { productCount: 0, totalStock: 0, totalValue: 0 })
    }
    const cat = categoryMap.get(catName)!
    cat.productCount++
    cat.totalStock += p.currentStock
    cat.totalValue += p.currentStock * p.purchasePrice
  })

  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, stats]) => ({
      category,
      ...stats
    }))
    .sort((a, b) => b.totalValue - a.totalValue)

  // Répartition par emplacement (simplifié - on distribue les produits entre les emplacements)
  const locationMap = new Map<string, { productCount: number; totalStock: number; totalValue: number }>()
  
  mockLocations.forEach(loc => {
    if (loc._count.products > 0) {
      locationMap.set(loc.code, {
        productCount: loc._count.products,
        totalStock: 0,
        totalValue: 0
      })
    }
  })

  // Distribuer les produits entre les emplacements (simulation)
  mockProducts.forEach((p, index) => {
    const locations = Array.from(locationMap.keys())
    if (locations.length > 0) {
      const locCode = locations[index % locations.length]
      const loc = locationMap.get(locCode)!
      loc.totalStock += p.currentStock
      loc.totalValue += p.currentStock * p.purchasePrice
    }
  })

  const stockByLocation = Array.from(locationMap.entries())
    .map(([code, stats]) => {
      const loc = mockLocations.find(l => l.code === code)
      return {
        location: loc?.name || code,
        code,
        ...stats
      }
    })
    .sort((a, b) => b.totalValue - a.totalValue)

  return {
    totalProducts,
    totalStockValue,
    totalPotentialRevenue,
    grossMargin,
    lowStockCount,
    outOfStockCount,
    movements: mockMovements.map(m => ({
      ...m,
      createdAt: m.createdAt
    })),
    movementStats,
    topProducts,
    mostMovedProducts,
    categoryBreakdown,
    stockByLocation
  }
}

export interface MockDashboardStats {
  totalProducts: number
  totalStockValue: number
  totalPotentialRevenue: number
  lowStockProducts: number
  outOfStockProducts: number
  recentMovements: any[]
  topProducts: {
    id: string
    name: string
    sku: string
    stock: number
    stockValue: number
  }[]
}

export const fetchMockDashboardStats = async (): Promise<MockDashboardStats> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  
  const totalProducts = mockProducts.length
  const totalStockValue = mockProducts.reduce((sum, p) => sum + (p.currentStock * p.purchasePrice), 0)
  const totalPotentialRevenue = mockProducts.reduce((sum, p) => sum + (p.currentStock * p.sellingPrice), 0)
  const lowStockProducts = mockProducts.filter(p => p.currentStock > 0 && p.currentStock < p.minStock).length
  const outOfStockProducts = mockProducts.filter(p => p.currentStock === 0).length

  // Mouvements récents (5 derniers)
  const recentMovements = mockMovements
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)
    .map(m => ({
      ...m,
      product: {
        id: m.product.id,
        name: m.product.name,
        sku: m.product.sku
      }
    }))

  // Top produits par valeur de stock
  const topProducts = mockProducts
    .map(p => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      stock: p.currentStock,
      stockValue: p.currentStock * p.purchasePrice
    }))
    .sort((a, b) => b.stockValue - a.stockValue)
    .slice(0, 5)

  return {
    totalProducts,
    totalStockValue,
    totalPotentialRevenue,
    lowStockProducts,
    outOfStockProducts,
    recentMovements,
    topProducts
  }
}

export interface MockNotification {
  id: string
  type: 'stock_low' | 'stock_out' | 'stock_high' | 'product_expiring' | 'product_expired' | 'order_delayed' | 'invoice_due' | 'inventory_completed' | string
  title: string
  message: string
  productId?: string
  productName?: string
  productSku?: string
  currentQuantity?: number
  threshold?: number
  purchaseOrderId?: string
  invoiceId?: string
  inventoryId?: string
  createdAt: string
  read: boolean
  organizationId: string
}

export const fetchMockNotifications = async (): Promise<MockNotification[]> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  
  const notifications: MockNotification[] = []
  
  // Générer des notifications pour les produits en stock bas ou en rupture
  mockProducts.forEach((product, index) => {
    if (product.currentStock === 0) {
      notifications.push({
        id: `notif-${product.id}-out`,
        type: "out_of_stock",
        title: "Rupture de stock",
        message: `Le produit ${product.name} (${product.sku}) est en rupture de stock`,
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        currentQuantity: product.currentStock,
        threshold: product.minStock,
        createdAt: new Date(Date.now() - (index * 3600000)).toISOString(),
        read: index > 2 // Les 3 premières sont non lues
      })
    } else if (product.currentStock < product.minStock) {
      notifications.push({
        id: `notif-${product.id}-low`,
        type: "low_stock",
        title: "Stock bas",
        message: `Le produit ${product.name} (${product.sku}) est en dessous du seuil minimum (${product.minStock} unités)`,
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        currentQuantity: product.currentStock,
        threshold: product.minStock,
        createdAt: new Date(Date.now() - (index * 7200000)).toISOString(),
        read: index > 1 // Les 2 premières sont non lues
      })
    }
  })

  // Trier par date (plus récentes en premier)
  return notifications.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export interface MockUser {
  id: string
  email: string
  firstName?: string
  lastName?: string
  phone?: string
  avatarUrl?: string
  language: string
  timezone: string
  emailVerified: boolean
  createdAt: string
}

export interface MockUserProfile {
  user: MockUser
  organizations: Array<{
    id: string
    name: string
    slug: string
    role: string
    joinedAt: string
  }>
}

const defaultMockUser: MockUser = {
  id: "user-1",
  email: "user@example.com",
  firstName: "Jean",
  lastName: "Dupont",
  phone: "+33 1 23 45 67 89",
  avatarUrl: "",
  language: "fr",
  timezone: "Europe/Paris",
  emailVerified: true,
  createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
}

export const fetchMockUser = async (): Promise<MockUserProfile> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  
  // Récupérer depuis localStorage si disponible
  const stored = localStorage.getItem('mockUser')
  const user: MockUser = stored ? JSON.parse(stored) : defaultMockUser
  
  const organizations = [
    {
      id: "org-1",
      name: "Organisation Demo",
      slug: "organisation-demo",
      role: "admin",
      joinedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    },
  ]
  
  return { user, organizations }
}

export interface UpdateUserData {
  firstName?: string
  lastName?: string
  phone?: string
  avatarUrl?: string
  language?: string
  timezone?: string
}

export const updateMockUser = async (data: UpdateUserData): Promise<MockUser> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  // Récupérer l'utilisateur actuel
  const profile = await fetchMockUser()
  const currentUser = profile.user
  
  // Mettre à jour les champs
  const updatedUser: MockUser = {
    ...currentUser,
    ...data,
  }
  
  // Sauvegarder dans localStorage
  localStorage.setItem('mockUser', JSON.stringify(updatedUser))
  
  return updatedUser
}

export interface ChangePasswordData {
  currentPassword: string
  newPassword: string
}

export const changeMockUserPassword = async (data: ChangePasswordData): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  // En mode mock, on simule juste le changement de mot de passe
  // Dans un vrai système, on vérifierait currentPassword et hasherait newPassword
  // Ici, on stocke juste une indication que le mot de passe a été changé
  const passwordChanged = {
    changedAt: new Date().toISOString(),
    // Ne jamais stocker le mot de passe réel, même en mock
  }
  
  localStorage.setItem('mockUserPasswordChanged', JSON.stringify(passwordChanged))
  
  // Pas de retour nécessaire, juste une confirmation
}

export interface MockOrganizationMember {
  id: string
  userId: string
  role: string
  joinedAt: string
  invitedAt?: string
  user: {
    id: string
    email: string
    firstName?: string
    lastName?: string
    avatarUrl?: string
    phone?: string
  }
}

export interface MockOrganization {
  id: string
  name: string
  slug: string
  logoUrl?: string
  address?: string
  city?: string
  postalCode?: string
  country?: string
  phone?: string
  email?: string
  website?: string
  subscriptionPlan: string
  subscriptionStatus: string
  members: MockOrganizationMember[]
  _count: {
    products: number
    locations: number
  }
}

const defaultMockOrganization: MockOrganization = {
  id: "org-1",
  name: "Organisation Demo",
  slug: "organisation-demo",
  logoUrl: "",
  address: "123 Rue de l'Exemple",
  city: "Paris",
  postalCode: "75001",
  country: "France",
  phone: "+33 1 23 45 67 89",
  email: "contact@organisation-demo.fr",
  website: "https://organisation-demo.fr",
  subscriptionPlan: "pro",
  subscriptionStatus: "active",
  members: [
    {
      id: "member-1",
      userId: "user-1",
      role: "admin",
      joinedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
      user: {
        id: "user-1",
        email: "user@example.com",
        firstName: "Jean",
        lastName: "Dupont",
        avatarUrl: "",
        phone: "+33 1 23 45 67 89",
      },
    },
    {
      id: "member-2",
      userId: "user-2",
      role: "user",
      joinedAt: new Date(Date.now() - 86400000 * 15).toISOString(),
      user: {
        id: "user-2",
        email: "marie@example.com",
        firstName: "Marie",
        lastName: "Martin",
        avatarUrl: "",
        phone: "+33 1 98 76 54 32",
      },
    },
  ],
  _count: {
    products: mockProducts.length,
    locations: mockLocations.length,
  },
}

export const getMockOrganization = async (id: string): Promise<MockOrganization> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  
  // Récupérer depuis localStorage si disponible
  const stored = localStorage.getItem(`mockOrganization-${id}`)
  if (stored) {
    return JSON.parse(stored)
  }
  
  // Retourner l'organisation par défaut si c'est org-1
  if (id === "org-1") {
    return defaultMockOrganization
  }
  
  throw new Error("Organisation non trouvée")
}

export interface UpdateOrganizationData {
  name?: string
  slug?: string
  logoUrl?: string
  address?: string
  city?: string
  postalCode?: string
  country?: string
  phone?: string
  email?: string
  website?: string
}

export const updateMockOrganization = async (id: string, data: UpdateOrganizationData): Promise<MockOrganization> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const currentOrg = await getMockOrganization(id)
  
  const updatedOrg: MockOrganization = {
    ...currentOrg,
    ...data,
  }
  
  // Sauvegarder dans localStorage
  localStorage.setItem(`mockOrganization-${id}`, JSON.stringify(updatedOrg))
  
  return updatedOrg
}

export interface AddMemberData {
  email: string
  role: string
}

export const addMockMember = async (organizationId: string, data: AddMemberData): Promise<MockOrganizationMember> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const org = await getMockOrganization(organizationId)
  
  // Créer un nouveau membre
  const newMember: MockOrganizationMember = {
    id: `member-${Date.now()}`,
    userId: `user-${Date.now()}`,
    role: data.role,
    joinedAt: new Date().toISOString(),
    invitedAt: new Date().toISOString(),
    user: {
      id: `user-${Date.now()}`,
      email: data.email,
      firstName: undefined,
      lastName: undefined,
      avatarUrl: undefined,
      phone: undefined,
    },
  }
  
  // Ajouter le membre à l'organisation
  const updatedOrg: MockOrganization = {
    ...org,
    members: [...org.members, newMember],
  }
  
  // Sauvegarder dans localStorage
  localStorage.setItem(`mockOrganization-${organizationId}`, JSON.stringify(updatedOrg))
  
  return newMember
}

export const updateMockMemberRole = async (
  organizationId: string,
  memberId: string,
  newRole: string
): Promise<MockOrganizationMember> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const org = await getMockOrganization(organizationId)
  
  const memberIndex = org.members.findIndex(m => m.id === memberId)
  if (memberIndex === -1) {
    throw new Error("Membre non trouvé")
  }
  
  const updatedMember: MockOrganizationMember = {
    ...org.members[memberIndex],
    role: newRole,
  }
  
  const updatedMembers = [...org.members]
  updatedMembers[memberIndex] = updatedMember
  
  const updatedOrg: MockOrganization = {
    ...org,
    members: updatedMembers,
  }
  
  // Sauvegarder dans localStorage
  localStorage.setItem(`mockOrganization-${organizationId}`, JSON.stringify(updatedOrg))
  
  return updatedMember
}

export const removeMockMember = async (organizationId: string, memberId: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const org = await getMockOrganization(organizationId)
  
  const filteredMembers = org.members.filter(m => m.id !== memberId)
  
  const updatedOrg: MockOrganization = {
    ...org,
    members: filteredMembers,
  }
  
  // Sauvegarder dans localStorage
  localStorage.setItem(`mockOrganization-${organizationId}`, JSON.stringify(updatedOrg))
}

export const fetchMockOrganizations = async (): Promise<Array<{ id: string; name: string; slug: string; role?: string }>> => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  
  return [
    {
      id: "org-1",
      name: "Organisation Demo",
      slug: "organisation-demo",
      role: "admin",
    },
  ]
}

// Données mock pour stocks multi-entrepôts
export const mockStockEntries: MockStockEntry[] = [
  {
    id: "stock-1",
    productId: "1",
    locationId: "loc-1",
    quantity: 15,
    reservedQuantity: 0,
    organizationId: "org-1",
  },
  {
    id: "stock-2",
    productId: "1",
    locationId: "loc-2",
    quantity: 10,
    reservedQuantity: 0,
    organizationId: "org-1",
  },
  {
    id: "stock-3",
    productId: "2",
    locationId: "loc-1",
    quantity: 5,
    reservedQuantity: 0,
    organizationId: "org-1",
  },
]

// Données mock pour ventes
export const mockSales: MockSale[] = [
  {
    id: "sale-1",
    saleNumber: "SALE-2024-001",
    items: [
      {
        id: "item-1",
        productId: "1",
        productName: "Ordinateur portable",
        productSku: "PROD-001",
        quantity: 1,
        unitPrice: 1200,
        total: 1200,
      },
    ],
    subtotal: 1200,
    discount: 0,
    tax: 240,
    total: 1440,
    paymentMethod: "card",
    organizationId: "org-1",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    user: { firstName: "Jean", lastName: "Dupont" },
  },
]

// Données mock pour bons de commande
export const mockPurchaseOrders: MockPurchaseOrder[] = [
  {
    id: "po-1",
    orderNumber: "PO-2024-001",
    supplierId: "sup-1",
    supplier: { id: "sup-1", name: "TechCorp" },
    items: [
      {
        id: "po-item-1",
        productId: "1",
        productName: "Ordinateur portable",
        productSku: "PROD-001",
        quantity: 10,
        unitPrice: 800,
        total: 8000,
      },
    ],
    status: "confirmed",
    expectedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    organizationId: "org-1",
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    createdBy: { firstName: "Jean", lastName: "Dupont" },
    total: 8000,
  },
]

// Données mock pour factures fournisseurs
export const mockSupplierInvoices: MockSupplierInvoice[] = [
  {
    id: "inv-1",
    invoiceNumber: "INV-SUP-2024-001",
    supplierId: "sup-1",
    supplier: { id: "sup-1", name: "TechCorp" },
    purchaseOrderId: "po-1",
    purchaseOrder: { id: "po-1", orderNumber: "PO-2024-001" },
    amount: 8000,
    paidAmount: 0,
    status: "pending",
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    organizationId: "org-1",
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
]

// Données mock pour clients
export const mockCustomers: MockCustomer[] = [
  {
    id: "cust-1",
    firstName: "Marie",
    lastName: "Martin",
    email: "marie.martin@example.com",
    phone: "+33 6 12 34 56 78",
    address: "123 Rue de la Client",
    city: "Paris",
    postalCode: "75001",
    country: "France",
    loyaltyPoints: 144,
    totalSpent: 1440,
    creditLimit: 5000,
    currentDebt: 0,
    segment: "regular",
    organizationId: "org-1",
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: "cust-2",
    firstName: "Pierre",
    lastName: "Dubois",
    email: "pierre.dubois@example.com",
    phone: "+33 6 98 76 54 32",
    loyaltyPoints: 500,
    totalSpent: 5000,
    segment: "vip",
    organizationId: "org-1",
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
  },
]

// Fonctions helper pour calculer la marge
export const calculateMargin = (purchasePrice: number, sellingPrice: number): number => {
  if (purchasePrice === 0) return 0
  return ((sellingPrice - purchasePrice) / purchasePrice) * 100
}

// Fonction pour mettre à jour la marge d'un produit
export const updateProductMargin = (product: MockProduct): MockProduct => {
  return {
    ...product,
    margin: calculateMargin(product.purchasePrice, product.sellingPrice),
  }
}

// Fonctions pour gestion des stock entries
export const fetchMockStockEntries = async (organizationId?: string): Promise<MockStockEntry[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  const stored = localStorage.getItem('mockStockEntries')
  if (stored) {
    const entries = JSON.parse(stored)
    return organizationId
      ? entries.filter((e: MockStockEntry) => e.organizationId === organizationId)
      : entries
  }
  return organizationId
    ? mockStockEntries.filter(e => e.organizationId === organizationId)
    : mockStockEntries
}

export const updateMockStockEntry = async (
  productId: string,
  locationId: string,
  quantity: number,
  organizationId: string
): Promise<MockStockEntry> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const entries = await fetchMockStockEntries()
  const existingIndex = entries.findIndex(
    e => e.productId === productId && e.locationId === locationId
  )
  
  if (existingIndex !== -1) {
    entries[existingIndex].quantity = quantity
    localStorage.setItem('mockStockEntries', JSON.stringify(entries))
    return entries[existingIndex]
  } else {
    const newEntry: MockStockEntry = {
      id: `stock-${Date.now()}`,
      productId,
      locationId,
      quantity,
      organizationId,
    }
    entries.push(newEntry)
    localStorage.setItem('mockStockEntries', JSON.stringify(entries))
    return newEntry
  }
}

// Fonctions pour gestion des ventes
export const fetchMockSales = async (organizationId?: string): Promise<MockSale[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  const stored = localStorage.getItem('mockSales')
  if (stored) {
    const sales = JSON.parse(stored)
    return organizationId
      ? sales.filter((s: MockSale) => s.organizationId === organizationId)
      : sales
  }
  return organizationId
    ? mockSales.filter(s => s.organizationId === organizationId)
    : mockSales
}

export const createMockSale = async (sale: Omit<MockSale, 'id' | 'createdAt'>): Promise<MockSale> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const newSale: MockSale = {
    ...sale,
    id: `sale-${Date.now()}`,
    saleNumber: sale.saleNumber || `SALE-${Date.now()}`,
    createdAt: new Date().toISOString(),
  }
  
  const sales = await fetchMockSales()
  sales.push(newSale)
  localStorage.setItem('mockSales', JSON.stringify(sales))
  
  return newSale
}

// Fonctions pour gestion des clients
export const fetchMockCustomers = async (organizationId?: string): Promise<MockCustomer[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  const stored = localStorage.getItem('mockCustomers')
  if (stored) {
    const customers = JSON.parse(stored)
    return organizationId
      ? customers.filter((c: MockCustomer) => c.organizationId === organizationId)
      : customers
  }
  return organizationId
    ? mockCustomers.filter(c => c.organizationId === organizationId)
    : mockCustomers
}

export const createMockCustomer = async (customer: Omit<MockCustomer, 'id' | 'createdAt' | 'loyaltyPoints' | 'totalSpent' | 'currentDebt'>): Promise<MockCustomer> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const newCustomer: MockCustomer = {
    ...customer,
    id: `cust-${Date.now()}`,
    loyaltyPoints: 0,
    totalSpent: 0,
    currentDebt: 0,
    createdAt: new Date().toISOString(),
  }
  
  const customers = await fetchMockCustomers()
  customers.push(newCustomer)
  localStorage.setItem('mockCustomers', JSON.stringify(customers))
  
  return newCustomer
}

export const updateMockCustomer = async (id: string, customer: Partial<Omit<MockCustomer, 'id' | 'createdAt' | 'loyaltyPoints' | 'totalSpent' | 'currentDebt'>>): Promise<MockCustomer> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const customers = await fetchMockCustomers()
  const customerIndex = customers.findIndex(c => c.id === id)
  
  if (customerIndex === -1) {
    throw new Error('Client non trouvé')
  }
  
  const updatedCustomer: MockCustomer = {
    ...customers[customerIndex],
    ...customer,
  }
  
  customers[customerIndex] = updatedCustomer
  localStorage.setItem('mockCustomers', JSON.stringify(customers))
  
  return updatedCustomer
}

// Fonctions pour gestion des bons de commande
export const fetchMockPurchaseOrders = async (organizationId?: string): Promise<MockPurchaseOrder[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  const stored = localStorage.getItem('mockPurchaseOrders')
  if (stored) {
    const orders = JSON.parse(stored)
    return organizationId
      ? orders.filter((o: MockPurchaseOrder) => o.organizationId === organizationId)
      : orders
  }
  return organizationId
    ? mockPurchaseOrders.filter(o => o.organizationId === organizationId)
    : mockPurchaseOrders
}

export const createMockPurchaseOrder = async (order: Omit<MockPurchaseOrder, 'id' | 'createdAt' | 'orderNumber' | 'total'>): Promise<MockPurchaseOrder> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const total = order.items.reduce((sum, item) => sum + item.total, 0)
  
  const newOrder: MockPurchaseOrder = {
    ...order,
    id: `po-${Date.now()}`,
    orderNumber: `PO-${Date.now()}`,
    total,
    createdAt: new Date().toISOString(),
  }
  
  const orders = await fetchMockPurchaseOrders()
  orders.push(newOrder)
  localStorage.setItem('mockPurchaseOrders', JSON.stringify(orders))
  
  return newOrder
}

export const updateMockPurchaseOrder = async (id: string, order: Partial<Omit<MockPurchaseOrder, 'id' | 'createdAt' | 'orderNumber'>>): Promise<MockPurchaseOrder> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  const orders = await fetchMockPurchaseOrders()
  const orderIndex = orders.findIndex(o => o.id === id)
  
  if (orderIndex === -1) {
    throw new Error('Bon de commande non trouvé')
  }
  
  const total = order.items ? order.items.reduce((sum, item) => sum + item.total, 0) : orders[orderIndex].total
  
  const updatedOrder: MockPurchaseOrder = {
    ...orders[orderIndex],
    ...order,
    total,
  }
  
  orders[orderIndex] = updatedOrder
  localStorage.setItem('mockPurchaseOrders', JSON.stringify(orders))
  
  return updatedOrder
}

// Fonctions pour gestion des factures fournisseurs
export const fetchMockSupplierInvoices = async (organizationId?: string): Promise<MockSupplierInvoice[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  const stored = localStorage.getItem('mockSupplierInvoices')
  if (stored) {
    const invoices = JSON.parse(stored)
    return organizationId
      ? invoices.filter((i: MockSupplierInvoice) => i.organizationId === organizationId)
      : invoices
  }
  return organizationId
    ? mockSupplierInvoices.filter(i => i.organizationId === organizationId)
    : mockSupplierInvoices
}

