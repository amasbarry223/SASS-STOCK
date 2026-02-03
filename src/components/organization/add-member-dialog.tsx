"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface AddMemberDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  email: string
  role: string
  onEmailChange: (email: string) => void
  onRoleChange: (role: string) => void
  onAdd: () => void
  saving: boolean
}

/**
 * Dialog pour ajouter un membre à une organisation
 */
export function AddMemberDialog({
  open,
  onOpenChange,
  email,
  role,
  onEmailChange,
  onRoleChange,
  onAdd,
  saving,
}: AddMemberDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajouter un membre</DialogTitle>
          <DialogDescription>
            Invitez un utilisateur à rejoindre votre organisation
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="memberEmail">Email de l'utilisateur *</Label>
            <Input
              id="memberEmail"
              type="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="utilisateur@exemple.com"
            />
            <p className="text-xs text-muted-foreground">
              L'utilisateur doit déjà avoir un compte
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="memberRole">Rôle *</Label>
            <Select value={role} onValueChange={onRoleChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">Utilisateur</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={onAdd} disabled={saving}>
            {saving ? "Ajout en cours..." : "Ajouter"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

