"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Trash2, GripVertical } from "lucide-react"
import { ProductVariant } from "@/lib/mock-data"
import {
  Dialog,
  DialogContent,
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

interface ProductVariantsManagerProps {
  variants: ProductVariant[]
  onChange: (variants: ProductVariant[]) => void
}

export function ProductVariantsManager({
  variants,
  onChange,
}: ProductVariantsManagerProps) {
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const addVariant = () => {
    const newVariant: ProductVariant = {
      id: `var-${Date.now()}`,
      name: "",
      attributes: {},
      sku: "",
      stock: 0,
    }
    setEditingVariant(newVariant)
    setIsDialogOpen(true)
  }

  const editVariant = (variant: ProductVariant) => {
    setEditingVariant({ ...variant })
    setIsDialogOpen(true)
  }

  const saveVariant = (variant: ProductVariant) => {
    if (editingVariant?.id && editingVariant.id.startsWith("var-")) {
      // Nouvelle variante
      onChange([...variants, variant])
    } else {
      // Modification
      const index = variants.findIndex((v) => v.id === variant.id)
      if (index !== -1) {
        const updated = [...variants]
        updated[index] = variant
        onChange(updated)
      }
    }
    setIsDialogOpen(false)
    setEditingVariant(null)
  }

  const deleteVariant = (id: string) => {
    onChange(variants.filter((v) => v.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Variantes du produit</Label>
        <Button type="button" onClick={addVariant} variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Ajouter une variante
        </Button>
      </div>

      {variants.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <p>Aucune variante définie</p>
            <p className="text-sm mt-2">
              Les variantes permettent de gérer différentes tailles, couleurs, etc.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {variants.map((variant) => (
            <Card key={variant.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{variant.name || "Variante sans nom"}</span>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>SKU: {variant.sku}</p>
                      {Object.keys(variant.attributes).length > 0 && (
                        <p>
                          Attributs:{" "}
                          {Object.entries(variant.attributes)
                            .map(([key, value]) => `${key}: ${value}`)
                            .join(", ")}
                        </p>
                      )}
                      <p>Stock: {variant.stock}</p>
                      {variant.price && <p>Prix: {variant.price}€</p>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => editVariant(variant)}
                    >
                      <span className="sr-only">Modifier</span>
                      Modifier
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteVariant(variant.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog d'édition */}
      {editingVariant && (
        <VariantEditDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          variant={editingVariant}
          onSave={saveVariant}
        />
      )}
    </div>
  )
}

interface VariantEditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  variant: ProductVariant
  onSave: (variant: ProductVariant) => void
}

function VariantEditDialog({
  open,
  onOpenChange,
  variant: initialVariant,
  onSave,
}: VariantEditDialogProps) {
  const [variant, setVariant] = useState<ProductVariant>(initialVariant)
  const [newAttributeKey, setNewAttributeKey] = useState("")
  const [newAttributeValue, setNewAttributeValue] = useState("")

  const addAttribute = () => {
    if (newAttributeKey && newAttributeValue) {
      setVariant({
        ...variant,
        attributes: {
          ...variant.attributes,
          [newAttributeKey]: newAttributeValue,
        },
      })
      setNewAttributeKey("")
      setNewAttributeValue("")
    }
  }

  const removeAttribute = (key: string) => {
    const newAttributes = { ...variant.attributes }
    delete newAttributes[key]
    setVariant({ ...variant, attributes: newAttributes })
  }

  const handleSave = () => {
    if (!variant.name || !variant.sku) {
      return
    }
    onSave(variant)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {variant.id.startsWith("var-") ? "Nouvelle variante" : "Modifier la variante"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="variant-name">Nom de la variante *</Label>
              <Input
                id="variant-name"
                value={variant.name}
                onChange={(e) => setVariant({ ...variant, name: e.target.value })}
                placeholder="Ex: Taille M - Rouge"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="variant-sku">SKU *</Label>
              <Input
                id="variant-sku"
                value={variant.sku}
                onChange={(e) => setVariant({ ...variant, sku: e.target.value })}
                placeholder="PROD-001-M-RED"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="variant-stock">Stock</Label>
              <Input
                id="variant-stock"
                type="number"
                min="0"
                value={variant.stock}
                onChange={(e) =>
                  setVariant({ ...variant, stock: parseInt(e.target.value) || 0 })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="variant-price">Prix (optionnel)</Label>
              <Input
                id="variant-price"
                type="number"
                step="0.01"
                min="0"
                value={variant.price || ""}
                onChange={(e) =>
                  setVariant({
                    ...variant,
                    price: e.target.value ? parseFloat(e.target.value) : undefined,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="variant-barcode">Code-barres</Label>
              <Input
                id="variant-barcode"
                value={variant.barcode || ""}
                onChange={(e) => setVariant({ ...variant, barcode: e.target.value || undefined })}
              />
            </div>
          </div>

          {/* Attributs */}
          <div className="space-y-2">
            <Label>Attributs (taille, couleur, etc.)</Label>
            <div className="space-y-2">
              {Object.entries(variant.attributes).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="text-sm font-medium">{key}:</span>
                  <span className="text-sm">{value}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeAttribute(key)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Nom attribut (ex: Taille)"
                value={newAttributeKey}
                onChange={(e) => setNewAttributeKey(e.target.value)}
                className="flex-1"
              />
              <Input
                placeholder="Valeur (ex: M)"
                value={newAttributeValue}
                onChange={(e) => setNewAttributeValue(e.target.value)}
                className="flex-1"
              />
              <Button type="button" onClick={addAttribute} variant="outline">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleSave} disabled={!variant.name || !variant.sku}>
            Enregistrer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

