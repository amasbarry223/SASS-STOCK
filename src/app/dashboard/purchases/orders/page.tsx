"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Plus, Package, Clock, CheckCircle2, Eye, Truck, Edit, Trash2 } from "lucide-react"
import { fetchMockPurchaseOrders, createMockPurchaseOrder, updateMockPurchaseOrder, type MockPurchaseOrder } from "@/lib/mock-data"
import { PermissionGate } from "@/components/permissions/permission-gate"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { PurchaseOrderForm } from "@/components/purchases/purchase-order-form"
import { GoodsReceipt } from "@/components/purchases/goods-receipt"
import { useToast } from "@/hooks/use-toast"
import { DataTable } from "@/components/ui/data-table"
import { ColumnDef } from "@tanstack/react-table"

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value)
}

export default function PurchaseOrdersPage() {
  const [orders, setOrders] = useState<MockPurchaseOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<MockPurchaseOrder | null>(null)
  const [editingOrder, setEditingOrder] = useState<MockPurchaseOrder | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; order: MockPurchaseOrder | null }>({ open: false, order: null })
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  const columns: ColumnDef<MockPurchaseOrder>[] = [
    {
      accessorKey: "orderNumber",
      header: "N° Commande",
      cell: ({ row }) => (
        <div className="font-medium">{row.original.orderNumber}</div>
      ),
    },
    {
      accessorKey: "supplier",
      header: "Fournisseur",
      cell: ({ row }) => row.original.supplier?.name || "-",
    },
    {
      accessorKey: "total",
      header: "Montant",
      cell: ({ row }) => formatCurrency(row.original.total),
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => {
        const status = row.original.status
        const statusLabels: Record<string, string> = {
          draft: "Brouillon",
          sent: "Envoyée",
          confirmed: "Confirmée",
          received: "Reçue",
          cancelled: "Annulée",
        }
        return (
          <span className={`px-2 py-1 rounded text-xs ${
            status === 'received' ? 'bg-green-100 text-green-700' :
            status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
            status === 'sent' ? 'bg-yellow-100 text-yellow-700' :
            'bg-gray-100 text-gray-700'
          }`}>
            {statusLabels[status] || status}
          </span>
        )
      },
    },
    {
      accessorKey: "expectedDeliveryDate",
      header: "Livraison prévue",
      cell: ({ row }) => {
        if (!row.original.expectedDeliveryDate) return "-"
        return new Date(row.original.expectedDeliveryDate).toLocaleDateString("fr-FR")
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const order = row.original
        return (
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedOrder(order)
                // Ouvrir dialog détails (à implémenter si nécessaire)
                toast({
                  title: "Détails",
                  description: `Bon de commande ${order.orderNumber}`,
                })
              }}
              aria-label={`Voir détails ${order.orderNumber}`}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
            </Button>
            {order.status === 'confirmed' && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSelectedOrder(order)
                  setIsReceiptDialogOpen(true)
                }}
                aria-label={`Réception ${order.orderNumber}`}
              >
                <Truck className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
            <PermissionGate
              permission="purchases:write"
              organizationId={order.organizationId}
            >
              {order.status !== 'received' && order.status !== 'cancelled' && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setEditingOrder(order)
                    setIsEditDialogOpen(true)
                  }}
                  aria-label={`Modifier ${order.orderNumber}`}
                >
                  <Edit className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </PermissionGate>
            <PermissionGate
              permission="purchases:delete"
              organizationId={order.organizationId}
            >
              {order.status !== 'received' && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDeleteConfirm({ open: true, order })}
                  aria-label={`Supprimer ${order.orderNumber}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                </Button>
              )}
            </PermissionGate>
          </div>
        )
      },
    },
  ]

  const loadOrders = async () => {
    setLoading(true)
    try {
      const data = await fetchMockPurchaseOrders()
      setOrders(data)
    } catch (error) {
      console.error("Error fetching purchase orders:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateOrder = async (data: {
    supplierId: string
    items: any[]
    expectedDeliveryDate?: string
    notes?: string
    organizationId: string
  }) => {
    setSaving(true)
    try {
      await createMockPurchaseOrder(data)
      setIsCreateDialogOpen(false)
      await loadOrders()
      toast({
        title: "Succès",
        description: "Bon de commande créé avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de créer le bon de commande",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateOrder = async (data: {
    supplierId: string
    items: any[]
    expectedDeliveryDate?: string
    notes?: string
    organizationId: string
  }) => {
    if (!editingOrder) return

    setSaving(true)
    try {
      await updateMockPurchaseOrder(editingOrder.id, data)
      setIsEditDialogOpen(false)
      setEditingOrder(null)
      await loadOrders()
      toast({
        title: "Succès",
        description: "Bon de commande mis à jour avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le bon de commande",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteOrder = async () => {
    if (!deleteConfirm.order) return

    try {
      const orders = await fetchMockPurchaseOrders()
      const filtered = orders.filter(o => o.id !== deleteConfirm.order!.id)
      localStorage.setItem('mockPurchaseOrders', JSON.stringify(filtered))
      await loadOrders()
      setDeleteConfirm({ open: false, order: null })
      toast({
        title: "Succès",
        description: "Bon de commande supprimé avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le bon de commande",
        variant: "destructive",
      })
    }
  }

  const handleReceiptComplete = async () => {
    setIsReceiptDialogOpen(false)
    setSelectedOrder(null)
    const updatedOrders = await fetchMockPurchaseOrders()
    setOrders(updatedOrders)
  }

  useEffect(() => {
    loadOrders()
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>
  }

  const statusCounts = {
    draft: orders.filter(o => o.status === 'draft').length,
    sent: orders.filter(o => o.status === 'sent').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    received: orders.filter(o => o.status === 'received').length,
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Bons de commande</h1>
          <p className="text-muted-foreground">Gestion des commandes fournisseurs</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nouveau bon de commande
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Brouillons
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.draft}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Envoyées
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.sent}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Confirmées
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.confirmed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Reçues
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.received}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des bons de commande</CardTitle>
          <CardDescription>Tous les bons de commande</CardDescription>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucun bon de commande</p>
            </div>
          ) : (
            <DataTable data={orders} columns={columns} />
          )}
        </CardContent>
      </Card>

      {/* Dialog création bon de commande */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nouveau bon de commande</DialogTitle>
            <DialogDescription>
              Créez un nouveau bon de commande pour un fournisseur
            </DialogDescription>
          </DialogHeader>
          <PurchaseOrderForm
            onSubmit={handleCreateOrder}
            onCancel={() => setIsCreateDialogOpen(false)}
            saving={saving}
            organizationId="org-1"
          />
        </DialogContent>
      </Dialog>

      {/* Dialog modification bon de commande */}
      {editingOrder && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Modifier le bon de commande</DialogTitle>
              <DialogDescription>
                Modifiez les détails du bon de commande {editingOrder.orderNumber}
              </DialogDescription>
            </DialogHeader>
            <PurchaseOrderForm
              onSubmit={handleUpdateOrder}
              onCancel={() => {
                setIsEditDialogOpen(false)
                setEditingOrder(null)
              }}
              saving={saving}
              organizationId={editingOrder.organizationId}
              initialData={{
                supplierId: editingOrder.supplierId,
                items: editingOrder.items.map(item => ({
                  id: item.id,
                  productId: item.productId,
                  productName: item.productName,
                  productSku: item.productSku,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                  total: item.total,
                })),
                expectedDeliveryDate: editingOrder.expectedDeliveryDate,
                notes: editingOrder.notes,
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog réception marchandises */}
      {selectedOrder && (
        <Dialog open={isReceiptDialogOpen} onOpenChange={setIsReceiptDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Réception de marchandises</DialogTitle>
              <DialogDescription>
                Contrôle de conformité et réception pour {selectedOrder.orderNumber}
              </DialogDescription>
            </DialogHeader>
            <GoodsReceipt
              purchaseOrder={selectedOrder}
              onComplete={handleReceiptComplete}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog confirmation suppression */}
      <ConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, order: null })}
        title="Supprimer le bon de commande"
        description={
          deleteConfirm.order
            ? `Êtes-vous sûr de vouloir supprimer le bon de commande ${deleteConfirm.order.orderNumber} ? Cette action est irréversible.`
            : ""
        }
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="destructive"
        onConfirm={handleDeleteOrder}
      />
    </div>
  )
}

