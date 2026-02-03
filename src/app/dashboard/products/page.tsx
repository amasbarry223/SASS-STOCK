"use client"

import { useEffect, useState, useMemo } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Download,
  X
} from "lucide-react"
import { exportToPDF, exportToExcel } from "@/lib/export"
import { useToast } from "@/hooks/use-toast"
import { PermissionGate } from "@/components/permissions/permission-gate"
import { Loading } from "@/components/ui/loading"
import { EmptyState } from "@/components/ui/empty-state"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { fetchMockProducts, mockCategories, mockSuppliers, type MockProduct, updateProductMargin } from "@/lib/mock-data"
import { ProductForm } from "@/components/products/product-form"
import { BarcodeScannerButton } from "@/components/products/barcode-scanner"

// Utiliser MockProduct directement
type Product = MockProduct

interface Category {
  id: string
  name: string
}

interface Supplier {
  id: string
  name: string
}

interface Organization {
  id: string
  name: string
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebounce(search, 300)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [saving, setSaving] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; product: { id: string; name: string } | null }>({
    open: false,
    product: null,
  })
  const { toast } = useToast()


  // Colonnes pour DataTable
  const columns: ColumnDef<Product>[] = useMemo(
    () => [
      {
        accessorKey: "sku",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="SKU" />
        ),
        cell: ({ row }) => (
          <div className="font-medium">{row.original.sku}</div>
        ),
      },
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Nom" />
        ),
        cell: ({ row }) => <div>{row.original.name}</div>,
      },
      {
        accessorKey: "category",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Catégorie" />
        ),
        cell: ({ row }) => (
          <div>{row.original.category?.name || "-"}</div>
        ),
      },
      {
        accessorKey: "currentStock",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Stock" />
        ),
        cell: ({ row }) => (
          <div className="text-right">
            {row.original.currentStock} {row.original.unit}
          </div>
        ),
      },
      {
        accessorKey: "purchasePrice",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Prix achat" />
        ),
        cell: ({ row }) => (
          <div className="text-right">
            {formatCurrency(row.original.purchasePrice)}
          </div>
        ),
      },
      {
        accessorKey: "sellingPrice",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Prix vente" />
        ),
        cell: ({ row }) => (
          <div className="text-right">
            {formatCurrency(row.original.sellingPrice)}
          </div>
        ),
      },
      {
        id: "margin",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Marge" />
        ),
        cell: ({ row }) => {
          const margin = row.original.margin || 
            ((row.original.sellingPrice - row.original.purchasePrice) / row.original.purchasePrice) * 100
          return (
            <div className="text-right">
              {margin.toFixed(1)}%
            </div>
          )
        },
      },
      {
        id: "images",
        header: "Images",
        cell: ({ row }) => (
          <div className="flex gap-1">
            {row.original.images && row.original.images.length > 0 ? (
              <div className="flex -space-x-2">
                {row.original.images.slice(0, 3).map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${row.original.name} ${idx + 1}`}
                    className="w-8 h-8 rounded border object-cover"
                  />
                ))}
                {row.original.images.length > 3 && (
                  <div className="w-8 h-8 rounded border bg-muted flex items-center justify-center text-xs">
                    +{row.original.images.length - 3}
                  </div>
                )}
              </div>
            ) : (
              <span className="text-muted-foreground text-sm">-</span>
            )}
          </div>
        ),
      },
      {
        id: "barcode",
        header: "Code-barres",
        cell: ({ row }) => (
          <div className="text-sm font-mono">
            {row.original.barcode || "-"}
          </div>
        ),
      },
      {
        id: "expiration",
        header: "Expiration",
        cell: ({ row }) => {
          if (!row.original.expirationDate) return <span className="text-muted-foreground">-</span>
          const expDate = new Date(row.original.expirationDate)
          const today = new Date()
          const daysUntilExp = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          
          if (daysUntilExp < 0) {
            return <span className="text-destructive text-sm">Expiré</span>
          } else if (daysUntilExp <= (row.original.expirationAlertDays || 30)) {
            return <span className="text-yellow-600 text-sm">{daysUntilExp}j</span>
          }
          return <span className="text-sm">{expDate.toLocaleDateString("fr-FR")}</span>
        },
      },
      {
        id: "status",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="État" />
        ),
        cell: ({ row }) => {
          const stockStatus = getStockStatus(row.original)
          return (
            <div className={`flex items-center gap-1 ${stockStatus.color}`}>
              {stockStatus.icon}
              <span className="text-sm">{stockStatus.text}</span>
            </div>
          )
        },
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const product = row.original
          return (
            <div className="flex justify-end gap-2">
              <PermissionGate
                permission="products:write"
                organizationId={product.organizationId}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEditDialog(product)}
                  aria-label={`Modifier ${product.name}`}
                >
                  <Edit className="h-4 w-4" aria-hidden="true" />
                </Button>
              </PermissionGate>
              <PermissionGate
                permission="products:delete"
                organizationId={product.organizationId}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteClick(product.id, product.name)}
                  aria-label={`Supprimer ${product.name}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                </Button>
              </PermissionGate>
            </div>
          )
        },
      },
    ],
    []
  )

  const getStockStatus = (product: Product) => {
    if (product.currentStock === 0) {
      return { status: "out", icon: <AlertTriangle className="h-4 w-4" />, text: "Rupture", color: "text-destructive" }
    }
    if (product.minStock > 0 && product.currentStock <= product.minStock) {
      return { status: "low", icon: <AlertTriangle className="h-4 w-4" />, text: "Stock bas", color: "text-yellow-600" }
    }
    return { status: "ok", icon: <CheckCircle2 className="h-4 w-4" />, text: "OK", color: "text-green-600" }
  }

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(value)
  }

  const [barcodeSearch, setBarcodeSearch] = useState("")

  const fetchProducts = async () => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/products?search=${debouncedSearch}`)
      // const data = await response.json()
      
      // Utilisation de données mock pour le développement
      const mockData = await fetchMockProducts()
      // Filtrer par recherche si nécessaire
      let filtered = mockData
      
      if (debouncedSearch) {
        filtered = filtered.filter(
            (p) =>
              p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
            p.sku.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
            (p.barcode && p.barcode.includes(debouncedSearch)) ||
            (p.qrCode && p.qrCode.toLowerCase().includes(debouncedSearch.toLowerCase()))
        )
      }
      
      if (barcodeSearch) {
        filtered = filtered.filter(
          (p) =>
            (p.barcode && p.barcode === barcodeSearch) ||
            (p.qrCode && p.qrCode === barcodeSearch)
        )
      }
      
      // Calculer la marge pour chaque produit
      const productsWithMargin = filtered.map(p => updateProductMargin(p))
      setProducts(productsWithMargin as Product[])
    } catch (error) {
      console.error("Error fetching products:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la récupération des produits",
        variant: "destructive",
      })
    }
  }

  const fetchCategories = async (organizationId?: string) => {
    try {
      // TODO: Remplacer par un appel API réel
      // const url = organizationId 
      //   ? `/api/categories?organizationId=${organizationId}`
      //   : "/api/categories"
      // const response = await fetch(url)
      // const data = await response.json()
      
      // Utilisation de données mock
      setCategories(mockCategories as Category[])
    } catch (error) {
      console.error("Error fetching categories:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la récupération des catégories",
        variant: "destructive",
      })
    }
  }

  const fetchSuppliers = async (organizationId?: string) => {
    if (!organizationId) {
      return
    }
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/suppliers?organizationId=${organizationId}`)
      // const data = await response.json()
      
      // Utilisation de données mock
      const { fetchMockSuppliers } = await import("@/lib/mock-data")
      const mockData = await fetchMockSuppliers()
      setSuppliers(mockData as Supplier[])
    } catch (error) {
      console.error("Error fetching suppliers:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la récupération des fournisseurs",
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
      // Load categories and suppliers for the first organization
      await Promise.all([
        fetchCategories("org-1"),
        fetchSuppliers("org-1")
      ])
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
      // Load organizations first, then other data
      await fetchOrganizations()
      await fetchProducts()
      setLoading(false)
    }
    loadData()
  }, [debouncedSearch, barcodeSearch])

  const handleSearch = (value: string) => {
    setSearch(value)
  }

  const openCreateDialog = () => {
    setEditingProduct(null)
    setIsDialogOpen(true)
  }

  const openEditDialog = (product: Product) => {
    setEditingProduct(product)
    setIsDialogOpen(true)
  }

  const handleSave = async (data: Partial<MockProduct>) => {
    setSaving(true)
    try {
      // Calculer la marge automatiquement
      const productData = updateProductMargin(data as MockProduct)
      
      // TODO: Remplacer par un appel API réel
      // const url = editingProduct
      //   ? `/api/products/${editingProduct.id}`
      //   : "/api/products"
      // const response = await fetch(url, {
      //   method: editingProduct ? "PUT" : "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(productData),
      // })

      // Simulation: sauvegarder dans localStorage
      const stored = localStorage.getItem('mockProducts')
      const allProducts = stored ? JSON.parse(stored) : await fetchMockProducts()
      
      if (editingProduct) {
        const index = allProducts.findIndex((p: MockProduct) => p.id === editingProduct.id)
        if (index !== -1) {
          allProducts[index] = { ...editingProduct, ...productData, id: editingProduct.id }
        }
      } else {
        const newProduct: MockProduct = {
          ...productData as MockProduct,
          id: `prod-${Date.now()}`,
          currentStock: 0,
        }
        allProducts.push(newProduct)
      }
      
      localStorage.setItem('mockProducts', JSON.stringify(allProducts))

      await fetchProducts()
      setIsDialogOpen(false)
      setEditingProduct(null)
      toast({
        title: "Succès",
        description: editingProduct ? "Produit mis à jour avec succès" : "Produit créé avec succès",
      })
    } catch (error) {
      console.error("Error saving product:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la sauvegarde",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }
  
  const handleBarcodeScan = (code: string) => {
    setBarcodeSearch(code)
  }

  const handleDeleteClick = (id: string, name: string) => {
    setDeleteConfirm({ open: true, product: { id, name } })
  }

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.product) return

    const { id, name } = deleteConfirm.product

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        toast({
          title: "Erreur",
          description: "Erreur lors de la suppression",
          variant: "destructive",
        })
        return
      }

      await fetchProducts()
      toast({
        title: "Succès",
        description: "Produit supprimé avec succès",
      })
    } catch (error) {
      console.error("Error deleting product:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression",
        variant: "destructive",
      })
    } finally {
      setDeleteConfirm({ open: false, product: null })
    }
  }

  const handleExport = async (format: 'pdf' | 'excel') => {
    setIsExporting(true)
    try {
      // Convert products to export format
      const exportData = products.map(p => ({
        SKU: p.sku,
        Nom: p.name,
        Description: p.description || '',
        Catégorie: p.category?.name || '',
        PrixAchat: p.purchasePrice,
        PrixVente: p.sellingPrice,
        Stock: p.currentStock,
        StockMin: p.minStock,
        StockMax: p.maxStock,
        Unité: p.unit,
      }))
      
      if (format === 'pdf') {
        await exportToPDF(exportData, 'produits', 'Rapport des Produits')
      } else {
        await exportToExcel(exportData, 'produits')
      }
      
      toast({
        title: 'Export réussi',
        description: `Les produits ont été exportés en ${format.toUpperCase()}`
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

  if (loading) {
    return <Loading text="Chargement des produits..." />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Produits</h1>
          <p className="text-muted-foreground">Gérez votre catalogue de produits</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => handleExport('excel')}
            disabled={isExporting || products.length === 0}
          >
            <Download className="h-4 w-4 mr-2" />
            Excel
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport('pdf')}
            disabled={isExporting || products.length === 0}
          >
            <FileText className="h-4 w-4 mr-2" />
            PDF
          </Button>
          <PermissionGate
            permission="products:write"
            organizationId={products[0]?.organizationId || null}
          >
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Nouveau produit
            </Button>
          </PermissionGate>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total produits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Stock OK</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {products.filter(p => getStockStatus(p).status === "ok").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Stock bas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {products.filter(p => getStockStatus(p).status === "low").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Rupture de stock</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {products.filter(p => getStockStatus(p).status === "out").length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des produits</CardTitle>
          <CardDescription>Tous les produits de votre catalogue</CardDescription>
        </CardHeader>
        <CardContent>
          {products.length === 0 && !loading ? (
            <EmptyState
              icon={Package}
              title={search ? "Aucun produit trouvé" : "Aucun produit"}
              description={
                search
                  ? "Essayez de modifier vos critères de recherche"
                  : "Commencez par créer votre premier produit pour gérer votre stock"
              }
              action={
                search
                  ? undefined
                  : {
                      label: "Créer le premier produit",
                      onClick: openCreateDialog,
                    }
              }
            />
          ) : (
            <DataTable
              data={products}
              columns={columns}
              searchKey="name"
              searchPlaceholder="Rechercher un produit..."
            />
          )}
        </CardContent>
      </Card>

      {/* Barre de recherche avec scan */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par nom, SKU, code-barres..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <BarcodeScannerButton onScan={handleBarcodeScan} />
            {barcodeSearch && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setBarcodeSearch("")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          {barcodeSearch && (
            <p className="text-sm text-muted-foreground mt-2">
              Recherche par code: <span className="font-mono">{barcodeSearch}</span>
            </p>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Modifier le produit" : "Nouveau produit"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? "Modifiez les informations du produit"
                : "Créez un nouveau produit dans votre catalogue"}
            </DialogDescription>
          </DialogHeader>
          <ProductForm
            product={editingProduct || undefined}
            categories={categories}
            suppliers={suppliers}
            organizations={organizations}
            onSubmit={handleSave}
            onCancel={() => {
              setIsDialogOpen(false)
              setEditingProduct(null)
            }}
            saving={saving}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, product: deleteConfirm.product })}
        title="Supprimer le produit"
        description={`Êtes-vous sûr de vouloir supprimer le produit "${deleteConfirm.product?.name}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

