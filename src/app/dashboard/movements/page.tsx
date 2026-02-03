"use client"

import { useEffect, useState, useMemo } from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/ui/data-table"
import { DataTableColumnHeader } from "@/components/ui/data-table-column-header"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Plus,
  ArrowDownCircle,
  ArrowUpCircle,
  ArrowRightLeft,
  Calendar,
  Package,
  Download,
  FileText,
  Eye,
  Edit,
  Trash2,
} from "lucide-react"
import { PermissionGate } from "@/components/permissions/permission-gate"
import { useToast } from "@/hooks/use-toast"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { fetchMockMovements, createMockMovement, type CreateMovementData } from "@/lib/mock-data"
import { exportToPDF, exportToExcel } from "@/lib/export"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface Movement {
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

interface SimpleProduct {
  id: string
  sku: string
  name: string
  currentStock: number
  unit: string
  organizationId: string
  purchasePrice?: number
}

interface Organization {
  id: string
  name: string
}

export default function MovementsPage() {
  const [movements, setMovements] = useState<Movement[]>([])
  const [products, setProducts] = useState<SimpleProduct[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<SimpleProduct | null>(null)
  const [selectedMovement, setSelectedMovement] = useState<Movement | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; movement: Movement | null }>({ open: false, movement: null })
  const [filterType, setFilterType] = useState<string>("all")
  const [filterProduct, setFilterProduct] = useState<string>("all")
  const [filterDateFrom, setFilterDateFrom] = useState<string>("")
  const [filterDateTo, setFilterDateTo] = useState<string>("")
  const [isExporting, setIsExporting] = useState(false)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    type: "in",
    productId: "",
    quantity: 1,
    unitPrice: 0,
    reason: "",
    referenceNumber: "",
    notes: "",
    organizationId: "",
  })

  const fetchMovements = async (organizationId: string) => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/movements?organizationId=${organizationId}`)
      // const data = await response.json()
      
      // Utilisation de données mock
      const mockData = await fetchMockMovements()
      setMovements(mockData as Movement[])
    } catch (error) {
      console.error("Error fetching movements:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la récupération des mouvements",
        variant: "destructive",
      })
    }
  }

  const handleDeleteMovement = async () => {
    if (!deleteConfirm.movement) return

    try {
      const movements = await fetchMockMovements()
      const filtered = movements.filter(m => m.id !== deleteConfirm.movement!.id)
      localStorage.setItem('mockMovements', JSON.stringify(filtered))
      await fetchMovements(formData.organizationId || "org-1")
      setDeleteConfirm({ open: false, movement: null })
      toast({
        title: "Succès",
        description: "Mouvement supprimé avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le mouvement",
        variant: "destructive",
      })
    }
  }

  const filteredMovements = movements.filter(m => {
    if (filterType !== "all" && m.type !== filterType) return false
    if (filterProduct !== "all" && m.product.id !== filterProduct) return false
    if (filterDateFrom) {
      const movementDate = new Date(m.createdAt)
      const fromDate = new Date(filterDateFrom)
      if (movementDate < fromDate) return false
    }
    if (filterDateTo) {
      const movementDate = new Date(m.createdAt)
      const toDate = new Date(filterDateTo)
      toDate.setHours(23, 59, 59, 999)
      if (movementDate > toDate) return false
    }
    return true
  })

  // Préparer les données pour le graphique
  const chartData = useMemo(() => {
    const grouped = new Map<string, { entries: number; exits: number }>()
    
    filteredMovements.forEach(m => {
      const date = new Date(m.createdAt).toLocaleDateString("fr-FR")
      if (!grouped.has(date)) {
        grouped.set(date, { entries: 0, exits: 0 })
      }
      const data = grouped.get(date)!
      if (m.type === "in") data.entries += m.quantity
      if (m.type === "out") data.exits += m.quantity
    })

    return Array.from(grouped.entries()).map(([date, data]) => ({
      date,
      Entrées: data.entries,
      Sorties: data.exits,
    }))
  }, [filteredMovements])

  const handleExport = async (format: 'pdf' | 'excel') => {
    setIsExporting(true)
    try {
      const exportData = filteredMovements.map(m => ({
        Date: new Date(m.createdAt).toLocaleDateString("fr-FR"),
        Type: getMovementTypeLabel(m.type),
        Produit: m.product.name,
        SKU: m.product.sku,
        Quantité: m.quantity,
        "Prix unitaire": m.unitPrice,
        Total: m.totalPrice,
        Raison: m.reason || '',
      }))
      
      if (format === 'pdf') {
        await exportToPDF(exportData, 'mouvements', 'Rapport des Mouvements')
      } else {
        await exportToExcel(exportData, 'mouvements')
      }
      
      toast({
        title: 'Export réussi',
        description: `Les mouvements ont été exportés en ${format.toUpperCase()}`
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erreur d\'export',
        description: 'Impossible d\'exporter les données'
      })
    } finally {
      setIsExporting(false)
    }
  }

  const fetchProducts = async () => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch("/api/products/simple")
      // const data = await response.json()
      
      // Utilisation de données mock
      const { fetchMockProducts } = await import("@/lib/mock-data")
      const mockData = await fetchMockProducts()
      setProducts(mockData.map(p => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        currentStock: p.currentStock,
        unit: p.unit,
        organizationId: p.organizationId,
      })) as SimpleProduct[])
    } catch (error) {
      console.error("Error fetching products:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la récupération des produits",
        variant: "destructive",
      })
    }
  }

  const fetchOrganizations = async () => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch("/api/organizations")
      // const data = await response.json()
      
      // Utilisation de données mock
      setOrganizations([{ id: "org-1", name: "Organisation Demo" }])
      const firstOrgId = "org-1"
      setFormData(prev => ({ ...prev, organizationId: firstOrgId }))
      // Load movements for the first organization
      await fetchMovements(firstOrgId)
    } catch (error) {
      console.error("Error fetching organizations:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la récupération des organisations",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      // Load organizations first, then movements
      await Promise.all([
        fetchOrganizations(),
        fetchProducts()
      ])
      setLoading(false)
    }
    loadData()
  }, [])

  const openCreateDialog = () => {
    setFormData({
      type: "in",
      productId: "",
      quantity: 1,
      unitPrice: 0,
      reason: "",
      referenceNumber: "",
      notes: "",
      organizationId: organizations[0]?.id || "",
    })
    setSelectedProduct(null)
    setIsDialogOpen(true)
  }

  const handleProductChange = (productId: string) => {
    const product = products.find(p => p.id === productId)
    setSelectedProduct(product || null)
    // Note: purchasePrice n'existe pas sur SimpleProduct, utiliser 0 par défaut
    setFormData({ ...formData, productId, unitPrice: 0 })
  }

  const handleSave = async () => {
    if (!formData.productId || formData.quantity <= 0) {
      toast({
        title: "Validation",
        description: "Veuillez sélectionner un produit et entrer une quantité valide",
        variant: "destructive",
      })
      return
    }

    setSaving(true)
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch("/api/movements", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(formData),
      // })

      // Utilisation de données mock
      const movementData: CreateMovementData = {
        type: formData.type,
        productId: formData.productId,
        quantity: formData.quantity,
        unitPrice: formData.unitPrice,
        reason: formData.reason || undefined,
        referenceNumber: formData.referenceNumber || undefined,
        notes: undefined,
        organizationId: formData.organizationId,
      }

      await createMockMovement(movementData)

      if (formData.organizationId) {
        await fetchMovements(formData.organizationId)
      }
      setIsDialogOpen(false)
      toast({
        title: "Succès",
        description: "Mouvement enregistré avec succès",
      })
    } catch (error) {
      console.error("Error saving movement:", error)
      const errorMessage = error instanceof Error ? error.message : "Une erreur est survenue lors de l'enregistrement"
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const getMovementIcon = (type: string) => {
    switch (type) {
      case "in":
        return <ArrowUpCircle className="h-5 w-5 text-green-600" />
      case "out":
        return <ArrowDownCircle className="h-5 w-5 text-red-600" />
      case "transfer":
        return <ArrowRightLeft className="h-5 w-5 text-blue-600" />
      default:
        return <Package className="h-5 w-5" />
    }
  }

  const getMovementTypeLabel = (type: string): string => {
    switch (type) {
      case "in":
        return "Entrée"
      case "out":
        return "Sortie"
      case "transfer":
        return "Transfert"
      case "adjustment":
        return "Ajustement"
      default:
        return type
    }
  }

  const getMovementTypeColor = (type: string) => {
    switch (type) {
      case "in":
        return "text-green-600 bg-green-50"
      case "out":
        return "text-red-600 bg-red-50"
      case "transfer":
        return "text-blue-600 bg-blue-50"
      case "adjustment":
        return "text-orange-600 bg-orange-50"
      default:
        return "text-gray-600 bg-gray-50"
    }
  }

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(value)
  }

  // Colonnes pour DataTable
  const columns: ColumnDef<Movement>[] = useMemo(
    () => [
      {
        accessorKey: "type",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Type" />
        ),
        cell: ({ row }) => {
          const movement = row.original
          return (
            <div className={`flex items-center gap-2 px-2 py-1 rounded-md ${getMovementTypeColor(movement.type)}`}>
              {getMovementIcon(movement.type)}
              <span className="text-sm font-medium">
                {getMovementTypeLabel(movement.type)}
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Date" />
        ),
        cell: ({ row }) => {
          const date = new Date(row.original.createdAt)
          return (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              {date.toLocaleDateString("fr-FR")}
              <span className="text-muted-foreground">
                {date.toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </span>
            </div>
          )
        },
      },
      {
        id: "product",
        accessorFn: (row) => row.product.name,
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Produit" />
        ),
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.product.name}</p>
            <p className="text-sm text-muted-foreground">{row.original.product.sku}</p>
          </div>
        ),
      },
      {
        accessorKey: "quantity",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Quantité" />
        ),
        cell: ({ row }) => (
          <div className={row.original.type === "out" ? "text-red-600" : "text-green-600"}>
            {row.original.type === "out" ? "-" : "+"}{row.original.quantity}
          </div>
        ),
      },
      {
        accessorKey: "unitPrice",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Prix unitaire" />
        ),
        cell: ({ row }) => <div>{formatCurrency(row.original.unitPrice)}</div>,
      },
      {
        accessorKey: "totalPrice",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Total" />
        ),
        cell: ({ row }) => (
          <div className="text-right font-medium">
            {formatCurrency(row.original.totalPrice)}
          </div>
        ),
      },
      {
        accessorKey: "reason",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Raison" />
        ),
        cell: ({ row }) => (
          <div className="max-w-32 truncate">
            {row.original.reason || "-"}
          </div>
        ),
      },
      {
        accessorKey: "user",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Utilisateur" />
        ),
        cell: ({ row }) => (
          <div>
            {row.original.user
              ? `${row.original.user.firstName} ${row.original.user.lastName}`
              : "-"}
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const movement = row.original
          return (
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSelectedMovement(movement)
                  setIsDetailDialogOpen(true)
                }}
                aria-label={`Voir détails mouvement ${movement.id}`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
              </Button>
              <PermissionGate
                permission="movements:delete"
                organizationId={formData.organizationId || null}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDeleteConfirm({ open: true, movement })}
                  aria-label={`Supprimer mouvement ${movement.id}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                </Button>
              </PermissionGate>
            </div>
          )
        },
      },
    ],
    [formData.organizationId]
  )

  if (loading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Mouvements de Stock</h1>
          <p className="text-muted-foreground">Enregistrez et suivez tous les mouvements d'inventaire</p>
        </div>
        <PermissionGate
          permission="movements:write"
          organizationId={formData.organizationId || null}
        >
          <Button onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Nouveau mouvement
          </Button>
        </PermissionGate>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ArrowUpCircle className="h-4 w-4 text-green-600" />
              Entrées aujourd'hui
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {movements.filter(m => m.type === "in").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ArrowDownCircle className="h-4 w-4 text-red-600" />
              Sorties aujourd'hui
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {movements.filter(m => m.type === "out").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total mouvements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{movements.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Valeur totale</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(movements.reduce((sum, m) => sum + m.totalPrice, 0))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Movements Table */}
      <Card>
        <CardHeader>
          <CardTitle>Historique des mouvements</CardTitle>
          <CardDescription>Tous les mouvements enregistrés, du plus récent au plus ancien</CardDescription>
        </CardHeader>
        <CardContent>
          {movements.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucun mouvement enregistré</p>
              <PermissionGate
                permission="movements:write"
                organizationId={formData.organizationId || null}
              >
                <Button onClick={openCreateDialog} className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Enregistrer le premier mouvement
                </Button>
              </PermissionGate>
            </div>
          ) : (
            <DataTable
              data={filteredMovements}
              columns={columns}
              searchKey="product"
              searchPlaceholder="Rechercher un mouvement..."
            />
          )}
        </CardContent>
      </Card>

      {/* Create Movement Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Enregistrer un mouvement</DialogTitle>
            <DialogDescription>
              Enregistrez une entrée ou une sortie de stock
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type de mouvement *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in">
                      <div className="flex items-center gap-2">
                        <ArrowUpCircle className="h-4 w-4 text-green-600" />
                        Entrée
                      </div>
                    </SelectItem>
                    <SelectItem value="out">
                      <div className="flex items-center gap-2">
                        <ArrowDownCircle className="h-4 w-4 text-red-600" />
                        Sortie
                      </div>
                    </SelectItem>
                    <SelectItem value="adjustment">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4" />
                        Ajustement
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="organization">Organisation</Label>
                <Select
                  value={formData.organizationId}
                  onValueChange={(value) => {
                    setFormData({ ...formData, organizationId: value, productId: "" })
                    setSelectedProduct(null)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {organizations.map((org) => (
                      <SelectItem key={org.id} value={org.id}>
                        {org.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="product">Produit *</Label>
              <Select
                value={formData.productId}
                onValueChange={handleProductChange}
                disabled={!formData.organizationId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un produit" />
                </SelectTrigger>
                <SelectContent>
                  {products
                    .filter(p => p.organizationId === formData.organizationId)
                    .map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {product.sku} • Stock actuel: {product.currentStock} {product.unit}
                          </p>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {selectedProduct && (
                <p className="text-sm text-muted-foreground">
                  Stock actuel: {selectedProduct.currentStock} {selectedProduct.unit}
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantité *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unitPrice">Prix unitaire</Label>
                <Input
                  id="unitPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.unitPrice}
                  onChange={(e) => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label>Total</Label>
                <div className="flex items-center h-10 px-3 rounded-md border bg-muted">
                  <span className="font-medium">
                    {formatCurrency(formData.quantity * formData.unitPrice)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reason">Raison</Label>
                <Input
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Réception fournisseur, vente client..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="referenceNumber">N° de référence</Label>
                <Input
                  id="referenceNumber"
                  value={formData.referenceNumber}
                  onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                  placeholder="FACT-001, CMD-2024-001..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Notes additionnelles..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog détails mouvement */}
      {selectedMovement && (
        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Détails du mouvement</DialogTitle>
              <DialogDescription>
                Mouvement #{selectedMovement.id}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-medium">{getMovementTypeLabel(selectedMovement.type)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">
                    {new Date(selectedMovement.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Produit</p>
                <p className="font-medium">{selectedMovement.product.name}</p>
                <p className="text-sm text-muted-foreground">{selectedMovement.product.sku}</p>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Quantité</p>
                  <p className="font-medium">{selectedMovement.quantity}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Prix unitaire</p>
                  <p className="font-medium">{formatCurrency(selectedMovement.unitPrice)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="font-medium">{formatCurrency(selectedMovement.totalPrice)}</p>
                </div>
              </div>
              {selectedMovement.reason && (
                <div>
                  <p className="text-sm text-muted-foreground">Raison</p>
                  <p className="font-medium">{selectedMovement.reason}</p>
                </div>
              )}
              {selectedMovement.referenceNumber && (
                <div>
                  <p className="text-sm text-muted-foreground">Référence</p>
                  <p className="font-medium">{selectedMovement.referenceNumber}</p>
                </div>
              )}
              {selectedMovement.notes && (
                <div>
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="font-medium">{selectedMovement.notes}</p>
                </div>
              )}
              {selectedMovement.user && (
                <div>
                  <p className="text-sm text-muted-foreground">Utilisateur</p>
                  <p className="font-medium">
                    {selectedMovement.user.firstName} {selectedMovement.user.lastName}
                  </p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog confirmation suppression */}
      <ConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, movement: null })}
        title="Supprimer le mouvement"
        description={
          deleteConfirm.movement
            ? `Êtes-vous sûr de vouloir supprimer ce mouvement de ${deleteConfirm.movement.product.name} ? Cette action est irréversible.`
            : ""
        }
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="destructive"
        onConfirm={handleDeleteMovement}
      />
    </div>
  )
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value)
}
