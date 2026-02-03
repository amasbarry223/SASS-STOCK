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
  FolderTree,
  Package,
  ChevronRight,
  ChevronDown,
} from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { PermissionGate } from "@/components/permissions/permission-gate"
import { useToast } from "@/hooks/use-toast"
import { mockCategories } from "@/lib/mock-data"

interface Category {
  id: string
  name: string
  slug: string
  description?: string
  parentId?: string
  organizationId: string
  _count: {
    products: number
  }
  children?: Category[]
  parent?: Category
}

interface Organization {
  id: string
  name: string
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    organizationId: "",
    parentId: "",
  })

  // Colonnes pour DataTable
  const columns: ColumnDef<Category>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Nom" />
        ),
        cell: ({ row }) => <div className="font-medium">{row.original.name}</div>,
      },
      {
        accessorKey: "slug",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Slug" />
        ),
        cell: ({ row }) => <div className="text-muted-foreground">{row.original.slug}</div>,
      },
      {
        accessorKey: "_count.products",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Produits" />
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            <span>{row.original._count.products}</span>
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const category = row.original
          return (
            <div className="flex justify-end gap-2">
              <PermissionGate
                permission="categories:write"
                organizationId={category.organizationId}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEditDialog(category)}
                  aria-label={`Modifier ${category.name}`}
                >
                  <Edit className="h-4 w-4" aria-hidden="true" />
                </Button>
              </PermissionGate>
              <PermissionGate
                permission="categories:delete"
                organizationId={category.organizationId}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(category.id, category.name, category._count.products)}
                  aria-label={`Supprimer ${category.name}`}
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

  // Fonction pour organiser les catégories en arborescence
  const buildCategoryTree = (categories: Category[]): Category[] => {
    const categoryMap = new Map<string, Category>()
    const rootCategories: Category[] = []

    // Créer un map de toutes les catégories
    categories.forEach(cat => {
      categoryMap.set(cat.id, { ...cat, children: [] })
    })

    // Construire l'arborescence
    categories.forEach(cat => {
      const category = categoryMap.get(cat.id)!
      if (cat.parentId && categoryMap.has(cat.parentId)) {
        const parent = categoryMap.get(cat.parentId)!
        if (!parent.children) parent.children = []
        parent.children.push(category)
        category.parent = parent
      } else {
        rootCategories.push(category)
      }
    })

    return rootCategories
  }

  const fetchCategories = async () => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch("/api/categories")
      // const data = await response.json()
      
      // Utilisation de données mock
      const flatCategories = mockCategories as Category[]
      setCategories(flatCategories)
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  // Obtenir toutes les catégories disponibles pour sélection parente (exclure la catégorie en cours d'édition)
  const getAvailableParents = (): Category[] => {
    if (!editingCategory) return categories
    // Exclure la catégorie en cours et ses enfants (pour éviter les références circulaires)
    const excludeIds = new Set([editingCategory.id])
    const getChildrenIds = (cat: Category) => {
      if (cat.children) {
        cat.children.forEach(child => {
          excludeIds.add(child.id)
          getChildrenIds(child)
        })
      }
    }
    const categoryTree = buildCategoryTree(categories)
    categoryTree.forEach(cat => {
      if (cat.id === editingCategory.id) {
        getChildrenIds(cat)
      }
    })
    return categories.filter(cat => !excludeIds.has(cat.id))
  }

  // Rendre une catégorie avec ses enfants (récursif)
  const renderCategoryTree = (category: Category, level: number = 0): React.ReactNode => {
    const hasChildren = category.children && category.children.length > 0
    return (
      <div key={category.id} className="space-y-1">
        <div
          className={`flex items-center gap-2 p-2 rounded hover:bg-muted ${
            level > 0 ? "ml-4" : ""
          }`}
        >
          {hasChildren ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0" />
          )}
          <FolderTree className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium flex-1">{category.name}</span>
          <span className="text-sm text-muted-foreground">
            {category._count.products} produit(s)
          </span>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEditDialog(category)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDelete(category.id, category.name, category._count.products)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
        {hasChildren && (
          <div className="ml-4">
            {category.children!.map(child => renderCategoryTree(child, level + 1))}
          </div>
        )}
      </div>
    )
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
      await Promise.all([fetchCategories(), fetchOrganizations()])
      setLoading(false)
    }
    loadData()
  }, [])

  const openCreateDialog = () => {
    setEditingCategory(null)
    setFormData({
      name: "",
      description: "",
      organizationId: organizations[0]?.id || "",
      parentId: "",
    })
    setIsDialogOpen(true)
  }

  const openEditDialog = (category: Category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      description: category.description || "",
      organizationId: category.organizationId,
      parentId: category.parentId || "",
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
      const url = editingCategory
        ? `/api/categories/${editingCategory.id}`
        : "/api/categories"

      const response = await fetch(url, {
        method: editingCategory ? "PUT" : "POST",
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

      await fetchCategories()
      setIsDialogOpen(false)
      toast({
        title: "Succès",
        description: editingCategory ? "Catégorie mise à jour avec succès" : "Catégorie créée avec succès",
      })
    } catch (error) {
      console.error("Error saving category:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la sauvegarde",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string, productCount: number) => {
    if (productCount > 0) {
      toast({
        title: "Suppression impossible",
        description: `Impossible de supprimer "${name}" car elle contient ${productCount} produit(s)`,
        variant: "destructive",
      })
      return
    }

    if (!confirm(`Êtes-vous sûr de vouloir supprimer la catégorie "${name}" ?`)) {
      return
    }

    try {
      const response = await fetch(`/api/categories/${id}`, {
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

      await fetchCategories()
      toast({
        title: "Succès",
        description: "Catégorie supprimée avec succès",
      })
    } catch (error) {
      console.error("Error deleting category:", error)
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Catégories</h1>
          <p className="text-muted-foreground">Organisez vos produits par catégories</p>
        </div>
        <PermissionGate
          permission="categories:write"
          organizationId={formData.organizationId || categories[0]?.organizationId || null}
        >
          <Button onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle catégorie
          </Button>
        </PermissionGate>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total catégories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categories.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avec produits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {categories.filter(c => c._count.products > 0).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total produits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {categories.reduce((sum, c) => sum + c._count.products, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des catégories</CardTitle>
          <CardDescription>Toutes les catégories de votre catalogue</CardDescription>
        </CardHeader>
        <CardContent>
          {categories.length === 0 ? (
            <div className="text-center py-12">
              <FolderTree className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucune catégorie trouvée</p>
              <PermissionGate
                permission="categories:write"
                organizationId={formData.organizationId || categories[0]?.organizationId || null}
              >
                <Button onClick={openCreateDialog} className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Créer la première catégorie
                </Button>
              </PermissionGate>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Vue arborescente */}
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-4">Vue hiérarchique</h3>
                {buildCategoryTree(categories).map(cat => renderCategoryTree(cat))}
              </div>
              {/* Vue tableau (alternative) */}
              <div className="mt-4">
                <DataTable
                  data={categories}
                  columns={columns}
                  searchKey="name"
                  searchPlaceholder="Rechercher une catégorie..."
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Modifier la catégorie" : "Nouvelle catégorie"}
            </DialogTitle>
            <DialogDescription>
              {editingCategory
                ? "Modifiez les informations de la catégorie"
                : "Créez une nouvelle catégorie pour organiser vos produits"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Électronique, Vêtements, Alimentation..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Description de la catégorie..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="parent">Catégorie parente (optionnel)</Label>
                <Select
                  value={formData.parentId}
                  onValueChange={(value) => setFormData({ ...formData, parentId: value || "" })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Aucune (catégorie racine)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Aucune (catégorie racine)</SelectItem>
                    {getAvailableParents().map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="organization">Organisation</Label>
                <Select
                  value={formData.organizationId}
                  onValueChange={(value) => setFormData({ ...formData, organizationId: value })}
                  disabled={!!editingCategory}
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Sauvegarde..." : editingCategory ? "Mettre à jour" : "Créer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
