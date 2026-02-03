'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Search, Edit, Trash2, CheckCircle2, Clock, FileText, Package } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { PermissionGate } from '@/components/permissions/permission-gate'
import { 
  fetchMockInventories, 
  createMockInventory, 
  getMockInventory, 
  updateMockInventory, 
  deleteMockInventory,
  type MockInventoryWithItems,
  type MockInventoryItem as MockInventoryItemType,
  type CreateInventoryData,
  fetchMockProducts,
  fetchMockLocations,
  updateMockStockEntry,
  createMockMovement,
  type CreateMovementData,
} from '@/lib/mock-data'
import { BarcodeScannerButton } from '@/components/products/barcode-scanner'

type Inventory = {
  id: string
  name: string
  status: string
  inventoryDate: string
  completedAt: string | null
  notes: string | null
  createdAt: string
  _count: {
    items: number
  }
  createdBy: {
    id: string
    firstName: string | null
    lastName: string | null
  }
}

type InventoryItem = {
  id: string
  productId: string
  locationId: string | null
  expectedQuantity: number
  countedQuantity: number
  difference: number
  notes: string | null
  product: {
    id: string
    name: string
    sku: string
    currentStock: number
  }
  location: {
    id: string
    name: string
    code: string
  } | null
}

export default function InventoriesPage() {
  const [inventories, setInventories] = useState<Inventory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [selectedInventory, setSelectedInventory] = useState<Inventory | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const { toast } = useToast()

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    inventoryDate: new Date().toISOString().split('T')[0],
    notes: '',
    organizationId: ''
  })

  useEffect(() => {
    fetchInventories()
  }, [])

  const fetchInventories = async () => {
    try {
      setIsLoading(true)
      // TODO: Remplacer par un appel API réel
      // const response = await fetch('/api/inventories')
      // if (response.ok) {
      //   const data = await response.json()
      //   setInventories(data)
      // }

      // Utilisation de données mock
      const data = await fetchMockInventories()
      setInventories(data.map(inv => ({
        id: inv.id,
        name: inv.name,
        status: inv.status,
        inventoryDate: inv.inventoryDate,
        completedAt: inv.completedAt || null,
        notes: inv.notes || null,
        createdAt: inv.inventoryDate,
        _count: inv._count,
        createdBy: {
          id: 'user-1',
          firstName: inv.createdBy.firstName || null,
          lastName: inv.createdBy.lastName || null,
        },
      })))
    } catch (error) {
      console.error('Error fetching inventories:', error)
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Impossible de charger les inventaires'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateInventory = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch('/api/inventories', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     ...formData,
      //     organizationId: 'default-org'
      //   })
      // })

      // Utilisation de données mock
      const inventoryData: CreateInventoryData = {
        name: formData.name,
        inventoryDate: formData.inventoryDate,
        notes: formData.notes || undefined,
        organizationId: formData.organizationId || 'default-org',
      }

      await createMockInventory(inventoryData)

      setShowCreateDialog(false)
      setFormData({ name: '', inventoryDate: new Date().toISOString().split('T')[0], notes: '', organizationId: '' })
      fetchInventories()
      toast({
        title: 'Succès',
        description: 'Inventaire créé avec succès'
      })
    } catch (error) {
      console.error('Error creating inventory:', error)
      const errorMessage = error instanceof Error ? error.message : 'Impossible de créer l\'inventaire'
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: errorMessage
      })
    }
  }

  const handleDeleteInventory = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet inventaire ?')) return

    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/inventories/${id}`, {
      //   method: 'DELETE'
      // })

      // Utilisation de données mock
      await deleteMockInventory(id)

      fetchInventories()
      toast({
        title: 'Succès',
        description: 'Inventaire supprimé avec succès'
      })
    } catch (error) {
      console.error('Error deleting inventory:', error)
      const errorMessage = error instanceof Error ? error.message : 'Impossible de supprimer l\'inventaire'
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: errorMessage
      })
    }
  }

  const handleOpenEdit = async (id: string) => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/inventories/${id}`)
      // if (response.ok) {
      //   const data = await response.json()
      //   setSelectedInventory(data)
      //   setShowEditDialog(true)
      // }

      // Utilisation de données mock
      const data: MockInventoryWithItems = await getMockInventory(id)
      setSelectedInventory({
        id: data.id,
        name: data.name,
        status: data.status,
        inventoryDate: data.inventoryDate,
        completedAt: data.completedAt || null,
        notes: data.notes || null,
        createdAt: data.createdAt,
        _count: data._count,
        createdBy: {
          id: 'user-1',
          firstName: data.createdBy.firstName || null,
          lastName: data.createdBy.lastName || null,
        },
        items: data.items,
      } as any)
      setShowEditDialog(true)
    } catch (error) {
      console.error('Error fetching inventory:', error)
    }
  }

  const handleUpdateInventoryItem = async (itemId: string, countedQuantity: number, notes?: string) => {
    if (!selectedInventory) return

    const updatedItems = selectedInventory.items.map((item: InventoryItem) =>
      item.id === itemId
        ? { ...item, countedQuantity, difference: countedQuantity - item.expectedQuantity, notes: notes || null }
        : item
    )

    setSelectedInventory({ ...selectedInventory, items: updatedItems })

    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/inventories/${selectedInventory.id}`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     ...selectedInventory,
      //     items: updatedItems
      //   })
      // })

      // Utilisation de données mock
      await updateMockInventory(selectedInventory.id, {
        items: updatedItems as any,
      })

      toast({
        title: 'Succès',
        description: 'Article mis à jour'
      })
    } catch (error) {
      console.error('Error updating inventory item:', error)
    }
  }

  const handleCompleteInventory = async () => {
    if (!selectedInventory) return

    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/inventories/${selectedInventory.id}`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     ...selectedInventory,
      //     status: 'completed'
      //   })
      // })

      // Utilisation de données mock
      await updateMockInventory(selectedInventory.id, {
        status: 'completed',
      })

      setShowEditDialog(false)
      fetchInventories()
      toast({
        title: 'Succès',
        description: 'Inventaire complété avec succès'
      })
    } catch (error) {
      console.error('Error completing inventory:', error)
      const errorMessage = error instanceof Error ? error.message : 'Impossible de compléter l\'inventaire'
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: errorMessage
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary"><FileText className="w-3 h-3 mr-1" /> Brouillon</Badge>
      case 'in_progress':
        return <Badge variant="default"><Clock className="w-3 h-3 mr-1" /> En cours</Badge>
      case 'completed':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" /> Terminé</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const filteredInventories = inventories.filter(inv => {
    const matchesSearch = inv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (inv.notes?.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Inventaires</h1>
          <p className="text-muted-foreground mt-1">Gérez vos inventaires et contrôles de stock</p>
        </div>
        <PermissionGate
          permission="products:write"
          organizationId={formData.organizationId || null}
        >
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nouvel inventaire
              </Button>
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer un inventaire</DialogTitle>
              <DialogDescription>
                Créez un nouvel inventaire avec tous les produits de votre organisation
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateInventory}>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Nom de l'inventaire</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Inventaire mensuel - Janvier 2026"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="inventoryDate">Date de l'inventaire</Label>
                  <Input
                    id="inventoryDate"
                    type="date"
                    value={formData.inventoryDate}
                    onChange={(e) => setFormData({ ...formData, inventoryDate: e.target.value })}
                    required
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
                <Button type="submit">Créer l'inventaire</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        </PermissionGate>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-2 items-center w-full sm:w-auto">
              <Search className="w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un inventaire..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-xs"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="draft">Brouillon</SelectItem>
                <SelectItem value="in_progress">En cours</SelectItem>
                <SelectItem value="completed">Terminé</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Chargement...</div>
          ) : filteredInventories.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucun inventaire trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Articles</TableHead>
                    <TableHead>Créé par</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInventories.map((inventory) => (
                    <TableRow key={inventory.id}>
                      <TableCell className="font-medium">{inventory.name}</TableCell>
                      <TableCell>{getStatusBadge(inventory.status)}</TableCell>
                      <TableCell>{new Date(inventory.inventoryDate).toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell>{inventory._count.items} articles</TableCell>
                      <TableCell>
                        {inventory.createdBy.firstName} {inventory.createdBy.lastName}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEdit(inventory.id)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteInventory(inventory.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Inventory Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifier l'inventaire</DialogTitle>
            <DialogDescription>
              {selectedInventory?.name}
            </DialogDescription>
          </DialogHeader>
          {selectedInventory && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-medium">Articles de l'inventaire</h3>
                {selectedInventory.status !== 'completed' && (
                  <BarcodeScannerButton onScan={handleBarcodeScan} />
                )}
              </div>
              <div className="max-h-96 overflow-y-auto border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produit</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Attendu</TableHead>
                      <TableHead>Compté</TableHead>
                      <TableHead>Différence</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedInventory.items.map((item: InventoryItem) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.product.name}</TableCell>
                        <TableCell>{item.product.sku}</TableCell>
                        <TableCell>{item.expectedQuantity}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.countedQuantity}
                            onChange={(e) => handleUpdateInventoryItem(item.id, parseInt(e.target.value) || 0)}
                            className="w-20"
                            disabled={selectedInventory.status === 'completed'}
                          />
                        </TableCell>
                        <TableCell>
                          <Badge variant={item.difference === 0 ? "outline" : item.difference > 0 ? "default" : "destructive"}>
                            {item.difference > 0 ? '+' : ''}{item.difference}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="Notes..."
                            value={item.notes || ''}
                            onChange={(e) => handleUpdateInventoryItem(item.id, item.countedQuantity, e.target.value)}
                            className="w-32"
                            disabled={selectedInventory.status === 'completed'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                  Fermer
                </Button>
                {selectedInventory.status !== 'completed' && (
                  <Button onClick={handleCompleteInventory}>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Compléter l'inventaire
                  </Button>
                )}
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
