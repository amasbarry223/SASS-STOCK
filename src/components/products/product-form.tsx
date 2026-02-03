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
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"
import { fr } from "date-fns/locale/fr"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ProductImagesUpload } from "./product-images-upload"
import { ProductVariantsManager } from "./product-variants-manager"
import { BarcodeScannerButton } from "./barcode-scanner"
import { MockProduct, ProductVariant, calculateMargin } from "@/lib/mock-data"

interface ProductFormProps {
  product?: MockProduct
  categories: Array<{ id: string; name: string }>
  suppliers: Array<{ id: string; name: string }>
  organizations: Array<{ id: string; name: string }>
  onSubmit: (data: Partial<MockProduct>) => void
  onCancel: () => void
  saving?: boolean
}

export function ProductForm({
  product,
  categories,
  suppliers,
  organizations,
  onSubmit,
  onCancel,
  saving = false,
}: ProductFormProps) {
  const [formData, setFormData] = useState({
    sku: product?.sku || "",
    name: product?.name || "",
    description: product?.description || "",
    categoryId: product?.category?.id || "",
    supplierId: product?.supplierId || product?.supplier?.id || "",
    organizationId: product?.organizationId || organizations[0]?.id || "",
    unit: product?.unit || "pièce",
    purchasePrice: product?.purchasePrice || 0,
    sellingPrice: product?.sellingPrice || 0,
    minStock: product?.minStock || 0,
    maxStock: product?.maxStock || 0,
    barcode: product?.barcode || "",
    qrCode: product?.qrCode || "",
    images: product?.images || [],
    variants: product?.variants || [],
    expirationDate: product?.expirationDate || undefined,
    expirationAlertDays: product?.expirationAlertDays || 30,
  })

  const [expirationDate, setExpirationDate] = useState<Date | undefined>(
    formData.expirationDate ? new Date(formData.expirationDate) : undefined
  )

  // Calculer la marge automatiquement
  const margin = calculateMargin(formData.purchasePrice, formData.sellingPrice)

  useEffect(() => {
    if (formData.purchasePrice && formData.sellingPrice) {
      // La marge est calculée automatiquement
    }
  }, [formData.purchasePrice, formData.sellingPrice])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const submitData: Partial<MockProduct> = {
      ...formData,
      margin,
      expirationDate: expirationDate?.toISOString(),
      category: formData.categoryId
        ? categories.find((c) => c.id === formData.categoryId)
        : undefined,
      supplier: formData.supplierId
        ? suppliers.find((s) => s.id === formData.supplierId)
        : undefined,
    }

    onSubmit(submitData)
  }

  const handleBarcodeScan = (code: string) => {
    setFormData({ ...formData, barcode: code })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="sku">SKU *</Label>
          <Input
            id="sku"
            value={formData.sku}
            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            placeholder="PROD-001"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="unit">Unité</Label>
          <Select
            value={formData.unit}
            onValueChange={(value) => setFormData({ ...formData, unit: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pièce">Pièce</SelectItem>
              <SelectItem value="kg">Kilogramme</SelectItem>
              <SelectItem value="g">Gramme</SelectItem>
              <SelectItem value="l">Litre</SelectItem>
              <SelectItem value="ml">Millilitre</SelectItem>
              <SelectItem value="m">Mètre</SelectItem>
              <SelectItem value="cm">Centimètre</SelectItem>
              <SelectItem value="boîte">Boîte</SelectItem>
              <SelectItem value="paquet">Paquet</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Nom *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Nom du produit"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Description du produit..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Catégorie</Label>
          <Select
            value={formData.categoryId}
            onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner une catégorie" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="supplier">Fournisseur</Label>
          <Select
            value={formData.supplierId}
            onValueChange={(value) => setFormData({ ...formData, supplierId: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner un fournisseur" />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((sup) => (
                <SelectItem key={sup.id} value={sup.id}>
                  {sup.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Code-barres */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="barcode">Code-barres</Label>
          <div className="flex gap-2">
            <Input
              id="barcode"
              value={formData.barcode}
              onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
              placeholder="1234567890123"
            />
            <BarcodeScannerButton onScan={handleBarcodeScan} />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="qrCode">QR Code</Label>
          <Input
            id="qrCode"
            value={formData.qrCode}
            onChange={(e) => setFormData({ ...formData, qrCode: e.target.value })}
            placeholder="QR-CODE-001"
          />
        </div>
      </div>

      {/* Prix */}
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="purchasePrice">Prix d'achat</Label>
          <Input
            id="purchasePrice"
            type="number"
            step="0.01"
            min="0"
            value={formData.purchasePrice}
            onChange={(e) =>
              setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sellingPrice">Prix de vente</Label>
          <Input
            id="sellingPrice"
            type="number"
            step="0.01"
            min="0"
            value={formData.sellingPrice}
            onChange={(e) =>
              setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) || 0 })
            }
          />
        </div>
        <div className="space-y-2">
          <Label>Marge bénéficiaire</Label>
          <div className="flex items-center h-10 px-3 rounded-md border bg-muted">
            <span className="font-medium">{margin.toFixed(2)}%</span>
          </div>
        </div>
      </div>

      {/* Stock */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="minStock">Stock minimum</Label>
          <Input
            id="minStock"
            type="number"
            min="0"
            value={formData.minStock}
            onChange={(e) =>
              setFormData({ ...formData, minStock: parseInt(e.target.value) || 0 })
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="maxStock">Stock maximum</Label>
          <Input
            id="maxStock"
            type="number"
            min="0"
            value={formData.maxStock}
            onChange={(e) =>
              setFormData({ ...formData, maxStock: parseInt(e.target.value) || 0 })
            }
          />
        </div>
      </div>

      {/* Date d'expiration */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Date d'expiration</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !expirationDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {expirationDate ? (
                  format(expirationDate, "PPP", { locale: fr })
                ) : (
                  <span>Sélectionner une date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={expirationDate}
                onSelect={setExpirationDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
        <div className="space-y-2">
          <Label htmlFor="expirationAlertDays">Alerte (jours avant expiration)</Label>
          <Input
            id="expirationAlertDays"
            type="number"
            min="0"
            value={formData.expirationAlertDays}
            onChange={(e) =>
              setFormData({
                ...formData,
                expirationAlertDays: parseInt(e.target.value) || 30,
              })
            }
          />
        </div>
      </div>

      {/* Images */}
      <ProductImagesUpload
        images={formData.images}
        onChange={(images) => setFormData({ ...formData, images })}
      />

      {/* Variantes */}
      <ProductVariantsManager
        variants={formData.variants as ProductVariant[]}
        onChange={(variants) => setFormData({ ...formData, variants: variants as any })}
      />

      {/* Organisation */}
      <div className="space-y-2">
        <Label htmlFor="organization">Organisation</Label>
        <Select
          value={formData.organizationId}
          onValueChange={(value) => setFormData({ ...formData, organizationId: value })}
          disabled={!!product}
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

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Sauvegarde..." : product ? "Mettre à jour" : "Créer"}
        </Button>
      </div>
    </form>
  )
}

