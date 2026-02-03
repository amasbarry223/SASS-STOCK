"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
  Warehouse,
  MapPin,
  Package,
  Building2,
  Layers,
  ChevronRight,
} from "lucide-react"
import { PermissionGate } from "@/components/permissions/permission-gate"
import { useToast } from "@/hooks/use-toast"
import { fetchMockLocations, mockLocations } from "@/lib/mock-data"

interface Location {
  id: string
  name: string
  code: string
  type: string
  parentId?: string | null
  address?: string
  capacity?: number | null
  organizationId: string
  _count: {
    products: number
    children: number
  }
  parent?: {
    id: string
    name: string
    code: string
  }
  children?: Location[]
}

interface Organization {
  id: string
  name: string
}

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingLocation, setEditingLocation] = useState<Location | null>(null)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    type: "warehouse",
    parentId: "",
    address: "",
    capacity: "",
    organizationId: "",
  })

  const fetchLocations = async () => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch("/api/locations")
      // const data = await response.json()
      
      // Utilisation de données mock
      const mockData = await fetchMockLocations()
      setLocations(mockData as Location[])
    } catch (error) {
      console.error("Error fetching locations:", error)
    }
  }

  const fetchOrganizations = async () => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch("/api/organizations")
      // const data = await response.json()
      
      // Utilisation de données mock
      setOrganizations([{ id: "org-1", name: "Organisation Demo" }])
      if (!formData.organizationId) {
        setFormData(prev => ({ ...prev, organizationId: "org-1" }))
      }
    } catch (error) {
      console.error("Error fetching organizations:", error)
    }
  }

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await Promise.all([fetchLocations(), fetchOrganizations()])
      setLoading(false)
    }
    loadData()
  }, [])

  const openCreateDialog = (parentId?: string) => {
    setEditingLocation(null)
    setFormData({
      name: "",
      code: "",
      type: parentId ? "shelf" : "warehouse",
      parentId: parentId || "",
      address: "",
      capacity: "",
      organizationId: organizations[0]?.id || "",
    })
    setIsDialogOpen(true)
  }

  const openEditDialog = (location: Location) => {
    setEditingLocation(location)
    setFormData({
      name: location.name,
      code: location.code,
      type: location.type,
      parentId: location.parentId || "",
      address: location.address || "",
      capacity: location.capacity?.toString() || "",
      organizationId: location.organizationId,
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!formData.name || !formData.code || !formData.organizationId) {
      toast({
        title: "Champs requis",
        description: "Le nom, le code et l'organisation sont obligatoires",
        variant: "destructive",
      })
      return
    }

    setSaving(true)
    try {
      const url = editingLocation
        ? `/api/locations/${editingLocation.id}`
        : "/api/locations"

      const response = await fetch(url, {
        method: editingLocation ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          parentId: formData.parentId === "none" ? "" : formData.parentId || null,
          capacity: formData.capacity ? parseInt(formData.capacity) : null,
        }),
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

      await fetchLocations()
      setIsDialogOpen(false)
      toast({
        title: "Succès",
        description: editingLocation ? "Emplacement mis à jour avec succès" : "Emplacement créé avec succès",
      })
    } catch (error) {
      console.error("Error saving location:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la sauvegarde",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string, productCount: number, childrenCount: number) => {
    if (productCount > 0) {
      toast({
        title: "Suppression impossible",
        description: `Impossible de supprimer "${name}" car il contient ${productCount} produit(s)`,
        variant: "destructive",
      })
      return
    }
    if (childrenCount > 0) {
      toast({
        title: "Suppression impossible",
        description: `Impossible de supprimer "${name}" car il contient ${childrenCount} sous-emplacement(s)`,
        variant: "destructive",
      })
      return
    }

    if (!confirm(`Êtes-vous sûr de vouloir supprimer l'emplacement "${name}" ?`)) {
      return
    }

    try {
      const response = await fetch(`/api/locations/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const contentType = response.headers.get("content-type")
        let errorMessage = "Erreur lors de la suppression"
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
        return
      }

      await fetchLocations()
      toast({
        title: "Succès",
        description: "Emplacement supprimé avec succès",
      })
    } catch (error) {
      console.error("Error deleting location:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression",
        variant: "destructive",
      })
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "warehouse":
        return <Building2 className="h-5 w-5 text-blue-600" />
      case "zone":
        return <MapPin className="h-5 w-5 text-green-600" />
      case "aisle":
        return <Layers className="h-5 w-5 text-orange-600" />
      case "shelf":
        return <Package className="h-5 w-5 text-purple-600" />
      default:
        return <Warehouse className="h-5 w-5" />
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "warehouse":
        return "Entrepôt"
      case "zone":
        return "Zone"
      case "aisle":
        return "Allée"
      case "shelf":
        return "Étagère"
      default:
        return type
    }
  }

  const getLocationTree = (parentId: string | null = null): Location[] => {
    return locations
      .filter(l => l.parentId === parentId)
      .sort((a, b) => a.name.localeCompare(b.name))
  }

  const renderLocation = (location: Location, depth: number = 0) => {
    const children = locations.filter(l => l.parentId === location.id)
    
    return (
      <div key={location.id} className="border rounded-lg overflow-hidden">
        <div 
          className={`flex items-center gap-3 p-4 ${depth > 0 ? 'bg-muted/30' : 'bg-card'} hover:bg-muted/50 transition-colors`}
        >
          {getTypeIcon(location.type)}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium truncate">{location.name}</p>
              <span className="text-xs text-muted-foreground bg-background px-2 py-0.5 rounded">
                {location.code}
              </span>
              <span className="text-xs text-muted-foreground">
                {getTypeLabel(location.type)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {location._count.products} produit(s) • {location._count.children} sous-emplacement(s)
              {location.capacity && ` • Capacité: ${location.capacity} unités`}
            </p>
          </div>
          <div className="flex gap-1">
            <PermissionGate
              permission="locations:write"
              organizationId={location.organizationId}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => openEditDialog(location)}
              >
                <Edit className="h-4 w-4" />
              </Button>
            </PermissionGate>
            <PermissionGate
              permission="locations:delete"
              organizationId={location.organizationId}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(location.id, location.name, location._count.products, location._count.children)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </PermissionGate>
            <PermissionGate
              permission="locations:write"
              organizationId={location.organizationId}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => openCreateDialog(location.id)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </PermissionGate>
          </div>
        </div>
        {children.length > 0 && (
          <div className="ml-6 border-l-2 border-muted">
            {children.map(child => renderLocation(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Emplacements</h1>
          <p className="text-muted-foreground">Gérez vos entrepôts, zones, allées et étagères</p>
        </div>
        <PermissionGate
          permission="locations:write"
          organizationId={formData.organizationId || locations[0]?.organizationId || null}
        >
          <Button onClick={() => openCreateDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Nouvel emplacement
          </Button>
        </PermissionGate>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total emplacements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{locations.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-600" />
              Entrepôts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {locations.filter(l => l.type === "warehouse").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Produits stockés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {locations.reduce((sum, l) => sum + l._count.products, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Capacité totale</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {locations.reduce((sum, l) => sum + (l.capacity || 0), 0)} unités
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hiérarchie des emplacements</CardTitle>
          <CardDescription>
            Entrepôts → Zones → Allées → Étagères
          </CardDescription>
        </CardHeader>
        <CardContent>
          {locations.length === 0 ? (
            <div className="text-center py-12">
              <Warehouse className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucun emplacement</p>
              <PermissionGate
                permission="locations:write"
                organizationId={formData.organizationId || locations[0]?.organizationId || null}
              >
                <Button onClick={() => openCreateDialog()} className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Créer le premier emplacement
                </Button>
              </PermissionGate>
            </div>
          ) : (
            <div className="space-y-4">
              {getLocationTree(null).map(location => renderLocation(location))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingLocation ? "Modifier l'emplacement" : "Nouvel emplacement"}
            </DialogTitle>
            <DialogDescription>
              {editingLocation
                ? "Modifiez les informations de l'emplacement"
                : "Créez un nouvel emplacement dans votre organisation"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Entrepôt Principal, Zone A..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Code *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="ENT-01, ZONE-A..."
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type d'emplacement *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="warehouse">Entrepôt</SelectItem>
                    <SelectItem value="zone">Zone</SelectItem>
                    <SelectItem value="aisle">Allée</SelectItem>
                    <SelectItem value="shelf">Étagère</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacité (unités)</Label>
                <Input
                  id="capacity"
                  type="number"
                  min="0"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  placeholder="1000"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="parent">Emplacement parent</Label>
              <Select
                value={formData.parentId || "none"}
                onValueChange={(value) => setFormData({ ...formData, parentId: value === "none" ? "" : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Aucun (emplacement racine)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucun (emplacement racine)</SelectItem>
                  {locations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      {loc.name} ({loc.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Adresse</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="123 Rue du Commerce..."
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="organization">Organisation</Label>
              <Select
                value={formData.organizationId}
                onValueChange={(value) => setFormData({ ...formData, organizationId: value })}
                disabled={!!editingLocation}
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Sauvegarde..." : editingLocation ? "Mettre à jour" : "Créer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
