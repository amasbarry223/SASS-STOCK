"use client"

import { useEffect, useState, useMemo } from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/ui/data-table"
import { DataTableColumnHeader } from "@/components/ui/data-table-column-header"
import { fetchMockSales, type MockSale } from "@/lib/mock-data"
import { Receipt, Download, Eye, Printer, Edit, Trash2 } from "lucide-react"
import { PermissionGate } from "@/components/permissions/permission-gate"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { InvoiceReceipt } from "@/components/sales/invoice-receipt"

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value)
}

export default function SalesPage() {
  const [sales, setSales] = useState<MockSale[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSale, setSelectedSale] = useState<MockSale | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; sale: MockSale | null }>({ open: false, sale: null })
  const { toast } = useToast()

  const columns: ColumnDef<MockSale>[] = useMemo(
    () => [
      {
        accessorKey: "saleNumber",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="N° Vente" />
        ),
        cell: ({ row }) => (
          <div className="font-medium">{row.original.saleNumber}</div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Date" />
        ),
        cell: ({ row }) => {
          const date = new Date(row.original.createdAt)
          return date.toLocaleDateString("fr-FR")
        },
      },
      {
        accessorKey: "customer",
        header: "Client",
        cell: ({ row }) => {
          const customer = row.original.customer
          return customer
            ? `${customer.firstName} ${customer.lastName}`
            : "Client anonyme"
        },
      },
      {
        accessorKey: "total",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Montant" />
        ),
        cell: ({ row }) => (
          <div className="text-right font-medium">
            {formatCurrency(row.original.total)}
          </div>
        ),
      },
      {
        accessorKey: "paymentMethod",
        header: "Paiement",
        cell: ({ row }) => {
          const methods: Record<string, string> = {
            cash: "Espèces",
            card: "Carte",
            mobile_money: "Mobile Money",
            transfer: "Virement",
          }
          return methods[row.original.paymentMethod] || row.original.paymentMethod
        },
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const sale = row.original
          return (
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSelectedSale(sale)
                  setIsDetailDialogOpen(true)
                }}
                aria-label={`Voir détails ${sale.saleNumber}`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
              </Button>
              <PermissionGate
                permission="sales:write"
                organizationId={sale.organizationId}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    // Pour l'instant, on peut rediriger vers une page d'édition ou ouvrir une modale
                    toast({
                      title: "Information",
                      description: "La modification des ventes sera disponible prochainement",
                    })
                  }}
                  aria-label={`Modifier ${sale.saleNumber}`}
                >
                  <Edit className="h-4 w-4" aria-hidden="true" />
                </Button>
              </PermissionGate>
              <PermissionGate
                permission="sales:delete"
                organizationId={sale.organizationId}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDeleteConfirm({ open: true, sale })}
                  aria-label={`Supprimer ${sale.saleNumber}`}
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

  const loadSales = async () => {
    setLoading(true)
    try {
      const data = await fetchMockSales()
      setSales(data)
    } catch (error) {
      console.error("Error fetching sales:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSales()
  }, [])

  const handleDeleteSale = async () => {
    if (!deleteConfirm.sale) return

    try {
      const sales = await fetchMockSales()
      const filtered = sales.filter(s => s.id !== deleteConfirm.sale!.id)
      localStorage.setItem('mockSales', JSON.stringify(filtered))
      await loadSales()
      setDeleteConfirm({ open: false, sale: null })
      toast({
        title: "Succès",
        description: "Vente supprimée avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la vente",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>
  }

  const totalSales = sales.reduce((sum, s) => sum + s.total, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Ventes</h1>
          <p className="text-muted-foreground">Historique des ventes</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total ventes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sales.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Chiffre d'affaires
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalSales)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historique des ventes</CardTitle>
          <CardDescription>Toutes les ventes enregistrées</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable data={sales} columns={columns} />
        </CardContent>
      </Card>

      {/* Dialog détails vente */}
      {selectedSale && (
        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Détails de la vente</DialogTitle>
              <DialogDescription>
                {selectedSale.saleNumber} - {new Date(selectedSale.createdAt).toLocaleDateString("fr-FR")}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Client</p>
                  <p className="font-medium">
                    {selectedSale.customer
                      ? `${selectedSale.customer.firstName} ${selectedSale.customer.lastName}`
                      : "Client anonyme"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Mode de paiement</p>
                  <p className="font-medium">
                    {selectedSale.paymentMethod === "cash" ? "Espèces" :
                     selectedSale.paymentMethod === "card" ? "Carte" :
                     selectedSale.paymentMethod === "mobile_money" ? "Mobile Money" :
                     "Virement"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Articles</p>
                <div className="border rounded-lg divide-y">
                  {selectedSale.items.map(item => (
                    <div key={item.id} className="p-3 flex justify-between">
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} × {formatCurrency(item.unitPrice)}
                        </p>
                      </div>
                      <p className="font-medium">{formatCurrency(item.total)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Sous-total</span>
                  <span>{formatCurrency(selectedSale.subtotal)}</span>
                </div>
                {selectedSale.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Remise</span>
                    <span>-{formatCurrency(selectedSale.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>TVA (20%)</span>
                  <span>{formatCurrency(selectedSale.tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(selectedSale.total)}</span>
                </div>
              </div>

              <InvoiceReceipt sale={selectedSale} type="receipt" />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog confirmation suppression */}
      <ConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, sale: null })}
        title="Supprimer la vente"
        description={
          deleteConfirm.sale
            ? `Êtes-vous sûr de vouloir supprimer la vente ${deleteConfirm.sale.saleNumber} ? Cette action est irréversible.`
            : ""
        }
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="destructive"
        onConfirm={handleDeleteSale}
      />
    </div>
  )
}

