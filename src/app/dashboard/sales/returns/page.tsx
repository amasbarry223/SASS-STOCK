"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Plus, ArrowLeft, Package } from "lucide-react"
import { fetchMockSales, type MockSale, type SaleItem } from "@/lib/mock-data"
import { createMockMovement, type CreateMovementData } from "@/lib/mock-data"
import { useToast } from "@/hooks/use-toast"

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value)
}

export default function SalesReturnsPage() {
  const [sales, setSales] = useState<MockSale[]>([])
  const [selectedSale, setSelectedSale] = useState<MockSale | null>(null)
  const [returnItems, setReturnItems] = useState<Array<{ saleItemId: string; quantity: number; refundAmount: number }>>([])
  const [reason, setReason] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    const loadSales = async () => {
      const data = await fetchMockSales()
      setSales(data)
    }
    loadSales()
  }, [])

  const addReturnItem = (item: SaleItem, quantity: number) => {
    if (quantity <= 0 || quantity > item.quantity) {
      toast({
        title: "Erreur",
        description: "Quantité invalide",
        variant: "destructive",
      })
      return
    }

    const refundAmount = (item.total / item.quantity) * quantity
    setReturnItems([
      ...returnItems.filter(ri => ri.saleItemId !== item.id),
      { saleItemId: item.id, quantity, refundAmount },
    ])
  }

  const handleCreateReturn = async () => {
    if (!selectedSale || returnItems.length === 0) {
      toast({
        title: "Erreur",
        description: "Sélectionnez une vente et des articles à retourner",
        variant: "destructive",
      })
      return
    }

    try {
      const totalRefund = returnItems.reduce((sum, item) => sum + item.refundAmount, 0)

      // Créer les mouvements de stock (entrées) pour chaque article retourné
      for (const returnItem of returnItems) {
        const saleItem = selectedSale.items.find(item => item.id === returnItem.saleItemId)
        if (saleItem) {
          const movement: CreateMovementData = {
            type: "in",
            productId: saleItem.productId,
            quantity: returnItem.quantity,
            unitPrice: saleItem.unitPrice,
            reason: `Retour client - Vente ${selectedSale.saleNumber}`,
            referenceNumber: `RET-${Date.now()}`,
            organizationId: selectedSale.organizationId,
          }
          await createMockMovement(movement)
        }
      }

      toast({
        title: "Succès",
        description: `Retour enregistré. Remboursement: ${formatCurrency(totalRefund)}`,
      })

      // Réinitialiser
      setSelectedSale(null)
      setReturnItems([])
      setReason("")
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer le retour",
        variant: "destructive",
      })
    }
  }

  const totalRefund = returnItems.reduce((sum, item) => sum + item.refundAmount, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Retours et remboursements</h1>
          <p className="text-muted-foreground">Gérez les retours clients</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sélectionner une vente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Vente</Label>
              <Select
                value={selectedSale?.id || ""}
                onValueChange={(value) => {
                  const sale = sales.find(s => s.id === value)
                  setSelectedSale(sale || null)
                  setReturnItems([])
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une vente" />
                </SelectTrigger>
                <SelectContent>
                  {sales.map(sale => (
                    <SelectItem key={sale.id} value={sale.id}>
                      {sale.saleNumber} - {formatCurrency(sale.total)} - {new Date(sale.createdAt).toLocaleDateString("fr-FR")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedSale && (
              <div className="space-y-2">
                <h3 className="font-medium">Articles de la vente</h3>
                {selectedSale.items.map(item => {
                  const returnItem = returnItems.find(ri => ri.saleItemId === item.id)
                  return (
                    <div key={item.id} className="border rounded p-3 space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">{item.productName}</span>
                        <span>{item.quantity} × {formatCurrency(item.unitPrice)}</span>
                      </div>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          min="0"
                          max={item.quantity}
                          placeholder="Quantité à retourner"
                          value={returnItem?.quantity || ""}
                          onChange={(e) => {
                            const qty = parseInt(e.target.value) || 0
                            if (qty > 0) {
                              addReturnItem(item, qty)
                            } else {
                              setReturnItems(returnItems.filter(ri => ri.saleItemId !== item.id))
                            }
                          }}
                        />
                        {returnItem && (
                          <span className="flex items-center text-sm text-muted-foreground">
                            Remboursement: {formatCurrency(returnItem.refundAmount)}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Résumé du retour</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Raison du retour</Label>
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Raison du retour..."
                rows={3}
              />
            </div>

            <div className="space-y-2 border-t pt-4">
              <div className="flex justify-between">
                <span>Articles retournés:</span>
                <span>{returnItems.length}</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>Total remboursement:</span>
                <span>{formatCurrency(totalRefund)}</span>
              </div>
            </div>

            <Button
              className="w-full"
              onClick={handleCreateReturn}
              disabled={!selectedSale || returnItems.length === 0}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Enregistrer le retour
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

