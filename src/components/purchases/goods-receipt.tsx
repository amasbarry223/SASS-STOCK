"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react"
import { MockPurchaseOrder, PurchaseOrderItem } from "@/lib/mock-data"
import { createMockMovement, type CreateMovementData } from "@/lib/mock-data"
import { useToast } from "@/hooks/use-toast"

interface GoodsReceiptProps {
  purchaseOrder: MockPurchaseOrder
  onComplete: () => void
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value)
}

export function GoodsReceipt({ purchaseOrder, onComplete }: GoodsReceiptProps) {
  const [receivedItems, setReceivedItems] = useState<Map<string, number>>(
    new Map(purchaseOrder.items.map(item => [item.id, item.receivedQuantity || 0]))
  )
  const [conformity, setConformity] = useState<Map<string, boolean>>(
    new Map(purchaseOrder.items.map(item => [item.id, true]))
  )
  const { toast } = useToast()

  const updateReceivedQuantity = (itemId: string, quantity: number) => {
    const item = purchaseOrder.items.find(i => i.id === itemId)
    if (item && quantity >= 0 && quantity <= item.quantity) {
      setReceivedItems(new Map(receivedItems.set(itemId, quantity)))
    }
  }

  const toggleConformity = (itemId: string) => {
    setConformity(new Map(conformity.set(itemId, !conformity.get(itemId))))
  }

  const handleReceive = async () => {
    try {
      // Créer les mouvements de stock pour les articles reçus
      for (const item of purchaseOrder.items) {
        const receivedQty = receivedItems.get(item.id) || 0
        const isConform = conformity.get(item.id) !== false

        if (receivedQty > 0 && isConform) {
          const movement: CreateMovementData = {
            type: "in",
            productId: item.productId,
            quantity: receivedQty,
            unitPrice: item.unitPrice,
            reason: `Réception commande ${purchaseOrder.orderNumber}`,
            referenceNumber: purchaseOrder.orderNumber,
            organizationId: purchaseOrder.organizationId,
          }
          await createMockMovement(movement)
        }
      }

      toast({
        title: "Succès",
        description: "Marchandises réceptionnées et stocks mis à jour",
      })

      onComplete()
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de réceptionner les marchandises",
        variant: "destructive",
      })
    }
  }

  const allConform = Array.from(conformity.values()).every(v => v)
  const totalReceived = Array.from(receivedItems.values()).reduce((sum, qty) => sum + qty, 0)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Contrôle de conformité</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {purchaseOrder.items.map(item => {
            const receivedQty = receivedItems.get(item.id) || 0
            const isConform = conformity.get(item.id) !== false
            const difference = receivedQty - item.quantity

            return (
              <div key={item.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{item.productName}</h4>
                    <p className="text-sm text-muted-foreground">SKU: {item.productSku}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isConform ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive" />
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleConformity(item.id)}
                    >
                      {isConform ? "Conforme" : "Non conforme"}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Quantité commandée</Label>
                    <div className="text-lg font-medium">{item.quantity}</div>
                  </div>
                  <div>
                    <Label>Quantité reçue</Label>
                    <Input
                      type="number"
                      min="0"
                      max={item.quantity * 1.1} // Permettre légèrement plus
                      value={receivedQty}
                      onChange={(e) => updateReceivedQuantity(item.id, parseInt(e.target.value) || 0)}
                      disabled={!isConform}
                    />
                  </div>
                  <div>
                    <Label>Écart</Label>
                    <div className={`text-lg font-medium ${difference !== 0 ? "text-yellow-600" : ""}`}>
                      {difference > 0 ? "+" : ""}{difference}
                    </div>
                  </div>
                </div>

                {difference !== 0 && (
                  <div className="flex items-center gap-2 text-sm text-yellow-600">
                    <AlertTriangle className="h-4 w-4" />
                    <span>
                      {difference > 0
                        ? `Quantité reçue supérieure à la commande`
                        : `Quantité reçue inférieure à la commande`}
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onComplete}>
          Annuler
        </Button>
        <Button
          onClick={handleReceive}
          disabled={!allConform || totalReceived === 0}
        >
          Réceptionner les marchandises
        </Button>
      </div>
    </div>
  )
}

