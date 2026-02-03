"use client"

import { memo } from "react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Trash2, Users } from "lucide-react"
import { PermissionGate } from "@/components/permissions/permission-gate"

interface Member {
  id: string
  userId: string
  role: string
  joinedAt: string
  user: {
    id: string
    email: string
    firstName?: string
    lastName?: string
    avatarUrl?: string
  }
}

interface MemberItemProps {
  member: Member
  organizationId: string
  onRoleChange: (memberId: string, newRole: string) => void
  onRemove: (memberId: string, memberName: string) => void
}

/**
 * Composant pour un élément de membre (memoized pour éviter les re-renders inutiles)
 */
export const MemberItem = memo(function MemberItem({
  member,
  organizationId,
  onRoleChange,
  onRemove,
}: MemberItemProps) {
  const displayName = 
    member.user.firstName && member.user.lastName
      ? `${member.user.firstName} ${member.user.lastName}`
      : member.user.firstName
      ? member.user.firstName
      : member.user.lastName
      ? member.user.lastName
      : member.user.email

  const joinedDate = new Date(member.joinedAt).toLocaleDateString('fr-FR')

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
          {member.user.avatarUrl ? (
            <img
              src={member.user.avatarUrl}
              alt={displayName}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <Users className="h-6 w-6 text-primary" />
          )}
        </div>
        <div>
          <p className="font-medium">{displayName}</p>
          <p className="text-sm text-muted-foreground">{member.user.email}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Rejoint le {joinedDate}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <PermissionGate
          permission="users:write"
          organizationId={organizationId}
        >
          <Select
            value={member.role}
            onValueChange={(value) => onRoleChange(member.id, value)}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="user">Utilisateur</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </PermissionGate>
        <PermissionGate
          permission="users:write"
          organizationId={organizationId}
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onRemove(member.id, member.user.email)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </PermissionGate>
      </div>
    </div>
  )
})

