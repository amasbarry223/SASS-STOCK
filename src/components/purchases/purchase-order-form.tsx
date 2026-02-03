"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus, Trash2 } from "lucide-react"
import { fetchMockSuppliers, fetchMockProducts, type MockSupplier, type MockProduct } from "@/lib/mock-data"
import { PurchaseOrderItem } from "@/lib/mock-data"
import { useToast } from "@/hooks/use-toast"

interface PurchaseOrderFormProps {
  onSubmit: (data: {
    supplierId: string
    items: PurchaseOrderItem[]
    expectedDeliveryDate?: string
    notes?: string
    organizationId: string
  }) => void
  onCancel: () => void
  saving?: boolean
  organizationId: string
  initialData?: {
    supplierId: string
    items: PurchaseOrderItem[]
    expectedDeliveryDate?: string
    notes?: string
  }
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value)
}

export function PurchaseOrderForm({
  onSubmit,
  onCancel,
  saving = false,
  organizationId,
  initialData,
}: PurchaseOrderFormProps) {
  const [suppliers, setSuppliers] = useState<MockSupplier[]>([])
  const [products, setProducts] = useState<MockProduct[]>([])
  const [selectedSupplier, setSelectedSupplier] = useState<string>("")
  const [items, setItems] = useState<Array<PurchaseOrderItem & { tempId: string }>>([])
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState<string>("")
  const [notes, setNotes] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    if (initialData) {
      setSelectedSupplier(initialData.supplierId)
      setItems(initialData.items.map(item => ({ ...item, tempId: item.id || `temp-${Date.now()}-${Math.random()}` })))
      setExpectedDeliveryDate(initialData.expectedDeliveryDate || "")
      setNotes(initialData.notes || "")
    }
  }, [initialData])

  useEffect(() => {
    const loadData = async () => {
      const [suppliersData, productsData] = await Promise.all([
        fetchMockSuppliers(),
        fetchMockProducts(),
      ])
      setSuppliers(suppliersData)
      setProducts(productsData.filter(p => p.organizationId === organizationId))
    }
    loadData()
  }, [organizationId])

  const addItem = () => {
    const newItem: PurchaseOrderItem & { tempId: string } = {
      id: `temp-${Date.now()}`,
      tempId: `temp-${Date.now()}`,
      productId: "",
      productName: "",
      productSku: "",
      quantity: 1,
      unitPrice: 0,
      total: 0,
    }
    setItems([...items, newItem])
  }

  const removeItem = (tempId: string) => {
    setItems(items.filter(item => item.tempId !== tempId))
  }

  const updateItem = (tempId: string, updates: Partial<PurchaseOrderItem>) => {
    setItems(items.map(item => {
      if (item.tempId === tempId) {
        const updated = { ...item, ...updates }
        if (updates.quantity !== undefined || updates.unitPrice !== undefined) {
          updated.total = updated.quantity * updated.unitPrice
        }
        return updated
      }
      return item
    }))
  }

  const handleProductSelect = (tempId: string, productId: string) => {
    const product = products.find(p => p.id === productId)
    if (product) {
      updateItem(tempId, {
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        unitPrice: product.purchasePrice || 0,
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedSupplier) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un fournisseur",
        variant: "destructive",
      })
      return
    }

    if (items.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez ajouter au moins un article",
        variant: "destructive",
      })
      return
    }

    const validItems = items.filter(item => item.productId && item.quantity > 0)
    if (validItems.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez compléter les articles",
        variant: "destructive",
      })
      return
    }

    onSubmit({
      supplierId: selectedSupplier,
      items: validItems.map(({ tempId, ...item }) => item),
      expectedDeliveryDate: expectedDeliveryDate || undefined,
      notes: notes || undefined,
      organizationId,
    })
  }

  const total = items.reduce((sum, item) => sum + item.total, 0)

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="supplier">Fournisseur *</Label>
        <Select
          value={selectedSupplier}
          onValueChange={setSelectedSupplier}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Sélectionner un fournisseur" />
          </SelectTrigger>
          <SelectContent>
            {suppliers.map(supplier => (
              <SelectItem key={supplier.id} value={supplier.id}>
                {supplier.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="expectedDeliveryDate">Date de livraison prévue</Label>
        <Input
          id="expectedDeliveryDate"
          type="date"
          value={expectedDeliveryDate}
          onChange={(e) => setExpectedDeliveryDate(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Articles</Label>
          <Button type="button" onClick={addItem} variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Ajouter un article
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="border border-dashed rounded-lg p-8 text-center text-muted-foreground">
            <p>Aucun article ajouté</p>
            <p className="text-sm mt-2">Cliquez sur "Ajouter un article" pour commencer</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map(item => (
              <div key={item.tempId} className="border rounded-lg p-4 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Produit *</Label>
                    <Select
                      value={item.productId}
                      onValueChange={(value) => handleProductSelect(item.tempId, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un produit" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map(product => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.name} ({product.sku})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Quantité *</Label>
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(item.tempId, { quantity: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Prix unitaire</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(item.tempId, { unitPrice: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Total</Label>
                    <div className="flex items-center justify-between h-10 px-3 rounded-md border bg-muted">
                      <span className="font-medium">{formatCurrency(item.total)}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.tempId)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes additionnelles..."
          rows={3}
        />
      </div>

      <div className="flex items-center justify-between border-t pt-4">
        <div>
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="text-2xl font-bold">{formatCurrency(total)}</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          <Button type="submit" disabled={saving || !selectedSupplier || items.length === 0}>
            {saving ? "Création..." : "Créer le bon de commande"}
          </Button>
        </div>
      </div>
    </form>
  )
}

