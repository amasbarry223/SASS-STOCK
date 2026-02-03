"use client"

import { useEffect, useState, useMemo } from "react"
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
  Edit,
  Trash2,
  Truck,
  Phone,
  Mail,
  MapPin,
  Star,
  Package,
  History,
} from "lucide-react"
import { PermissionGate } from "@/components/permissions/permission-gate"
import { useToast } from "@/hooks/use-toast"
import { fetchMockSuppliers, mockSuppliers, fetchMockPurchaseOrders, type MockPurchaseOrder } from "@/lib/mock-data"
import { useRouter } from "next/navigation"

interface Supplier {
  id: string
  name: string
  contactPerson?: string
  email?: string
  phone?: string
  address?: string
  city?: string
  postalCode?: string
  country?: string
  notes?: string
  rating: number
  organizationId: string
  _count: {
    products: number
  }
}

interface Organization {
  id: string
  name: string
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  const [saving, setSaving] = useState(false)
  const [supplierOrders, setSupplierOrders] = useState<Map<string, MockPurchaseOrder[]>>(new Map())
  const router = useRouter()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "France",
    notes: "",
    rating: 0,
    organizationId: "",
  })

  const fetchSuppliers = async (organizationId: string) => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/suppliers?organizationId=${organizationId}`)
      // const data = await response.json()
      
      // Utilisation de données mock
      const mockData = await fetchMockSuppliers()
      setSuppliers(mockData as Supplier[])
    } catch (error) {
      console.error("Error fetching suppliers:", error)
    }
  }

  const fetchOrganizations = async () => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch("/api/organizations")
      // const data = await response.json()
      
      // Utilisation de données mock
      setOrganizations([{ id: "org-1", name: "Organisation Demo" }])
      const firstOrgId = "org-1"
      if (!formData.organizationId) {
        setFormData(prev => ({ ...prev, organizationId: firstOrgId }))
        // Load suppliers for the first organization
        await fetchSuppliers(firstOrgId)
      }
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
      // Load organizations first, then suppliers
      await fetchOrganizations()
      setLoading(false)
    }
    loadData()
  }, [])

  const openCreateDialog = () => {
    setEditingSupplier(null)
    setFormData({
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
      country: "France",
      notes: "",
      rating: 0,
      organizationId: organizations[0]?.id || "",
    })
    setIsDialogOpen(true)
  }

  const openEditDialog = (supplier: Supplier) => {
    setEditingSupplier(supplier)
    setFormData({
      name: supplier.name,
      contactPerson: supplier.contactPerson || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      city: supplier.city || "",
      postalCode: supplier.postalCode || "",
      country: supplier.country || "France",
      notes: supplier.notes || "",
      rating: supplier.rating,
      organizationId: supplier.organizationId,
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.name || !formData.organizationId) {
      toast({
        title: "Champs requis",
        description: "Le nom et l'organisation sont obligatoires",
        variant: "destructive",
      })
      return
    }

    setSaving(true)
    try {
      const url = editingSupplier
        ? `/api/suppliers/${editingSupplier.id}`
        : "/api/suppliers"

      const response = await fetch(url, {
        method: editingSupplier ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const contentType = response.headers.get("content-type")
        let errorMessage = "Erreur lors de la sauvegarde"
        if (contentType && contentType.includes("application/json")) {
          try {
            const error = await response.json()
            errorMessage = error.error || errorMessage
          } catch {
            // Ignore JSON parsing errors
          }
        }
        toast({
          title: "Erreur",
          description: errorMessage,
          variant: "destructive",
        })
        setSaving(false)
        return
      }

      if (formData.organizationId) {
        await fetchSuppliers(formData.organizationId)
      }
      setIsDialogOpen(false)
      toast({
        title: "Succès",
        description: editingSupplier ? "Fournisseur mis à jour avec succès" : "Fournisseur créé avec succès",
      })
    } catch (error) {
      console.error("Error saving supplier:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la sauvegarde",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le fournisseur "${name}" ?`)) {
      return
    }

    try {
      const response = await fetch(`/api/suppliers/${id}`, {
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

      if (formData.organizationId) {
        await fetchSuppliers(formData.organizationId)
      }
      toast({
        title: "Succès",
        description: "Fournisseur supprimé avec succès",
      })
    } catch (error) {
      console.error("Error deleting supplier:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression",
        variant: "destructive",
      })
    }
  }

  // Colonnes pour DataTable
  const columns: ColumnDef<Supplier>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Nom" />
        ),
        cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
      },
      {
        accessorKey: "contactPerson",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Contact" />
        ),
        cell: ({ row }) => <div>{row.original.contactPerson || "-"}</div>,
      },
      {
        accessorKey: "email",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: ({ row }) => <div>{row.original.email || "-"}</div>,
      },
      {
        accessorKey: "phone",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Téléphone" />
        ),
        cell: ({ row }) => <div>{row.original.phone || "-"}</div>,
      },
      {
        accessorKey: "rating",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Note" />
        ),
        cell: ({ row }) => {
          const rating = row.original.rating
          return (
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                  }`}
                />
              ))}
              <span className="text-sm ml-1">({rating.toFixed(1)})</span>
            </div>
          )
        },
      },
      {
        id: "orders",
        header: "Commandes",
        cell: ({ row }) => {
          const count = getSupplierOrderCount(row.original.id)
          return (
            <div className="flex items-center gap-1">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span>{count}</span>
            </div>
          )
        },
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const supplier = row.original
          return (
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => viewSupplierHistory(supplier.id)}
                aria-label={`Voir historique ${supplier.name}`}
                title={`${getSupplierOrderCount(supplier.id)} commande(s)`}
              >
                <History className="h-4 w-4" aria-hidden="true" />
              </Button>
              <PermissionGate
                permission="suppliers:write"
                organizationId={supplier.organizationId}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEditDialog(supplier)}
                  aria-label={`Modifier ${supplier.name}`}
                >
                  <Edit className="h-4 w-4" aria-hidden="true" />
                </Button>
              </PermissionGate>
              <PermissionGate
                permission="suppliers:delete"
                organizationId={supplier.organizationId}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(supplier.id, supplier.name)}
                  aria-label={`Supprimer ${supplier.name}`}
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

  if (loading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Fournisseurs</h1>
          <p className="text-muted-foreground">Gérez vos fournisseurs et contacts</p>
        </div>
        <PermissionGate
          permission="suppliers:write"
          organizationId={formData.organizationId || suppliers[0]?.organizationId || null}
        >
          <Button onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Nouveau fournisseur
          </Button>
        </PermissionGate>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total fournisseurs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{suppliers.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Produits associés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {suppliers.reduce((sum, s) => sum + (s._count?.products || 0), 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Note moyenne</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {suppliers.length > 0
                ? (suppliers.reduce((sum, s) => sum + s.rating, 0) / suppliers.length).toFixed(1)
                : "N/A"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des fournisseurs</CardTitle>
          <CardDescription>Tous vos fournisseurs et leurs informations</CardDescription>
        </CardHeader>
        <CardContent>
          {suppliers.length === 0 ? (
            <div className="text-center py-12">
              <Truck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucun fournisseur trouvé</p>
              <PermissionGate
                permission="suppliers:write"
                organizationId={formData.organizationId || suppliers[0]?.organizationId || null}
              >
                <Button onClick={openCreateDialog} className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter le premier fournisseur
                </Button>
              </PermissionGate>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {suppliers.map((supplier) => (
                <Card key={supplier.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl">{supplier.name}</CardTitle>
                        {supplier.contactPerson && (
                          <CardDescription className="mt-1">
                            Contact: {supplier.contactPerson}
                          </CardDescription>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <PermissionGate
                          permission="suppliers:write"
                          organizationId={supplier.organizationId}
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(supplier)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </PermissionGate>
                        <PermissionGate
                          permission="suppliers:delete"
                          organizationId={supplier.organizationId}
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(supplier.id, supplier.name)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </PermissionGate>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < supplier.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">({supplier.rating}/5)</span>
                    </div>
                    {supplier.email && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span>{supplier.email}</span>
                      </div>
                    )}
                    {supplier.phone && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{supplier.phone}</span>
                      </div>
                    )}
                    {(supplier.address || supplier.city || supplier.postalCode) && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>
                          {[supplier.address, supplier.postalCode, supplier.city, supplier.country]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Package className="h-4 w-4" />
                      <span>{supplier._count?.products || 0} produit(s) associé(s)</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingSupplier ? "Modifier le fournisseur" : "Nouveau fournisseur"}
            </DialogTitle>
            <DialogDescription>
              {editingSupplier
                ? "Modifiez les informations du fournisseur"
                : "Ajoutez un nouveau fournisseur à votre catalogue"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de l'entreprise *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nom du fournisseur"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactPerson">Contact principal</Label>
                <Input
                  id="contactPerson"
                  value={formData.contactPerson}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  placeholder="Nom du contact"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="contact@fournisseur.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+33 1 23 45 67 89"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="postalCode">Code postal</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  placeholder="75001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Ville</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Paris"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rating">Note</Label>
                <Select
                  value={formData.rating.toString()}
                  onValueChange={(value) => setFormData({ ...formData, rating: parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Non noté</SelectItem>
                    <SelectItem value="1">1 étoile</SelectItem>
                    <SelectItem value="2">2 étoiles</SelectItem>
                    <SelectItem value="3">3 étoiles</SelectItem>
                    <SelectItem value="4">4 étoiles</SelectItem>
                    <SelectItem value="5">5 étoiles</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Adresse</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="123 Rue du Commerce"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="organization">Organisation</Label>
              <Select
                value={formData.organizationId}
                onValueChange={(value) => setFormData({ ...formData, organizationId: value })}
                disabled={!!editingSupplier}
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

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Notes additionnelles sur ce fournisseur..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Sauvegarde..." : editingSupplier ? "Mettre à jour" : "Créer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
