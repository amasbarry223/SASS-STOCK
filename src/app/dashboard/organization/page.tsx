"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { useParams } from "next/navigation"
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
  Building2,
  Users,
  UserPlus,
  Edit,
  Trash2,
  Shield,
  Mail,
  MapPin,
  Phone,
  Globe,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import { PermissionGate } from "@/components/permissions/permission-gate"
import { useToast } from "@/hooks/use-toast"
import { useOrganizations } from "@/hooks/use-organizations"
import { OrganizationEditDialog } from "@/components/organization/organization-edit-dialog"
import { AddMemberDialog } from "@/components/organization/add-member-dialog"
import { MemberList } from "@/components/organization/member-list"
import {
  getMockOrganization,
  updateMockOrganization,
  addMockMember,
  updateMockMemberRole,
  removeMockMember,
  type MockOrganization as MockOrgType,
  type UpdateOrganizationData,
  type AddMemberData,
} from "@/lib/mock-data"

interface Organization {
  id: string
  name: string
  slug: string
  logoUrl?: string
  address?: string
  city?: string
  postalCode?: string
  country?: string
  phone?: string
  email?: string
  website?: string
  subscriptionPlan: string
  subscriptionStatus: string
  members: Member[]
  _count: {
    products: number
    locations: number
  }
}

interface Member {
  id: string
  userId: string
  role: string
  joinedAt: string
  invitedAt?: string
  user: {
    id: string
    email: string
    firstName?: string
    lastName?: string
    avatarUrl?: string
    phone?: string
  }
}

