'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ArrowRightLeft, Package, Warehouse, Search, Plus } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { PermissionGate } from '@/components/permissions/permission-gate'
import { fetchMockTransfers, fetchMockProducts, fetchMockLocations, createMockTransfer, type CreateTransferData, fetchMockStockEntries, updateMockStockEntry, createMockMovement, type CreateMovementData } from '@/lib/mock-data'

type Product = {
  id: string
  name: string
  sku: string
  currentStock: number
}

type Location = {
  id: string
  name: string
  code: string
  type: string
}

type Transfer = {
  id: string
  productId: string
  fromLocationId: string
  toLocationId: string
  quantity: number
  reason: string | null
  notes: string | null
  referenceNumber: string | null
  createdAt: string
  product: {
    id: string
    name: string
    sku: string
  }
  fromLocation: {
    id: string
    name: string
    code: string
  }
  toLocation: {
    id: string
    name: string
    code: string
  }
  user: {
    id: string
    firstName: string | null
    lastName: string | null
  }
}

export default function TransfersPage() {
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const { toast } = useToast()

  // Form state
  const [formData, setFormData] = useState({
    productId: '',
    fromLocationId: '',
    toLocationId: '',
    quantity: '',
    reason: '',
    notes: '',
    referenceNumber: '',
    organizationId: 'default-org'
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setIsLoading(true)
      // TODO: Remplacer par des appels API réels
      // const [transfersRes, productsRes, locationsRes] = await Promise.all([
      //   fetch('/api/transfers'),
      //   fetch('/api/products'),
      //   fetch('/api/locations')
      // ])

      // Utilisation de données mock
      const [transfersData, productsData, locationsData] = await Promise.all([
        fetchMockTransfers(),
        fetchMockProducts(),
        fetchMockLocations(),
      ])

      // Convertir les données mock au format attendu
      setTransfers(transfersData.map(t => ({
        id: t.id,
        productId: t.productId,
        fromLocationId: locationsData.find(l => l.code === t.fromLocation.code)?.id || '',
        toLocationId: locationsData.find(l => l.code === t.toLocation.code)?.id || '',
        quantity: t.quantity,
        reason: t.reason || null,
        notes: t.notes || null,
        referenceNumber: null,
        createdAt: t.createdAt,
        product: t.product,
        fromLocation: t.fromLocation,
        toLocation: t.toLocation,
        user: t.user || { id: 'user-1', firstName: null, lastName: null },
      })))

      setProducts(productsData.map(p => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        currentStock: p.currentStock,
      })))

      setLocations(locationsData.map(l => ({
        id: l.id,
        name: l.name,
        code: l.code,
        type: l.type,
      })))
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateTransfer = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.fromLocationId === formData.toLocationId) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Les emplacements source et destination doivent être différents'
      })
      return
    }

    const quantity = parseInt(formData.quantity)
    if (quantity <= 0) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'La quantité doit être supérieure à 0'
      })
      return
    }

    // Valider disponibilité stock source
    const availableStock = getProductStockAtLocation(formData.productId, formData.fromLocationId)
    if (availableStock < quantity) {
      toast({
        variant: 'destructive',
        title: 'Stock insuffisant',
        description: `Stock disponible à l'emplacement source: ${availableStock} unités. Quantité demandée: ${quantity}`
      })
      return
    }

    try {
      // Créer le transfert
      const transferData: CreateTransferData = {
        productId: formData.productId,
        fromLocationId: formData.fromLocationId,
        toLocationId: formData.toLocationId,
        quantity,
        reason: formData.reason || undefined,
        notes: formData.notes || undefined,
        referenceNumber: formData.referenceNumber || undefined,
        organizationId: formData.organizationId,
      }

      await createMockTransfer(transferData)

      // Mettre à jour les stocks
      const fromStock = getProductStockAtLocation(formData.productId, formData.fromLocationId)
      const toStock = getProductStockAtLocation(formData.productId, formData.toLocationId)

      // Mise à jour stock source (déduction)
      await updateMockStockEntry(
        formData.productId,
        formData.fromLocationId,
        fromStock - quantity,
        formData.organizationId
      )

      // Mise à jour stock destination (ajout)
      await updateMockStockEntry(
        formData.productId,
        formData.toLocationId,
        toStock + quantity,
        formData.organizationId
      )

      // Créer mouvement sortie source
      const product = products.find(p => p.id === formData.productId)
      if (product) {
        const movementOut: CreateMovementData = {
          type: 'out',
          productId: formData.productId,
          quantity,
          unitPrice: product.purchasePrice || 0,
          reason: `Transfert vers ${locations.find(l => l.id === formData.toLocationId)?.name}`,
          referenceNumber: formData.referenceNumber || undefined,
          organizationId: formData.organizationId,
        }
        await createMockMovement(movementOut)

        // Créer mouvement entrée destination
        const movementIn: CreateMovementData = {
          type: 'in',
          productId: formData.productId,
          quantity,
          unitPrice: product.purchasePrice || 0,
          reason: `Transfert depuis ${locations.find(l => l.id === formData.fromLocationId)?.name}`,
          referenceNumber: formData.referenceNumber || undefined,
          organizationId: formData.organizationId,
        }
        await createMockMovement(movementIn)
      }

      setShowCreateDialog(false)
      setFormData({
        productId: '',
        fromLocationId: '',
        toLocationId: '',
        quantity: '',
        reason: '',
        notes: '',
        referenceNumber: '',
        organizationId: 'default-org'
      })
      fetchData()
      // Recharger les stock entries
      const entries = await fetchMockStockEntries()
      setStockEntries(entries)
      
      toast({
        title: 'Succès',
        description: 'Transfert créé avec succès et mouvements enregistrés'
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Impossible de créer le transfert'
      console.error('Error creating transfer:', error)
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: errorMessage
      })
    }
  }

  const [stockEntries, setStockEntries] = useState<any[]>([])

  useEffect(() => {
    const loadStockEntries = async () => {
      try {
        const entries = await fetchMockStockEntries()
        setStockEntries(entries)
      } catch (error) {
        console.error('Error loading stock entries:', error)
      }
    }
    loadStockEntries()
  }, [])

  const getProductStockAtLocation = (productId: string, locationId: string): number => {
    const entry = stockEntries.find(
      se => se.productId === productId && se.locationId === locationId
    )
    return entry ? entry.quantity : 0
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Transferts de Stock</h1>
          <p className="text-muted-foreground mt-1">Déplacez vos articles entre différents emplacements</p>
        </div>
        <PermissionGate
          permission="movements:write"
          organizationId={formData.organizationId || null}
        >
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nouveau transfert
              </Button>
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer un transfert</DialogTitle>
              <DialogDescription>
                Transférez des articles d'un emplacement à un autre
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateTransfer}>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="product">Produit</Label>
                  <Select
                    value={formData.productId}
                    onValueChange={(value) => {
                      setSelectedProduct(products.find(p => p.id === value) || null)
                      setFormData({ ...formData, productId: value })
                    }}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un produit" />
                    </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name} ({product.sku}) - Stock total: {product.currentStock}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedProduct && formData.fromLocationId && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Stock disponible à l'emplacement source: {getProductStockAtLocation(selectedProduct.id, formData.fromLocationId)} unités
                  </p>
                )}
              </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fromLocation">De l'emplacement</Label>
                    <Select
                      value={formData.fromLocationId}
                      onValueChange={(value) => setFormData({ ...formData, fromLocationId: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Source" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations
                          .filter(loc => loc.id !== formData.toLocationId)
                          .map((location) => (
                            <SelectItem key={location.id} value={location.id}>
                              {location.name} ({location.code})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="toLocation">Vers l'emplacement</Label>
                    <Select
                      value={formData.toLocationId}
                      onValueChange={(value) => setFormData({ ...formData, toLocationId: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Destination" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations
                          .filter(loc => loc.id !== formData.fromLocationId)
                          .map((location) => (
                            <SelectItem key={location.id} value={location.id}>
                              {location.name} ({location.code})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="quantity">Quantité</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    placeholder="Quantité à transférer"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="referenceNumber">Numéro de référence</Label>
                  <Input
                    id="referenceNumber"
                    value={formData.referenceNumber}
                    onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                    placeholder="TRF-2026-001"
                  />
                </div>

                <div>
                  <Label htmlFor="reason">Raison</Label>
                  <Input
                    id="reason"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Réapprovisionnement, réorganisation..."
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Notes supplémentaires..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Annuler
                </Button>
                <Button type="submit">
                  <ArrowRightLeft className="w-4 h-4 mr-2" />
                  Effectuer le transfert
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        </PermissionGate>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historique des transferts</CardTitle>
          <CardDescription>Consultez tous vos transferts de stock</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : transfers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <ArrowRightLeft className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucun transfert trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Produit</TableHead>
                    <TableHead>De</TableHead>
                    <TableHead>Vers</TableHead>
                    <TableHead>Quantité</TableHead>
                    <TableHead>Raison</TableHead>
                    <TableHead>Par</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transfers.map((transfer) => (
                    <TableRow key={transfer.id}>
                      <TableCell>{new Date(transfer.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{transfer.product.name}</div>
                          <div className="text-sm text-muted-foreground">{transfer.product.sku}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Warehouse className="w-4 h-4 text-muted-foreground" />
                          <span>{transfer.fromLocation.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Warehouse className="w-4 h-4 text-muted-foreground" />
                          <span>{transfer.toLocation.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{transfer.quantity}</TableCell>
                      <TableCell>{transfer.reason || '-'}</TableCell>
                      <TableCell>
                        {transfer.user.firstName} {transfer.user.lastName}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