export default function OrganizationPage() {
  const params = useParams()
  const { organizations, loading: orgsLoading } = useOrganizations()
  const { toast } = useToast()

  // Récupérer l'ID de l'organisation depuis les params ou utiliser la première organisation disponible
  const organizationId = useMemo(() => {
    return (params.id as string) || organizations[0]?.id || "org-1"
  }, [params.id, organizations])

  const [organization, setOrganization] = useState<Organization | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Permissions removed - frontend only mode
  const hasPermission = () => true
  const permissionsLoading = false

  // Org edit dialog
  const [isOrgDialogOpen, setIsOrgDialogOpen] = useState(false)
  const [orgFormData, setOrgFormData] = useState({
    name: "",
    slug: "",
    logoUrl: "",
    address: "",
    city: "",
    postalCode: "",
    country: "France",
    phone: "",
    email: "",
    website: "",
  })

  // Add member dialog
  const [isMemberDialogOpen, setIsMemberDialogOpen] = useState(false)
  const [memberEmail, setMemberEmail] = useState("")
  const [memberRole, setMemberRole] = useState("user")

  const fetchOrganization = useCallback(async () => {
    try {
      setLoading(true)
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/organizations/${organizationId}`)
      // if (response.ok) {
      //   const data = await response.json()
      //   setOrganization(data)
      // }

      // Utilisation de données mock
      const data: MockOrgType = await getMockOrganization(organizationId)
      setOrganization({
        id: data.id,
        name: data.name,
        slug: data.slug,
        logoUrl: data.logoUrl,
        address: data.address,
        city: data.city,
        postalCode: data.postalCode,
        country: data.country,
        phone: data.phone,
        email: data.email,
        website: data.website,
        subscriptionPlan: data.subscriptionPlan,
        subscriptionStatus: data.subscriptionStatus,
        members: data.members,
        _count: data._count,
      })
    } catch (error) {
      console.error("Error fetching organization:", error)
      const errorMessage = error instanceof Error ? error.message : "Une erreur est survenue lors du chargement de l'organisation"
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [organizationId, toast])

  useEffect(() => {
    if (organizationId && !orgsLoading) {
      fetchOrganization()
    }
  }, [organizationId, orgsLoading, fetchOrganization])

  const openOrgEditDialog = () => {
    if (!organization) return
    setOrgFormData({
      name: organization.name,
      slug: organization.slug,
      logoUrl: organization.logoUrl || "",
      address: organization.address || "",
      city: organization.city || "",
      postalCode: organization.postalCode || "",
      country: organization.country || "France",
      phone: organization.phone || "",
      email: organization.email || "",
      website: organization.website || "",
    })
    setIsOrgDialogOpen(true)
  }

  const handleSaveOrg = async () => {
    if (!orgFormData.name || !orgFormData.slug) {
      toast({
        title: "Champs requis",
        description: "Le nom et le slug sont obligatoires",
        variant: "destructive",
      })
      return
    }

    setSaving(true)
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/organizations/${organizationId}`, {
      //   method: "PUT",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(orgFormData),
      // })

      // Utilisation de données mock
      const updateData: UpdateOrganizationData = {
        name: orgFormData.name,
        slug: orgFormData.slug,
        logoUrl: orgFormData.logoUrl || undefined,
        address: orgFormData.address || undefined,
        city: orgFormData.city || undefined,
        postalCode: orgFormData.postalCode || undefined,
        country: orgFormData.country || undefined,
        phone: orgFormData.phone || undefined,
        email: orgFormData.email || undefined,
        website: orgFormData.website || undefined,
      }

      await updateMockOrganization(organizationId, updateData)

      await fetchOrganization()
      setIsOrgDialogOpen(false)
      toast({
        title: "Succès",
        description: "L'organisation a été mise à jour avec succès",
      })
    } catch (error) {
      console.error("Error saving organization:", error)
      const errorMessage = error instanceof Error ? error.message : "Une erreur est survenue lors de la sauvegarde"
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleAddMember = async () => {
    if (!memberEmail || !memberRole) {
      toast({
        title: "Champs requis",
        description: "L'email et le rôle sont obligatoires",
        variant: "destructive",
      })
      return
    }

    setSaving(true)
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/organizations/${organizationId}/members`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email: memberEmail, role: memberRole }),
      // })

      // Utilisation de données mock
      const memberData: AddMemberData = {
        email: memberEmail,
        role: memberRole,
      }

      await addMockMember(organizationId, memberData)

      await fetchOrganization()
      setIsMemberDialogOpen(false)
      setMemberEmail("")
      setMemberRole("user")
      toast({
        title: "Succès",
        description: "Le membre a été ajouté avec succès",
      })
    } catch (error) {
      console.error("Error adding member:", error)
      const errorMessage = error instanceof Error ? error.message : "Une erreur est survenue lors de l'ajout du membre"
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateRole = async (memberId: string, newRole: string) => {
    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/organizations/${organizationId}/members/${memberId}`, {
      //   method: "PATCH",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ role: newRole }),
      // })

      // Utilisation de données mock
      await updateMockMemberRole(organizationId, memberId, newRole)

      await fetchOrganization()
      toast({
        title: "Succès",
        description: "Le rôle a été mis à jour avec succès",
      })
    } catch (error) {
      console.error("Error updating member role:", error)
      const errorMessage = error instanceof Error ? error.message : "Une erreur est survenue lors de la mise à jour du rôle"
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir retirer "${memberName}" de l'organisation ?`)) {
      return
    }

    try {
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/organizations/${organizationId}/members/${memberId}`, {
      //   method: "DELETE",
      // })

      // Utilisation de données mock
      await removeMockMember(organizationId, memberId)

      await fetchOrganization()
      toast({
        title: "Succès",
        description: "Le membre a été retiré de l'organisation",
      })
    } catch (error) {
      console.error("Error removing member:", error)
      const errorMessage = error instanceof Error ? error.message : "Une erreur est survenue lors de la suppression du membre"
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "super_admin":
        return "Super Admin"
      case "admin":
        return "Admin"
      case "manager":
        return "Manager"
      case "user":
        return "Utilisateur"
      default:
        return role
    }
  }

  const getRoleIcon = (role: string) => {
    return <Shield className="h-4 w-4" />
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "super_admin":
        return "bg-purple-100 text-purple-700"
      case "admin":
        return "bg-blue-100 text-blue-700"
      case "manager":
        return "bg-green-100 text-green-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  if (loading || orgsLoading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>
  }

  if (!organization) {
    return (
      <div className="text-center text-muted-foreground py-12">
        <Building2 className="h-12 w-12 mx-auto mb-4" />
        <p>Organisation non trouvée</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Building2 className="h-8 w-8" />
            {organization.name}
          </h1>
          <p className="text-muted-foreground">
            Gestion de l'organisation et de ses membres
          </p>
        </div>
        <Button variant="outline" onClick={fetchOrganization}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Membres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organization.members.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Produits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organization._count.products}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Emplacements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organization._count.locations}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">
              {organization.subscriptionPlan}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Organization Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Informations de l'organisation</CardTitle>
            <PermissionGate
              permission="organizations:write"
              organizationId={organizationId}
            >
              <Button variant="outline" onClick={openOrgEditDialog}>
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </Button>
            </PermissionGate>
          </div>
          <CardDescription>
            Coordonnées et informations générales
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-semibold mb-4">Coordonnées</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Nom</p>
                  <p className="font-medium">{organization.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Slug</p>
                  <p className="font-medium">{organization.slug}</p>
                </div>
                {organization.email && (
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium">{organization.email}</p>
                    </div>
                  </div>
                )}
                {organization.phone && (
                  <div>
                    <p className="text-sm text-muted-foreground">Téléphone</p>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium">{organization.phone}</p>
                    </div>
                  </div>
                )}
                {organization.website && (
                  <div>
                    <p className="text-sm text-muted-foreground">Site web</p>
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <a
                        href={organization.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary hover:underline"
                      >
                        {organization.website}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Adresse</h3>
              <div className="space-y-3">
                {(organization.address || organization.city || organization.postalCode) && (
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      {organization.address && <p>{organization.address}</p>}
                      {(organization.postalCode || organization.city) && (
                        <p>
                          {organization.postalCode} {organization.city} {organization.country}
                        </p>
                      )}
                    </div>
                  </div>
                )}
                {(!organization.address && !organization.city && !organization.postalCode) && (
                  <p className="text-muted-foreground">Aucune adresse renseignée</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Members */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Membres de l'organisation</CardTitle>
              <CardDescription>
                {organization.members.length} membre(s)
              </CardDescription>
            </div>
            <PermissionGate
              permission="users:write"
              organizationId={organizationId}
            >
              <Button onClick={() => setIsMemberDialogOpen(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Ajouter un membre
              </Button>
            </PermissionGate>
          </div>
        </CardHeader>
        <CardContent>
          <MemberList
            members={organization.members}
            organizationId={organizationId}
            onRoleChange={handleUpdateRole}
            onRemove={handleRemoveMember}
          />
        </CardContent>
      </Card>

      {/* Organization Edit Dialog */}
      <OrganizationEditDialog
        open={isOrgDialogOpen}
        onOpenChange={setIsOrgDialogOpen}
        formData={orgFormData}
        onFormDataChange={setOrgFormData}
        onSave={handleSaveOrg}
        saving={saving}
      />

      {/* Add Member Dialog */}
      <AddMemberDialog
        open={isMemberDialogOpen}
        onOpenChange={setIsMemberDialogOpen}
        email={memberEmail}
        role={memberRole}
        onEmailChange={setMemberEmail}
        onRoleChange={setMemberRole}
        onAdd={handleAddMember}
        saving={saving}
      />
    </div>
  )
}
